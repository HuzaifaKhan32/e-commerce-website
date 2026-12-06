'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FiShoppingBag,
  FiPackage,
  FiDollarSign,
  FiUsers,
  FiAlertTriangle,
  FiArrowRight,
  FiClock,
  FiLoader,
} from 'react-icons/fi';
import { formatPrice } from '@/utils/orderSummary';

interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  totalUsers: number;
  totalRevenue: number;
  lowStockProducts: { id: string; name: string; stock: number; category: string }[];
  recentOrders: {
    id: string;
    order_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone?: string;
    shipping_address?: string;
    city?: string;
    country?: string;
    total: number;
    status: string;
    item_count: number;
    created_at: string;
  }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load dashboard stats');
        return res.json();
      })
      .then((data) => setStats(data))
      .catch((err) => setError(err.message || 'Failed to load dashboard stats'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <FiLoader className="animate-spin text-4xl text-primary" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-sm">
          {error || 'Unable to load statistics.'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary font-serif mb-1">Admin Dashboard</h1>
          <p className="text-grey text-sm">Live overview of Leather Land store performance.</p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-taupe/20 bg-white text-secondary text-xs font-bold uppercase tracking-widest hover:border-primary hover:text-primary transition-colors w-fit"
        >
          View Storefront <FiArrowRight />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <FiShoppingBag className="text-2xl text-primary" />
            </div>
            {stats.pendingOrders > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-widest bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                {stats.pendingOrders} pending
              </span>
            )}
          </div>
          <h3 className="text-2xl font-bold text-secondary font-serif mb-1">{stats.totalOrders}</h3>
          <p className="text-sm text-grey">Total Orders</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-secondary/10 rounded-lg">
              <FiPackage className="text-2xl text-secondary" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-secondary font-serif mb-1">{stats.totalProducts}</h3>
          <p className="text-sm text-grey">Total Products</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <FiDollarSign className="text-2xl text-green-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-secondary font-serif mb-1">{formatPrice(stats.totalRevenue)}</h3>
          <p className="text-sm text-grey">Total Revenue</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiUsers className="text-2xl text-blue-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-secondary font-serif mb-1">{stats.totalUsers}</h3>
          <p className="text-sm text-grey">Registered Users</p>
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-secondary font-serif">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-bold uppercase tracking-widest text-primary hover:text-secondary">
              View All →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-grey py-8 text-center">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-taupe/10">
              {stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="py-3.5 px-2 -mx-2 rounded-lg hover:bg-ivory/40 transition-colors flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-primary">{order.order_number}</p>
                    <p className="text-sm font-medium text-secondary">
                      {order.customer_name} · {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                    </p>
                    <p className="text-xs text-grey truncate">
                      {[order.customer_email, order.customer_phone].filter(Boolean).join(' · ')}
                    </p>
                    {(order.shipping_address || order.city) && (
                      <p className="text-xs text-taupe truncate">
                        {[order.shipping_address, order.city, order.country].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-serif font-bold text-primary">{formatPrice(order.total)}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-grey">
                      <FiClock className="text-xs" /> {order.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-soft border border-taupe/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-secondary font-serif flex items-center gap-2">
              <FiAlertTriangle className="text-amber-500" /> Low Stock Alerts
            </h2>
            <Link href="/admin/products" className="text-xs font-bold uppercase tracking-widest text-primary hover:text-secondary">
              Manage →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-grey py-8 text-center">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-ivory/40 border border-taupe/10">
                  <div className="min-w-0 pr-2">
                    <p className="text-sm font-bold text-secondary truncate">{p.name}</p>
                    <p className="text-xs text-grey">{p.category}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                      p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
