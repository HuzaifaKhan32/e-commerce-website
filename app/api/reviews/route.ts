import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');
  const userId = searchParams.get('userId');

  try {
    if (!productId) {
      const session = await getServerSession(authOptions);
      if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
      }

      const allReviews = await prisma.review.findMany({
        include: {
          user: { select: { name: true, email: true } },
          product: { select: { name: true, imag_url: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(
        allReviews.map((review: any) => ({
          id: review.id,
          product_id: review.productId,
          user_id: review.userId,
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          status: review.status,
          approved: review.status === 'approved',
          created_at: review.createdAt,
          users: {
            name: review.user?.name || review.reviewerName || 'Verified Buyer',
            email: review.user?.email || review.reviewerEmail || '',
          },
          products: {
            name: review.product?.name || 'Product',
            image_url: review.product?.imag_url || '',
          },
        }))
      );
    }

    const data = await prisma.review.findMany({
      where: {
        productId,
        status: 'approved',
        ...(userId ? { userId } : {})
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const mapped = data.map((review: any) => ({
      id: review.id,
      product_id: review.productId,
      user_id: review.userId,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      status: review.status,
      created_at: review.createdAt,
      users: {
        name: review.user?.name || review.reviewerName || 'Verified Buyer',
        email: review.user?.email || review.reviewerEmail || ''
      }
    }));

    return NextResponse.json(mapped);
  } catch (err: any) {
    console.error('Database query error:', err);
    return NextResponse.json({
      error: 'Database connection failed',
      details: err.message || 'Could not connect to local PostgreSQL database.',
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const { productId, rating, title, comment, reviewerName, reviewerEmail, orderNumber } = await req.json();

  if (!productId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Valid product ID and rating (1-5) are required' }, { status: 400 });
  }

  try {
    if (session?.user?.id) {
      const existingReview = await prisma.review.findFirst({
        where: { productId, userId: session.user.id },
        select: { id: true }
      });

      if (existingReview) {
        return NextResponse.json({ error: 'You have already reviewed this product' }, { status: 400 });
      }

      const orderItem = await prisma.orderItems.findFirst({
        where: {
          productId,
          order: { userId: session.user.id }
        }
      });

      if (!orderItem) {
        return NextResponse.json({ error: 'You must purchase this product before reviewing it' }, { status: 400 });
      }

      const data = await prisma.review.create({
        data: {
          productId,
          userId: session.user.id,
          rating: Number(rating),
          title,
          comment,
          status: 'pending'
        }
      });

      return NextResponse.json({
        id: data.id,
        product_id: data.productId,
        user_id: data.userId,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        status: data.status,
        created_at: data.createdAt
      });
    }

    // Guest verified-purchase review
    const cleanEmail = typeof reviewerEmail === 'string' ? reviewerEmail.trim().toLowerCase() : '';
    const cleanOrderNum = typeof orderNumber === 'string' ? orderNumber.trim() : '';
    const cleanName = typeof reviewerName === 'string' ? reviewerName.trim() : '';

    if (!cleanName || !cleanEmail || !cleanOrderNum) {
      return NextResponse.json(
        { error: 'Please provide your name, email, and order number to verify your purchase' },
        { status: 400 }
      );
    }

    const existingGuestReview = await prisma.review.findFirst({
      where: {
        productId,
        reviewerEmail: { equals: cleanEmail, mode: 'insensitive' }
      },
      select: { id: true }
    });

    if (existingGuestReview) {
      return NextResponse.json({ error: 'You have already reviewed this product' }, { status: 400 });
    }

    const verifiedOrder = await prisma.orders.findFirst({
      where: {
        OR: [
          { orderNumber: { equals: cleanOrderNum, mode: 'insensitive' } },
          { id: cleanOrderNum }
        ],
        customerEmail: { equals: cleanEmail, mode: 'insensitive' },
        items: { some: { productId } }
      },
      select: { id: true }
    });

    if (!verifiedOrder) {
      return NextResponse.json(
        { error: 'No matching purchase found for that order number and email' },
        { status: 400 }
      );
    }

    const data = await prisma.review.create({
      data: {
        productId,
        reviewerName: cleanName,
        reviewerEmail: cleanEmail,
        orderNumber: cleanOrderNum,
        rating: Number(rating),
        title,
        comment,
        status: 'pending'
      }
    });

    return NextResponse.json({
      id: data.id,
      product_id: data.productId,
      user_id: data.userId,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      status: data.status,
      created_at: data.createdAt
    });
  } catch (err: any) {
    console.error('Database insert error:', err);
    return NextResponse.json({
      error: 'Database connection failed',
      details: err.message || 'Could not connect to database.',
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const reviewId = searchParams.get('id');
  const { status } = await req.json();

  if (!reviewId || !status) {
    return NextResponse.json({ error: 'Review ID and status are required' }, { status: 400 });
  }

  try {
    const data = await prisma.review.update({
      where: { id: reviewId },
      data: { status }
    });

    const mapped = {
      id: data.id,
      product_id: data.productId,
      user_id: data.userId,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      status: data.status,
      created_at: data.createdAt
    };

    return NextResponse.json(mapped);
  } catch (err: any) {
    console.error('Update review error:', err);
    return NextResponse.json({
      error: 'Database connection failed',
      details: err.message || 'Could not connect to database.',
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const reviewId = searchParams.get('id');

  if (!reviewId) {
    return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
  }

  try {
    await prisma.review.delete({
      where: { id: reviewId }
    });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Delete review error:', err);
    return NextResponse.json({
      error: 'Database connection failed',
      details: err.message || 'Could not connect to database.',
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}