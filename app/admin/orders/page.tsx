'use client';

import React, { useEffect, useState } from 'react';
import { FiPackage, FiClock, FiCheckCircle, FiTruck, FiLoader, FiChevronDown, FiChevronUp, FiMapPin, FiPhone } from 'react-icons/fi';
import { formatPrice } from '@/utils/orderSummary';

interface Order {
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
  total: number;
  status: string;
  created_at: string;
  users: {
    name: string;
    email: string;
  } | null;
  order_items: {
    id: string;
    quantity: number;
    color?: string;
    price: number;
    products: {
      name: string;
      image_url?: string;
    };
  }[];
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });

      if (res.ok) {
        fetchOrders();
      } else {
        alert('Failed to update order status');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update order status');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <FiClock className="text-yellow-500" />;
      case 'processing':
        return <FiPackage className="text-blue-500" />;
      case 'shipped':
        return <FiTruck className="text-purple-500" />;
      case 'delivered':
        return <FiCheckCircle className="text-green-500" />;
      default:
        return <FiPackage className="text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'shipped':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'delivered':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <FiLoader className="animate-spin text-4xl text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-serif font-bold text-secondary mb-2">Orders</h1>
        <p className="text-grey">Manage and track customer and guest orders</p>
      </div>

      <div className="bg-white rounded-2xl border border-taupe/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-ivory/30 border-b border-taupe/20">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Order #</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Customer &amp; Contact</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Shipping Address</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Items</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Total</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Status</th>
                <th className="text-left px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Date</th>
                <th className="text-right px-6 py-4 text-xs font-bold text-taupe uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-taupe/10">
              {orders.map((order) => {
                const displayName = order.customer_name || order.users?.name || 'Guest Customer';
                const displayEmail = order.customer_email || order.users?.email || 'No email';
                const isExpanded = expandedId === order.id;

                return (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-ivory/20 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-secondary">
                        <div>{order.order_number || order.id.slice(0, 8).toUpperCase()}</div>
                        {!order.user_id && (
                          <span className="inline-block mt-1 text-[10px] font-sans uppercase tracking-wider bg-ivory text-grey px-2 py-0.5 rounded">
                            Guest
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-secondary">{displayName}</p>
                          <p className="text-xs text-grey">{displayEmail}</p>
                          <p className="text-xs text-primary font-medium flex items-center gap-1">
                            <FiPhone className="text-[11px] shrink-0" />
                            {order.customer_phone || 'No phone provided'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-[240px]">
                        <div className="text-xs text-secondary leading-relaxed">
                          {order.shipping_address ? (
                            <>
                              <p className="font-medium">{order.shipping_address}</p>
                              <p className="text-grey">
                                {[order.city, order.state, order.postal_code].filter(Boolean).join(', ')}
                                {order.country ? ` · ${order.country}` : ''}
                              </p>
                            </>
                          ) : (
                            <span className="text-taupe italic">No address recorded</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-grey">{order.order_items.length} items</td>
                      <td className="px-6 py-4 font-bold text-primary">{formatPrice(order.total)}</td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-widest w-fit ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          {order.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-grey text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                            className="px-3 py-2 border border-taupe/30 rounded-lg text-xs font-bold bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                          </select>
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : order.id)}
                            className="p-2 rounded-lg border border-taupe/20 text-grey hover:text-secondary hover:bg-ivory/40 transition-colors"
                            aria-label="Toggle order details"
                          >
                            {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-ivory/20">
                        <td colSpan={8} className="px-6 py-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <h4 className="text-xs font-bold uppercase tracking-widest text-taupe flex items-center gap-2">
                                <FiMapPin /> Shipping Details
                              </h4>
                              <p className="text-sm text-secondary font-medium">
                                {order.shipping_address || 'No street address recorded'}<br />
                                {[order.city, order.state, order.postal_code].filter(Boolean).join(', ')}
                                {order.country ? ` · ${order.country}` : ''}
                              </p>
                              {order.customer_phone && (
                                <p className="text-xs text-grey flex items-center gap-1.5">
                                  <FiPhone /> {order.customer_phone}
                                </p>
                              )}
                              <p className="text-xs text-grey pt-1">
                                Payment: <span className="font-bold text-secondary">Cash on Delivery</span>
                              </p>
                            </div>

                            <div className="space-y-2">
                              <h4 className="text-xs font-bold uppercase tracking-widest text-taupe">Items Ordered</h4>
                              <div className="space-y-2">
                                {order.order_items.map((item) => (
                                  <div key={item.id} className="flex justify-between text-sm">
                                    <span className="text-secondary">
                                      {item.products?.name || 'Product'} ({item.color || 'Espresso'}) × {item.quantity}
                                    </span>
                                    <span className="font-bold text-secondary">
                                      {formatPrice(item.price * item.quantity)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {orders.length === 0 && (
        <div className="bg-white rounded-2xl border border-taupe/20 border-dashed p-12 text-center">
          <FiPackage className="text-6xl text-taupe/40 mx-auto mb-4" />
          <p className="text-grey font-medium">No orders yet</p>
        </div>
      )}
    </div>
  );
}
