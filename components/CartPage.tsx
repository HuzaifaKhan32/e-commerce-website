'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiTrash2, FiArrowLeft, FiArrowRight, FiLock, FiRefreshCw, FiCheckCircle } from 'react-icons/fi';
import { CartItem } from '@/types';
import { calculateOrderSummary, formatPrice } from '@/utils/orderSummary';
import { useStore } from '@/context/StoreContext';

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onContinueShopping: () => void;
  onCheckout: () => void;
}

const CartPage: React.FC<CartPageProps> = ({
  items,
  onUpdateQuantity,
  onRemove,
  onContinueShopping,
  onCheckout,
}) => {
  const { session } = useStore();
  const summary = calculateOrderSummary(items);
  const totalCount = items.reduce((sum, i) => sum + (i.quantity || 0), 0);

  return (
    <div className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md animate-fade-in">
      <div className="mb-gutter-xl flex flex-col sm:flex-row sm:items-baseline sm:justify-between border-b border-light-outline-variant pb-gutter-lg">
        <h1 className="font-headline text-headline-lg text-brand-navy">Shopping Bag</h1>
        <p className="mt-1 sm:mt-0 font-body text-body-md text-light-on-surface-variant tabular-nums">
          {totalCount} {totalCount === 1 ? 'item' : 'items'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-section-lg text-center max-w-md mx-auto flex flex-col items-center gap-gutter-md">
          <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden bg-light-surface-container border border-light-outline-variant">
            <Image
              src="/her-section.png"
              alt="Leather Land collection"
              fill
              sizes="(max-width: 640px) 100vw, 448px"
              className="object-cover"
            />
          </div>
          <p className="font-headline text-headline-sm text-brand-navy">
            Your bag is empty
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Explore our collection of 100% real lambskin leather outerwear.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="inline-flex items-center gap-gutter-sm bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors"
          >
            Shop Collection <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            {!session.user && (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
                <p className="font-body text-body-sm text-light-on-surface">
                  Guest checkout is available — or sign in to use saved addresses and track your orders.
                </p>
                <Link
                  href="/auth?callbackUrl=/cart"
                  className="font-label text-label-md uppercase text-brand-navy hover:text-crimson-red shrink-0"
                >
                  Sign In (Optional) →
                </Link>
              </div>
            )}

            {items.map((item) => (
              <article
                key={item.id}
                className="bg-light-surface rounded-md p-gutter-lg border border-light-outline-variant flex flex-col sm:flex-row gap-gutter-lg"
              >
                <div className="relative w-full sm:w-28 h-36 rounded-md overflow-hidden bg-light-surface-container shrink-0">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 112px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 flex flex-col sm:flex-row justify-between gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-title text-title-md text-brand-navy">{item.name}</h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.color}
                    </p>
                  </div>

                  <div className="flex flex-row sm:flex-col md:flex-row items-center justify-between sm:gap-gutter-xl">
                    <div className="inline-flex items-center border border-light-outline-variant rounded-xs bg-light-surface h-9">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-label text-label-md tabular-nums text-brand-navy">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex flex-col items-end min-w-[84px] tabular-nums">
                      <span className="font-headline text-title-md text-brand-navy">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {formatPrice(item.price)} each
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-light-on-surface-variant hover:text-crimson-red transition-colors p-2"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={onContinueShopping}
              className="mt-gutter-sm inline-flex items-center gap-gutter-xs font-label text-label-md text-brand-navy hover:text-crimson-red w-fit"
            >
              <FiArrowLeft className="w-4 h-4" />
              Continue Shopping
            </button>
          </div>

          <aside className="lg:col-span-4 bg-light-surface-container-low rounded-md p-gutter-xl border border-light-outline-variant lg:sticky lg:top-24 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-title-lg text-brand-navy">Order Summary</h2>

            <div className="flex flex-col gap-gutter-sm font-body text-body-md">
              <div className="flex justify-between tabular-nums">
                <span className="text-light-on-surface-variant">Subtotal</span>
                <span className="font-title text-title-sm text-light-on-surface">
                  {formatPrice(summary.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Shipping</span>
                <span className="font-label text-label-sm text-forest-green uppercase">FREE</span>
              </div>
              <div className="flex justify-between tabular-nums">
                <span className="text-light-on-surface-variant">Estimated Tax</span>
                <span className="font-title text-title-sm text-light-on-surface">
                  {formatPrice(summary.tax)}
                </span>
              </div>
            </div>

            {!summary.qualifiesForFreeShipping && (
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Add <strong className="text-brand-navy tabular-nums">{formatPrice(summary.amountUntilFreeShipping)}</strong> for complimentary express shipping
                </p>
                <div className="w-full h-1.5 bg-light-surface-container-high rounded-full overflow-hidden">
                  <div
                    className="h-full bg-forest-green rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (summary.subtotal / summary.freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="border-t border-light-outline-variant pt-gutter-md flex justify-between items-baseline tabular-nums">
              <span className="font-title text-title-md text-brand-navy">Order Total</span>
              <span className="font-headline text-headline-sm text-brand-navy">
                {formatPrice(summary.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors"
            >
              <FiLock className="w-4 h-4" />
              Proceed to Checkout
            </button>

            <div className="flex justify-between font-label text-label-sm text-light-on-surface-variant uppercase pt-gutter-sm border-t border-light-outline-variant">
              <span className="inline-flex items-center gap-1"><FiLock className="w-3.5 h-3.5" /> Secure</span>
              <span className="inline-flex items-center gap-1"><FiRefreshCw className="w-3.5 h-3.5" /> Returns</span>
              <span className="inline-flex items-center gap-1"><FiCheckCircle className="w-3.5 h-3.5" /> Real Leather</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;
