import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { TAX_RATE } from '@/utils/orderSummary';
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '@/lib/mailer';

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `LL-${timestamp}-${random}`;
};

const mapOrder = (order: any) => ({
  id: order.id,
  order_number: order.orderNumber || `LL-${order.id.slice(0, 8).toUpperCase()}`,
  user_id: order.userId,
  customer_name: order.customerName || order.user?.name || '',
  customer_email: order.customerEmail || order.user?.email || '',
  customer_phone: order.customerPhone || '',
  shipping_address: order.shippingAddress || '',
  city: order.city || '',
  state: order.state || '',
  postal_code: order.postalCode || '',
  country: order.country || '',
  payment_method: order.paymentMethod || 'cash_on_delivery',
  subtotal: order.subtotal != null ? parseFloat(order.subtotal) : parseFloat(order.total) || 0,
  tax: order.tax != null ? parseFloat(order.tax) : 0,
  shipping_cost: order.shippingCost != null ? parseFloat(order.shippingCost) : 0,
  total: parseFloat(order.total) || 0,
  status: order.status,
  created_at: order.createdAt,
  order_items: (order.items || []).map((item: any) => ({
    id: item.id,
    order_id: item.orderId,
    product_id: item.productId,
    quantity: item.quantity,
    color: item.color || 'Espresso',
    price: parseFloat(item.price) || 0,
    products: {
      name: item.product?.name || '',
      image_url: item.product?.imag_url || ''
    }
  })),
  users: order.user ? {
    name: order.user.name,
    email: order.user.email
  } : (order.customerName || order.customerEmail ? {
    name: order.customerName || 'Guest',
    email: order.customerEmail || ''
  } : null)
});

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get('id');

  const include = {
    items: {
      include: {
        product: {
          select: {
            name: true,
            imag_url: true
          }
        }
      }
    },
    user: {
      select: {
        name: true,
        email: true
      }
    }
  };

  try {
    if (orderId) {
      const order = await prisma.orders.findFirst({
        where: {
          id: orderId,
          ...(session.user.role !== 'admin' ? { userId: session.user.id } : {})
        },
        include
      });

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json(mapOrder(order));
    }

    const orders = await prisma.orders.findMany({
      where: session.user.role !== 'admin' ? { userId: session.user.id } : {},
      include,
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(orders.map(mapOrder));
  } catch (err: any) {
    console.error('Fetch orders database error:', err);
    const isProd = process.env.NODE_ENV === 'production';
    return NextResponse.json({
      error: 'Database connection failed',
      details: isProd ? 'Internal Server Error' : (err.message || 'Could not connect to local database.'),
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id || null;

  try {
    const { items, info } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    if (!userId && (!info?.fullName || !info?.email || !info?.phone || !info?.address || !info?.city)) {
      return NextResponse.json({ error: 'Please provide your shipping details to place a guest order' }, { status: 400 });
    }

    // Wrap the entire stock check, decrement, and order creation in an isolated database transaction
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData = [];

      for (const item of items) {
        if (!item.productId || typeof item.quantity !== 'number' || item.quantity <= 0) {
          throw new Error('Invalid item parameters supplied');
        }

        // Fetch product inside transaction
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        });

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Requested: ${item.quantity}, Available: ${product.stock}`);
        }

        // Decrement product stock atomic to this transaction
        const newStock = product.stock - item.quantity;
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock }
        });

        const itemPrice = parseFloat(product.price.toString());
        subtotal += itemPrice * item.quantity;

        orderItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          color: typeof item.color === 'string' && item.color.trim() ? item.color.trim() : 'Espresso',
          price: itemPrice
        });
      }

      const tax = Number((subtotal * TAX_RATE).toFixed(2));
      const shippingCost = 0;
      const total = Number((subtotal + tax + shippingCost).toFixed(2));
      const orderNumber = generateOrderNumber();

      // Create Order & Order Items atomically using nested writes
      const newOrder = await tx.orders.create({
        data: {
          orderNumber,
          userId,
          customerName: info?.fullName?.trim() || session?.user?.name || null,
          customerEmail: info?.email?.trim() || session?.user?.email || null,
          customerPhone: info?.phone?.trim() || null,
          shippingAddress: info?.address?.trim() || null,
          city: info?.city?.trim() || null,
          state: info?.state?.trim() || null,
          postalCode: info?.postalCode?.trim() || null,
          country: info?.country?.trim() || 'Pakistan',
          paymentMethod: 'cash_on_delivery',
          subtotal,
          tax,
          shippingCost,
          total,
          status: 'pending',
          items: {
            create: orderItemsData
          }
        },
        include: {
          items: {
            include: {
              product: { select: { name: true } }
            }
          }
        }
      });

      // Clear User's Cart inside the same transaction if signed in
      if (userId) {
        await tx.cartItems.deleteMany({
          where: { userId }
        });
      }

      return newOrder;
    });

    const recipientEmail = order.customerEmail || session?.user?.email || '';
    if (recipientEmail) {
      sendOrderConfirmationEmail({
        to: recipientEmail,
        customerName: order.customerName || session?.user?.name || 'Customer',
        orderNumber: order.orderNumber || order.id.slice(0, 8).toUpperCase(),
        items: order.items.map((i) => ({
          name: i.product?.name || 'Product',
          color: i.color,
          quantity: i.quantity,
          price: parseFloat(i.price.toString()),
        })),
        subtotal: order.subtotal ? parseFloat(order.subtotal.toString()) : parseFloat(order.total.toString()),
        tax: order.tax ? parseFloat(order.tax.toString()) : 0,
        total: parseFloat(order.total.toString()),
        shippingAddress: order.shippingAddress || '',
        city: order.city || '',
        country: order.country || 'Pakistan',
      }).catch((err) => console.error('Order confirmation email failed:', err));
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber
    });
  } catch (err: any) {
    console.error('Create order database error:', err);
    const isProd = process.env.NODE_ENV === 'production';

    if (err.message && (err.message.includes('not found') || err.message.includes('Insufficient stock') || err.message.includes('Invalid item'))) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    return NextResponse.json({
      error: 'Database connection failed',
      details: isProd ? 'Internal Server Error' : (err.message || 'Could not connect to local database.'),
      code: 'CONNECTION_ERROR'
    }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json({ error: 'Missing order ID or status' }, { status: 400 });
    }

    const data = await prisma.orders.update({
      where: { id },
      data: { status: status.toLowerCase() },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    const recipientEmail = data.customerEmail || data.user?.email || '';
    if (recipientEmail) {
      sendOrderStatusEmail({
        to: recipientEmail,
        customerName: data.customerName || data.user?.name || 'Customer',
        orderNumber: data.orderNumber || data.id.slice(0, 8).toUpperCase(),
        status: data.status,
      }).catch((err) => console.error('Order status email failed:', err));
    }

    return NextResponse.json(data);
  } catch (err: any) {
    console.error('Update order error:', err);
    const isProd = process.env.NODE_ENV === 'production';
    return NextResponse.json({ error: isProd ? 'Internal Server Error' : (err.message || 'Internal Server Error') }, { status: 500 });
  }
}

  