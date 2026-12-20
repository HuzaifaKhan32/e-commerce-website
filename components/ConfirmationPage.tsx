'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiCheckCircle, FiMail, FiTruck, FiArrowRight, FiFileText, FiDownload, FiSearch } from 'react-icons/fi';
import { CartItem } from '@/types';
import { CheckoutInfo } from '@/context/StoreContext';
import { calculateOrderSummary, formatPrice } from '@/utils/orderSummary';

interface ConfirmationPageProps {
  order: {
    orderId?: string;
    orderNumber?: string;
    items: CartItem[];
    info: CheckoutInfo;
  };
  onContinueShopping: () => void;
}

const ConfirmationPage: React.FC<ConfirmationPageProps> = ({ order, onContinueShopping }) => {
  const summary = calculateOrderSummary(order.items);
  const displayOrderNumber =
    order.orderNumber || (order.orderId ? `LL-${order.orderId.slice(0, 8).toUpperCase()}` : 'CONFIRMED');

  const today = new Date();
  const startDeliveryDate = new Date(today);
  startDeliveryDate.setDate(today.getDate() + 3);
  const endDeliveryDate = new Date(today);
  endDeliveryDate.setDate(today.getDate() + 4);
  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const estimatedDeliveryRange = `${startDeliveryDate.toLocaleDateString('en-US', options)} – ${endDeliveryDate.toLocaleDateString('en-US', options)}`;

  const handleDownloadInvoice = () => {
    const invoiceContent = `
LEATHER LAND - ORDER INVOICE
---------------------------------------
Order Number: ${displayOrderNumber}
Date: ${new Date().toLocaleDateString()}
Customer: ${order.info.fullName}
Email: ${order.info.email}
Phone: ${order.info.phone}

SHIPPING ADDRESS:
${order.info.fullName}
${order.info.address}
${order.info.city}, ${order.info.state} ${order.info.postalCode}
${order.info.country}

ORDER SUMMARY:
${order.items.map((item) => `- ${item.name} (${item.color}): ${item.quantity} x $${item.price.toFixed(2)} = $${(item.price * item.quantity).toFixed(2)}`).join('\n')}

---------------------------------------
SUBTOTAL: ${formatPrice(summary.subtotal)}
SHIPPING: FREE
TAX: ${formatPrice(summary.tax)}
TOTAL AMOUNT: ${formatPrice(summary.total)} (USD)
PAYMENT METHOD: Cash on Delivery
---------------------------------------

Thank you for your purchase from Leather Land.
Your order is currently being prepared for shipment.
    `;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Leather-Land-Invoice-${displayOrderNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-screen-lg w-full mx-auto px-gutter-xl py-section-md animate-fade-in">
      {/* Success Header */}
      <div className="flex flex-col items-center text-center gap-gutter-md mb-section-md">
        <div className="w-20 h-20 rounded-full bg-light-surface-container-low border-2 border-forest-green flex items-center justify-center text-forest-green">
          <FiCheckCircle className="w-10 h-10" />
        </div>
        <span className="font-label text-label-sm text-forest-green uppercase">
          ORDER #{displayOrderNumber}
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-brand-navy">
          Order Confirmed!
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Thank you for your purchase, {order.info.fullName.split(' ')[0]}.
        </p>
        <div className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-low rounded-full border border-light-outline-variant font-label text-label-md text-brand-navy">
          <FiMail className="w-4 h-4 text-crimson-red" />
          <span>Confirmation sent to {order.info.email}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface rounded-md p-gutter-xl border border-light-outline-variant flex gap-gutter-lg items-start">
            <div className="p-gutter-md bg-light-surface-container-low rounded-md text-forest-green shrink-0">
              <FiTruck className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h2 className="font-title text-title-md text-brand-navy mb-1">Estimated Delivery</h2>
              <p className="font-headline text-headline-sm text-forest-green mb-gutter-sm">
                {estimatedDeliveryRange}
              </p>
              <div className="w-full bg-light-surface-container-high rounded-full h-1.5 mb-gutter-sm">
                <div className="bg-forest-green h-1.5 rounded-full w-1/4" />
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                We are preparing your order for shipment.
              </p>
            </div>
          </div>

          <div className="bg-light-surface rounded-md p-gutter-xl border border-light-outline-variant">
            <h3 className="font-label text-label-sm uppercase text-light-on-surface-variant mb-gutter-md">
              Shipping Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xl">
              <div>
                <h4 className="font-title text-title-sm text-brand-navy mb-gutter-xs">
                  Shipping Address
                </h4>
                <address className="not-italic font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  {order.info.fullName}<br />
                  {order.info.address}<br />
                  {order.info.city}, {order.info.state} {order.info.postalCode}<br />
                  {order.info.country}
                </address>
              </div>
              <div>
                <h4 className="font-title text-title-sm text-brand-navy mb-gutter-xs">
                  Payment Method
                </h4>
                <div className="flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                  <FiFileText className="w-4 h-4" />
                  <span>Cash on Delivery</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={onContinueShopping}
              className="w-full bg-crimson-red text-on-crimson-red py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors inline-flex items-center justify-center gap-gutter-sm"
            >
              Continue Shopping <FiArrowRight className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <Link
                href={`/track-order?orderNumber=${encodeURIComponent(displayOrderNumber)}&email=${encodeURIComponent(order.info.email)}`}
                className="bg-light-surface border border-light-outline-variant hover:border-brand-navy text-brand-navy py-gutter-md rounded-xs font-label text-label-md uppercase inline-flex items-center justify-center gap-gutter-xs transition-colors"
              >
                <FiSearch className="w-4 h-4" /> Track Order
              </Link>
              <button
                type="button"
                onClick={handleDownloadInvoice}
                className="bg-light-surface border border-light-outline-variant hover:border-brand-navy text-brand-navy py-gutter-md rounded-xs font-label text-label-md uppercase inline-flex items-center justify-center gap-gutter-xs transition-colors"
              >
                <FiDownload className="w-4 h-4" /> Download Invoice
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-light-surface-container-low rounded-md p-gutter-xl border border-light-outline-variant lg:sticky lg:top-24">
          <div className="flex justify-between items-center mb-gutter-lg pb-gutter-sm border-b border-light-outline-variant">
            <h3 className="font-headline text-title-lg text-brand-navy">Order Summary</h3>
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant tabular-nums">
              {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md mb-gutter-lg max-h-96 overflow-y-auto custom-scrollbar">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-gutter-md">
                <div className="relative w-16 h-20 rounded-sm overflow-hidden bg-light-surface-container shrink-0">
                  {item.imageUrl && (
                    <Image src={item.imageUrl} alt={item.name} fill sizes="64px" className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-title text-title-sm text-brand-navy line-clamp-2">{item.name}</h4>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    {item.color} · Qty {item.quantity}
                  </p>
                  <p className="font-title text-title-sm text-light-on-surface tabular-nums mt-0.5">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-xs py-gutter-md border-t border-light-outline-variant tabular-nums font-body text-body-sm">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="text-light-on-surface">{formatPrice(summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Shipping</span>
              <span className="font-label text-label-sm text-forest-green uppercase">FREE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Tax</span>
              <span className="text-light-on-surface">{formatPrice(summary.tax)}</span>
            </div>
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant flex justify-between items-baseline tabular-nums">
            <span className="font-title text-title-md text-brand-navy">Total</span>
            <span className="font-headline text-headline-sm text-brand-navy">
              {formatPrice(summary.total)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ConfirmationPage;
