import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [
      totalOrders,
      pendingOrders,
      totalProducts,
      totalUsers,
      revenueAgg,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      prisma.orders.count(),
      prisma.orders.count({ where: { status: 'pending' } }),
      prisma.product.count(),
      prisma.users.count(),
      prisma.orders.aggregate({
        _sum: { total: true },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        select: { id: true, name: true, stock: true, category: true },
        orderBy: { stock: 'asc' },
        take: 6,
      }),
      prisma.orders.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          user: { select: { name: true, email: true } },
          items: { select: { id: true } },
        },
      }),
    ]);

    return NextResponse.json({
      totalOrders,
      pendingOrders,
      totalProducts,
      totalUsers,
      totalRevenue: revenueAgg._sum.total ? parseFloat(revenueAgg._sum.total.toString()) : 0,
      lowStockProducts,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        order_number: o.orderNumber || `LL-${o.id.slice(0, 8).toUpperCase()}`,
        customer_name: o.customerName || o.user?.name || 'Guest',
        customer_email: o.customerEmail || o.user?.email || '',
        customer_phone: o.customerPhone || '',
        shipping_address: o.shippingAddress || '',
        city: o.city || '',
        country: o.country || '',
        total: parseFloat(o.total.toString()),
        status: o.status,
        item_count: o.items.length,
        created_at: o.createdAt,
      })),
    });
  } catch (err: any) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Failed to load admin statistics' }, { status: 500 });
  }
}
