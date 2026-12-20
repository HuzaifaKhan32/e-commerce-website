'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiLoader, FiAlertTriangle } from 'react-icons/fi';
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

function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case 'delivered':
      return 'bg-forest-green text-on-forest-green';
    case 'shipped':
      return 'bg-brand-navy text-on-brand-navy';
    case 'processing':
      return 'bg-amber-gold text-on-amber-gold';
    case 'cancelled':
      return 'bg-crimson-red text-on-crimson-red';
    default:
      return 'bg-light-surface-container-high text-light-on-surface';
  }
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
        <FiLoader className="animate-spin w-8 h-8 text-brand-navy" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-light-surface border border-crimson-red rounded-md p-gutter-xl font-body text-body-md text-crimson-red">
        {error || 'Unable to load statistics.'}
      </div>
    );
  }

  const avgOrderValue = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0;

  return (
    <div className="flex flex-col gap-gutter-2xl animate-fade-in">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-brand-navy">
          Store Performance Overview
        </h1>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Live store performance, recent order queue, and inventory alerts.
        </p>
      </div>

      {/* 4 KPI METRIC CARDS */}
      <section
        aria-label="Key Performance Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Total Revenue
          </span>
          <span className="font-headline text-headline-md text-brand-navy tabular-nums">
            {formatPrice(stats.totalRevenue)}
          </span>
          <span className="font-body text-body-sm text-forest-green">
            All completed &amp; active orders
          </span>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Total Orders
          </span>
          <span className="font-headline text-headline-md text-brand-navy tabular-nums">
            {stats.totalOrders}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {stats.pendingOrders} pending fulfillment
          </span>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Active Products
          </span>
          <span className="font-headline text-headline-md text-brand-navy tabular-nums">
            {stats.totalProducts}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {stats.lowStockProducts.length} low-stock alerts
          </span>
        </article>

        <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Avg. Order Value
          </span>
          <span className="font-headline text-headline-md text-brand-navy tabular-nums">
            {formatPrice(avgOrderValue)}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {stats.totalUsers} registered users
          </span>
        </article>
      </section>

      {/* RECENT ORDERS TABLE & LOW STOCK ALERTS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Orders Table (8 cols) */}
        <div className="lg:col-span-8 bg-light-surface border border-light-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-brand-navy">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="font-label text-label-sm text-crimson-red uppercase hover:underline"
            >
              View All
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant p-gutter-2xl text-center">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-xl py-gutter-md font-label text-label-sm text-light-on-surface-variant uppercase">
                      Order
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant uppercase">
                      Customer
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant uppercase">
                      Items
                    </th>
                    <th className="px-gutter-md py-gutter-md font-label text-label-sm text-light-on-surface-variant uppercase">
                      Status
                    </th>
                    <th className="px-gutter-xl py-gutter-md font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {stats.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="px-gutter-xl py-gutter-md">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-label text-label-md text-brand-navy tabular-nums hover:text-crimson-red"
                        >
                          {order.order_number}
                        </Link>
                      </td>
                      <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface">
                        <div>{order.customer_name}</div>
                        <div className="text-light-on-surface-variant text-[11px] truncate max-w-[180px]">
                          {order.customer_email}
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <span
                          className={`inline-flex px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase ${getStatusBadgeClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-gutter-xl py-gutter-md font-title text-title-sm text-light-on-surface text-right tabular-nums">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Card (4 cols) */}
        <div className="lg:col-span-4 bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-brand-navy flex items-center gap-gutter-xs">
              <FiAlertTriangle className="w-4 h-4 text-crimson-red" aria-hidden="true" />
              Low Stock Alerts
            </h2>
            <Link
              href="/admin/products"
              className="font-label text-label-sm text-brand-navy uppercase hover:underline"
            >
              Manage
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant py-gutter-lg text-center">
              All products are well stocked.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {stats.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-title text-title-sm text-light-on-surface truncate">
                      {p.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {p.category}
                    </p>
                  </div>
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase shrink-0 tabular-nums ${
                      p.stock === 0
                        ? 'bg-crimson-red text-on-crimson-red'
                        : 'bg-amber-gold text-on-amber-gold'
                    }`}
                  >
                    {p.stock === 0 ? 'OUT' : `${p.stock} LEFT`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
