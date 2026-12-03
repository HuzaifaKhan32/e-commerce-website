import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('orderNumber')?.trim();
  const email = searchParams.get('email')?.trim().toLowerCase();

  if (!query || !email) {
    return NextResponse.json(
      { error: 'Order number and email address are required' },
      { status: 400 }
    );
  }

  try {
    const order = await prisma.orders.findFirst({
      where: {
        OR: [
          { orderNumber: { equals: query, mode: 'insensitive' } },
          { id: query },
        ],
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                imag_url: true,
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const orderEmail = (order.customerEmail || order.user?.email || '').toLowerCase();
    if (!orderEmail || orderEmail !== email) {
      return NextResponse.json({ error: 'Order not found for this email address' }, { status: 404 });
    }

    return NextResponse.json({
      id: order.id,
      order_number: order.orderNumber || `LL-${order.id.slice(0, 8).toUpperCase()}`,
      customer_name: order.customerName || order.user?.name || 'Customer',
      customer_email: orderEmail,
      shipping_address: order.shippingAddress || '',
      city: order.city || '',
      state: order.state || '',
      postal_code: order.postalCode || '',
      country: order.country || '',
      payment_method: order.paymentMethod,
      subtotal: order.subtotal != null ? parseFloat(order.subtotal.toString()) : parseFloat(order.total.toString()),
      tax: order.tax != null ? parseFloat(order.tax.toString()) : 0,
      shipping_cost: order.shippingCost != null ? parseFloat(order.shippingCost.toString()) : 0,
      total: parseFloat(order.total.toString()),
      status: order.status,
      created_at: order.createdAt,
      order_items: order.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        color: item.color,
        price: parseFloat(item.price.toString()),
        products: {
          name: item.product?.name || '',
          image_url: item.product?.imag_url || '',
        },
      })),
    });
  } catch (err: any) {
    console.error('Track order error:', err);
    return NextResponse.json({ error: 'Failed to look up order' }, { status: 500 });
  }
}
