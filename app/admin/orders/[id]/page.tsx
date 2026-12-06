'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  FiArrowLeft,
  FiPackage,
  FiClock,
  FiTruck,
  FiCheckCircle,
  FiXCircle,
  FiLoader,
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCreditCard,
  FiExternalLink,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { formatPrice } from '@/utils/orderSummary';

interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  color?: string;
  price: number;
  products: {
    name: string;
    image_url: string;
  };
}

interface OrderDetail {
  id: string;
  order_number?: string;
  user_id: string | null;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  payment_method?: string;
  subtotal?: number;
  tax?: number;
  shipping_cost?: number;
  total: number;
  status: string;
  created_at: string;
  users: {
    name: string;
    email: string;
  } | null;
  order_items: OrderItem[];
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrderDetailPage() {
  const params = useParams();
  const orderId = typeof params?.id === 'string' ? params.id : '';

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [selectedStatus, setSelectedStatus] = useState('pending');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;
    const fetchOrder = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/orders?id=${encodeURIComponent(orderId)}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Order not found');
        }
        const data: OrderDetail = await res.json();
        setOrder(data);
        setSelectedStatus(data.status.toLowerCase());
      } catch (err: any) {
        setError(err.message || 'Failed to load order');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  const handleStatusUpdate = async () => {
    if (!order || isUpdating) return;
    setIsUpdating(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: order.id, status: selectedStatus }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update status');
      }

      setOrder((prev) => (prev ? { ...prev, status: selectedStatus } : prev));
      toast.success(`Order status updated to ${selectedStatus}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-yellow-50 text-yellow-700 border-yellow-200 text-xs font-bold uppercase tracking-widest">
            <FiClock /> Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200 text-xs font-bold uppercase tracking-widest">
            <FiPackage /> Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-purple-50 text-purple-700 border-purple-200 text-xs font-bold uppercase tracking-widest">
            <FiTruck /> Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-green-50 text-green-700 border-green-200 text-xs font-bold uppercase tracking-widest">
            <FiCheckCircle /> Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-red-50 text-red-700 border-red-200 text-xs font-bold uppercase tracking-widest">
            <FiXCircle /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border bg-gray-50 text-gray-700 border-gray-200 text-xs font-bold uppercase tracking-widest">
            <FiPackage /> {status}
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <FiLoader className="animate-spin text-4xl text-primary" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-grey hover:text-secondary transition-colors"
        >
          <FiArrowLeft /> Back to Orders
        </Link>
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-8 text-center">
          <p className="font-bold">{error || 'Order not found'}</p>
        </div>
      </div>
    );
  }

  const displayOrderNumber = order.order_number || `LL-${order.id.slice(0, 8).toUpperCase()}`;
  const customerName = order.customer_name || order.users?.name || 'Guest Customer';
  const customerEmail = order.customer_email || order.users?.email || 'Not provided';
  const subtotal = order.subtotal ?? order.total;
  const tax = order.tax ?? 0;
  const shippingCost = order.shipping_cost ?? 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-grey hover:text-primary transition-colors"
          >
            <FiArrowLeft /> Back to Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-serif font-bold text-secondary">Order {displayOrderNumber}</h1>
            {!order.user_id ? (
              <span className="text-[10px] font-bold uppercase tracking-widest bg-ivory text-grey px-3 py-1 rounded-full border border-taupe/20">
                Guest Checkout
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary px-3 py-1 rounded-full">
                Registered User
              </span>
            )}
            {getStatusBadge(order.status)}
          </div>
          <p className="text-xs text-grey">
            Placed on{' '}
            {new Date(order.created_at).toLocaleString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            · ID: <span className="font-mono">{order.id}</span>
          </p>
        </div>

        {/* Status Update Card */}
        <div className="bg-white rounded-2xl border border-taupe/20 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex flex-col">
            <label
              htmlFor="admin-order-status"
              className="text-[10px] font-bold uppercase tracking-widest text-taupe mb-1"
            >
              Update Status
            </label>
            <select
              id="admin-order-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2.5 border border-taupe/30 rounded-xl text-sm font-bold text-secondary bg-ivory/20 focus:outline-none focus:border-primary"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleStatusUpdate}
            disabled={isUpdating || selectedStatus === order.status.toLowerCase()}
            className="sm:mt-4 px-6 py-2.5 rounded-xl bg-primary hover:bg-secondary text-white text-xs font-bold uppercase tracking-widest transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isUpdating ? <FiLoader className="animate-spin text-base" /> : 'Save Status'}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Ordered Products */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-taupe/20 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-taupe/10 flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-secondary">
                Ordered Items ({order.order_items.length})
              </h2>
            </div>

            <div className="divide-y divide-taupe/10">
              {order.order_items.map((item) => (
                <div key={item.id} className="p-6 flex flex-col sm:flex-row sm:items-center gap-6">
                  <div className="w-24 h-28 rounded-xl overflow-hidden bg-ivory border border-taupe/10 shrink-0">
                    {item.products?.image_url ? (
                      <img
                        src={item.products.image_url}
                        alt={item.products.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-taupe">
                        <FiPackage className="text-2xl" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-secondary">
                          {item.products?.name || 'Product'}
                        </h3>
                        <Link
                          href={`/product/${item.product_id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-0.5"
                        >
                          View Product <FiExternalLink className="text-[11px]" />
                        </Link>
                      </div>
                      <p className="font-serif text-lg font-bold text-primary shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-1 text-xs text-grey">
                      <span className="px-3 py-1 rounded-lg bg-ivory/60 border border-taupe/15 font-medium text-secondary">
                        Color: <strong>{item.color || 'Espresso'}</strong>
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-ivory/60 border border-taupe/15 font-medium text-secondary">
                        Quantity: <strong>{item.quantity}</strong>
                      </span>
                      <span className="px-3 py-1 rounded-lg bg-ivory/60 border border-taupe/15 font-medium text-secondary">
                        Unit Price: <strong>{formatPrice(item.price)}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals Footer */}
            <div className="bg-ivory/30 px-6 py-6 border-t border-taupe/10">
              <div className="max-w-xs ml-auto space-y-2.5 text-sm">
                <div className="flex justify-between text-grey">
                  <span>Subtotal</span>
                  <span className="font-bold text-secondary">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-grey">
                  <span>Shipping</span>
                  <span className="font-bold text-green-700">
                    {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-grey">
                  <span>Tax</span>
                  <span className="font-bold text-secondary">{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-taupe/20 text-base font-bold text-secondary">
                  <span>Grand Total</span>
                  <span className="font-serif text-2xl text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Customer & Shipping Details */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-taupe/20 shadow-sm p-6 space-y-5">
            <h2 className="font-serif text-xl font-bold text-secondary border-b border-taupe/10 pb-3">
              Customer Information
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <FiUser className="text-primary text-lg mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-taupe">Full Name</p>
                  <p className="font-bold text-secondary">{customerName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiMail className="text-primary text-lg mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-taupe">Email Address</p>
                  <p className="font-medium text-secondary break-all">{customerEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiPhone className="text-primary text-lg mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-taupe">Phone Number</p>
                  <p className="font-bold text-secondary">{order.customer_phone || 'Not provided'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-taupe/20 shadow-sm p-6 space-y-5">
            <h2 className="font-serif text-xl font-bold text-secondary border-b border-taupe/10 pb-3">
              Shipping &amp; Payment
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <FiMapPin className="text-primary text-lg mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-taupe">Delivery Address</p>
                  {order.shipping_address ? (
                    <div className="text-secondary font-medium leading-relaxed">
                      <p>{order.shipping_address}</p>
                      <p>
                        {[order.city, order.state].filter(Boolean).join(', ')}
                        {order.postal_code ? ` ${order.postal_code}` : ''}
                      </p>
                      <p>{order.country || 'Pakistan'}</p>
                    </div>
                  ) : (
                    <p className="text-taupe italic">No shipping address recorded</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-taupe/10">
                <FiCreditCard className="text-primary text-lg mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-taupe">Payment Method</p>
                  <p className="font-bold text-secondary">
                    {order.payment_method === 'cash_on_delivery' || !order.payment_method
                      ? 'Cash on Delivery (COD)'
                      : order.payment_method}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
