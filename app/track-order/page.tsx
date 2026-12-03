'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiSearch, FiPackage, FiTruck, FiCheckCircle, FiClock, FiArrowRight, FiLoader } from 'react-icons/fi';
import { formatPrice } from '@/utils/orderSummary';

interface TrackedOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  payment_method: string;
  subtotal: number;
  tax: number;
  shipping_cost: number;
  total: number;
  status: string;
  created_at: string;
  order_items: {
    id: string;
    quantity: number;
    color: string;
    price: number;
    products: {
      name: string;
      image_url: string;
    };
  }[];
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const lookupOrder = async (num: string, em: string) => {
    if (!num.trim() || !em.trim()) return;
    setIsLoading(true);
    setError('');
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(num.trim())}&email=${encodeURIComponent(em.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found');
      } else {
        setOrder(data);
      }
    } catch {
      setError('Unable to look up order right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initialNum = searchParams.get('orderNumber');
    const initialEmail = searchParams.get('email');
    if (initialNum && initialEmail) {
      lookupOrder(initialNum, initialEmail);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupOrder(orderNumber, email);
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-100 text-green-800 text-xs font-bold uppercase tracking-widest">
            <FiCheckCircle /> {status}
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-widest">
            <FiTruck /> {status}
          </span>
        );
      case 'processing':
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold uppercase tracking-widest">
            <FiPackage /> {status}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-widest">
            <FiClock /> {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
      <div className="text-center mb-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-3">Order Lookup</p>
        <h1 className="font-serif text-4xl md:text-5xl text-secondary font-bold mb-4">Track Your Order</h1>
        <p className="text-grey max-w-lg mx-auto text-sm">
          Enter your order number and the email address used at checkout to view your live order status.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-8 shadow-soft border border-taupe/10 mb-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5 flex flex-col gap-2">
          <label className="text-[10px] font-bold text-grey uppercase tracking-[0.2em]">Order Number</label>
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g. LL-M8X2K1-ABC"
            className="w-full rounded-xl border border-taupe/20 bg-ivory/20 px-4 py-3.5 text-secondary placeholder-taupe/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
          />
        </div>
        <div className="md:col-span-5 flex flex-col gap-2">
          <label className="text-[10px] font-bold text-grey uppercase tracking-[0.2em]">Email Address</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-taupe/20 bg-ivory/20 px-4 py-3.5 text-secondary placeholder-taupe/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-secondary text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-xs uppercase tracking-widest disabled:opacity-60"
          >
            {isLoading ? <FiLoader className="animate-spin text-lg" /> : <><FiSearch /> Track</>}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-center text-sm font-medium mb-8">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-2xl p-8 shadow-soft border border-taupe/10 space-y-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-taupe/10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe mb-1">Order Number</p>
              <h2 className="font-serif text-2xl font-bold text-secondary">{order.order_number}</h2>
              <p className="text-xs text-grey mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            {getStatusBadge(order.status)}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe mb-3">Shipping To</h3>
              <p className="text-sm text-secondary font-medium leading-relaxed">
                {order.customer_name}<br />
                {order.shipping_address && <>{order.shipping_address}<br /></>}
                {[order.city, order.state, order.postal_code].filter(Boolean).join(', ')}
                {order.country && <><br />{order.country}</>}
              </p>
            </div>
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-taupe mb-3">Payment</h3>
              <p className="text-sm text-secondary font-bold">Cash on Delivery</p>
              <p className="text-xs text-grey mt-1">Pay with cash upon delivery.</p>
            </div>
          </div>

          <div className="divide-y divide-taupe/10 border-t border-b border-taupe/10">
            {order.order_items.map((item) => (
              <div key={item.id} className="py-4 flex items-center gap-4">
                <div className="w-16 h-20 rounded-lg overflow-hidden bg-ivory border border-taupe/10 shrink-0">
                  {item.products.image_url && (
                    <img src={item.products.image_url} alt={item.products.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-secondary text-sm">{item.products.name}</h4>
                  <p className="text-xs text-taupe">{item.color} · Qty: {item.quantity}</p>
                </div>
                <span className="font-serif font-bold text-secondary">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-grey">
              <span>Subtotal</span>
              <span className="font-bold text-secondary">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-grey">
              <span>Shipping</span>
              <span className="font-bold text-green-700 uppercase text-xs">Free</span>
            </div>
            <div className="flex justify-between text-grey">
              <span>Tax</span>
              <span className="font-bold text-secondary">{formatPrice(order.tax)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-taupe/10 text-base font-bold text-secondary">
              <span>Total</span>
              <span className="font-serif text-xl text-primary">{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="pt-4 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary hover:text-secondary transition-colors"
            >
              Continue Shopping <FiArrowRight />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-[50vh]">
          <FiLoader className="animate-spin text-4xl text-primary" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
