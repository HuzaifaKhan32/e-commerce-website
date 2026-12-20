'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowRight, FiLock, FiCheckCircle, FiLoader, FiMapPin } from 'react-icons/fi';
import { CartItem } from '@/types';
import { CheckoutInfo, useStore } from '@/context/StoreContext';
import { calculateOrderSummary, formatPrice } from '@/utils/orderSummary';

interface SavedAddress {
  id: string;
  name: string;
  type: string;
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  phone: string;
  is_default: boolean;
}

interface CheckoutPageProps {
  items: CartItem[];
  onPlaceOrder: (info: CheckoutInfo) => Promise<void>;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ items, onPlaceOrder }) => {
  const { session, isPlacingOrder } = useStore();
  const [step, setStep] = useState<1 | 2>(1);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CheckoutInfo>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Pakistan',
  });

  const summary = calculateOrderSummary(items);

  useEffect(() => {
    if (session.user) {
      setFormData((prev) => ({
        ...prev,
        fullName: session.user?.name || prev.fullName,
        email: session.user?.email || prev.email,
      }));

      fetch('/api/addresses')
        .then((res) => (res.ok ? res.json() : []))
        .then((data: SavedAddress[]) => {
          setSavedAddresses(data);
          const defaultAddr = data.find((a) => a.is_default) || data[0];
          if (defaultAddr) {
            applyAddress(defaultAddr);
            setSelectedAddressId(defaultAddr.id);
          }
        })
        .catch(() => {});
    }
  }, [session.user]);

  const applyAddress = (addr: SavedAddress) => {
    setFormData((prev) => ({
      fullName: addr.name,
      email: session.user?.email || prev.email,
      phone: addr.phone,
      address: addr.street,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country || 'Pakistan',
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSelectedAddressId(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md animate-fade-in">
      {/* Progress Steps */}
      <div className="max-w-xl mx-auto mb-gutter-2xl flex items-center justify-center">
        <div className="flex items-center gap-gutter-sm">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-headline text-label-md tabular-nums ${
              step >= 1 ? 'bg-brand-navy text-on-brand-navy' : 'bg-light-surface-container-low text-light-on-surface-variant'
            }`}
          >
            1
          </div>
          <span className="font-label text-label-md uppercase text-brand-navy">Shipping</span>
        </div>
        <div className="flex-1 h-px bg-light-outline-variant mx-gutter-lg max-w-[120px]" />
        <div className="flex items-center gap-gutter-sm">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-headline text-label-md tabular-nums ${
              step >= 2 ? 'bg-brand-navy text-on-brand-navy' : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
            }`}
          >
            2
          </div>
          <span
            className={`font-label text-label-md uppercase ${
              step >= 2 ? 'text-brand-navy' : 'text-light-on-surface-variant'
            }`}
          >
            Review
          </span>
        </div>
      </div>

      {!session.user && (
        <div className="max-w-3xl mx-auto mb-gutter-xl bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-light-on-surface">
            Checking out as a guest. Sign in is optional — only needed for saved addresses and order history.
          </p>
          <Link
            href="/auth?callbackUrl=/checkout"
            className="bg-brand-navy text-on-brand-navy px-gutter-lg py-gutter-sm rounded-xs font-label text-label-md uppercase hover:bg-crimson-red transition-colors shrink-0 text-center"
          >
            Sign In (Optional)
          </Link>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        {step === 1 ? (
          <div className="bg-light-surface p-gutter-2xl rounded-md border border-light-outline-variant">
            <div className="mb-gutter-xl">
              <h1 className="font-headline text-headline-md text-brand-navy mb-1">
                Shipping Information
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Where should we deliver your order?
              </p>
            </div>

            {savedAddresses.length > 0 && (
              <div className="mb-gutter-xl flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-brand-navy uppercase">
                  Saved Addresses
                </span>
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      applyAddress(addr);
                      setSelectedAddressId(addr.id);
                    }}
                    className={`text-left p-gutter-md rounded-md border transition-colors flex gap-gutter-sm ${
                      selectedAddressId === addr.id
                        ? 'border-brand-navy bg-light-surface-container-low'
                        : 'border-light-outline-variant hover:border-brand-navy'
                    }`}
                  >
                    <FiMapPin className="w-4 h-4 text-crimson-red shrink-0 mt-0.5" />
                    <div>
                      <p className="font-title text-title-sm text-brand-navy">
                        {addr.name} · {addr.type}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {addr.street}, {addr.city}, {addr.state} {addr.postal_code}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleNext} className="flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                  <input
                    required
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Ahmed Khan"
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Email Address</span>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. ahmed@example.com"
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Phone Number</span>
                <input
                  required
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+92 300 1234567"
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Address Line 1</span>
                <input
                  required
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street address"
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">City</span>
                  <input
                    required
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Province</span>
                  <input
                    required
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Postal Code (Optional)
                  </span>
                  <input
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Country</span>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                >
                  <option>Pakistan</option>
                </select>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors"
              >
                Continue to Review <FiArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-light-surface p-gutter-2xl rounded-md border border-light-outline-variant flex flex-col gap-gutter-xl">
            <div className="flex flex-wrap justify-between items-center gap-gutter-sm">
              <div>
                <h1 className="font-headline text-headline-md text-brand-navy mb-1">
                  Review Your Order
                </h1>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Please verify your details before placing your order.
                </p>
              </div>
              <span className="bg-forest-green text-on-forest-green px-gutter-md py-gutter-xs rounded-xs font-label text-label-sm uppercase">
                Cash on Delivery
              </span>
            </div>

            <div className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
              {items.map((item) => (
                <div key={item.id} className="flex gap-gutter-md py-gutter-md items-center">
                  <div className="relative w-20 h-24 rounded-md overflow-hidden bg-light-surface-container shrink-0">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-gutter-sm">
                      <div>
                        <h2 className="font-title text-title-sm text-brand-navy">{item.name}</h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {item.color}
                        </p>
                      </div>
                      <p className="font-title text-title-sm text-light-on-surface tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="font-label text-label-sm text-light-on-surface-variant uppercase mt-gutter-xs tabular-nums">
                      Qty: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-light-surface-container-low rounded-md p-gutter-xl border border-light-outline-variant flex flex-col gap-gutter-lg">
              <div className="flex justify-between items-start gap-gutter-md">
                <div>
                  <h3 className="font-label text-label-sm uppercase text-light-on-surface-variant mb-gutter-xs">
                    Ship To
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                    {formData.fullName}<br />
                    {formData.address}<br />
                    {formData.city}, {formData.state} {formData.postalCode}<br />
                    {formData.country}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="font-label text-label-md text-crimson-red uppercase hover:underline"
                >
                  Edit
                </button>
              </div>

              <div className="pt-gutter-md border-t border-light-outline-variant">
                <h3 className="font-label text-label-sm uppercase text-light-on-surface-variant mb-gutter-xs">
                  Payment Method
                </h3>
                <p className="font-title text-title-sm text-brand-navy">Cash on Delivery</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Pay with cash upon delivery. Please have the exact amount ready.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs border-t border-light-outline-variant pt-gutter-lg tabular-nums">
              <div className="flex justify-between font-body text-body-md">
                <span className="text-light-on-surface-variant">Subtotal</span>
                <span className="text-light-on-surface">{formatPrice(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between font-body text-body-sm">
                <span className="text-light-on-surface-variant">Shipping</span>
                <span className="font-label text-label-sm text-forest-green uppercase">FREE</span>
              </div>
              <div className="flex justify-between font-body text-body-sm">
                <span className="text-light-on-surface-variant">Estimated Tax</span>
                <span className="text-light-on-surface">{formatPrice(summary.tax)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-gutter-md mt-gutter-xs border-t border-light-outline-variant">
                <span className="font-title text-title-lg text-brand-navy">Total Amount</span>
                <span className="font-headline text-headline-sm text-brand-navy">
                  {formatPrice(summary.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPlaceOrder(formData)}
              disabled={isPlacingOrder}
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors disabled:opacity-60"
            >
              {isPlacingOrder ? (
                <>
                  <FiLoader className="w-4 h-4 animate-spin" /> Processing Order...
                </>
              ) : (
                <>
                  <FiLock className="w-4 h-4" /> Place Order — {formatPrice(summary.total)}
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant uppercase">
              <FiCheckCircle className="w-3.5 h-3.5 text-forest-green" /> Secure Checkout
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
