'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiX, FiShoppingBag, FiTrash2, FiTruck, FiLock } from 'react-icons/fi';
import { useStore } from '@/context/StoreContext';
import { calculateOrderSummary, formatPrice } from '@/utils/orderSummary';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose }) => {
  const { cart, updateCartQuantity, removeFromCart } = useStore();
  const sidebarRef = useRef<HTMLElement>(null);
  const [giftBox, setGiftBox] = useState(true);
  const [promoCode, setPromoCode] = useState('');
  const [promoNote, setPromoNote] = useState<string | null>(null);

  const summary = calculateOrderSummary(cart);
  const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const progressPct = Math.min(
    100,
    summary.freeShippingThreshold > 0
      ? (summary.subtotal / summary.freeShippingThreshold) * 100
      : 100
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node) && isOpen) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoCode.trim().toUpperCase();
    if (!cleaned) return;
    setPromoNote(`Code "${cleaned}" noted — eligible discounts apply during final confirmation.`);
  };

  return (
    <>
      {/* Dark Overlay Scrim */}
      <div
        className={`fixed inset-0 z-40 bg-brand-navy/60 transition-opacity duration-200 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Slide-Out Shopping Bag Drawer */}
      <aside
        ref={sidebarRef}
        aria-label="Shopping Bag"
        role="dialog"
        aria-modal="true"
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-light-surface shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Top */}
        <div className="flex flex-col border-b border-light-outline-variant shrink-0">
          <div className="px-gutter-xl py-gutter-lg flex items-center justify-between border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <FiShoppingBag className="w-5 h-5 text-brand-navy" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-brand-navy">
                Your Bag (<span className="tabular-nums">{totalCount}</span>)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shopping bag"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <FiX className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-light-surface-container-low px-gutter-xl py-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <FiTruck className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-light-on-surface">
                {summary.qualifiesForFreeShipping ? (
                  <>
                    Unlocked! <strong className="font-semibold text-forest-green">Complimentary Express Shipping</strong> &amp; 30-Day Exchanges
                  </>
                ) : (
                  <>
                    Add <strong className="font-semibold text-brand-navy tabular-nums">{formatPrice(summary.amountUntilFreeShipping)}</strong> for free express shipping
                  </>
                )}
              </span>
            </div>
            <div className="w-full h-1.5 bg-light-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-forest-green rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-gutter-xl py-gutter-lg flex flex-col gap-gutter-xl custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-section-md gap-gutter-md">
              <div className="w-16 h-16 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                <FiShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <p className="font-headline text-title-lg text-brand-navy">Your bag is empty</p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs max-w-xs">
                  Explore handcrafted lambskin leather jackets ready to ship within 24 hours.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={onClose}
                className="inline-flex items-center justify-center bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-light-secondary/90 transition-colors"
              >
                Shop Collection
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-gutter-lg">
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="flex gap-gutter-md pb-gutter-lg border-b border-light-outline-variant last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={`/product/${item.productId}`}
                      onClick={onClose}
                      className="relative w-24 h-28 bg-light-surface-container rounded-md overflow-hidden shrink-0"
                    >
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-gutter-xs">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <Link
                            href={`/product/${item.productId}`}
                            onClick={onClose}
                            className="font-title text-title-sm text-brand-navy line-clamp-2 hover:text-crimson-red transition-colors"
                          >
                            {item.name}
                          </Link>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {item.color}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-light-on-surface-variant hover:text-crimson-red transition-colors duration-state-change shrink-0 p-1"
                        >
                          <FiTrash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-gutter-xs">
                        <div className="inline-flex items-center border border-light-outline-variant rounded-xs bg-light-surface">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                          >
                            -
                          </button>
                          <span className="font-label text-label-md px-gutter-sm tabular-nums text-light-on-surface">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex items-baseline gap-gutter-xs tabular-nums">
                          <span className="font-title text-title-md text-light-on-surface">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Gift Box Option & Promo Note */}
              <div className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftBox}
                    onChange={(e) => setGiftBox(e.target.checked)}
                    className="rounded-xs border-light-outline text-brand-navy focus:ring-brand-navy"
                  />
                  <span className="font-body text-body-sm text-light-on-surface">
                    Include complimentary luxury garment box &amp; dust bag
                  </span>
                </label>

                <form onSubmit={handlePromoSubmit} className="flex items-stretch gap-gutter-xs">
                  <label htmlFor="drawer-promo-input" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="drawer-promo-input"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Promo code (optional)"
                    className="flex-1 bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                  />
                  <button
                    type="submit"
                    className="bg-brand-navy text-on-brand-navy px-gutter-lg py-gutter-sm rounded-xs font-label text-label-md uppercase hover:bg-footer-navy transition-colors duration-state-change"
                  >
                    Apply
                  </button>
                </form>
                {promoNote && (
                  <p role="status" className="font-body text-body-sm text-forest-green">
                    {promoNote}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md shrink-0">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between tabular-nums">
                <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
                <span className="font-title text-title-sm text-light-on-surface">
                  {formatPrice(summary.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span className="font-body text-body-sm text-light-on-surface-variant">Estimated Tax</span>
                <span className="font-body text-body-sm text-light-on-surface">
                  {formatPrice(summary.tax)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">Express Shipping</span>
                <span className="font-label text-label-sm text-forest-green uppercase">FREE</span>
              </div>
              <div className="flex items-center justify-between pt-gutter-sm mt-gutter-xs border-t border-light-outline-variant tabular-nums">
                <span className="font-title text-title-md text-brand-navy">Estimated Total</span>
                <span className="font-headline text-title-lg text-brand-navy">
                  {formatPrice(summary.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <Link
                href="/checkout"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red px-gutter-xl py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-light-secondary/90 transition-colors duration-state-change"
              >
                <FiLock className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">PROCEED TO CHECKOUT — {formatPrice(summary.total)}</span>
              </Link>
              <Link
                href="/cart"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center bg-light-surface border border-light-outline-variant text-brand-navy px-gutter-xl py-gutter-sm rounded-xs font-label text-label-md uppercase tracking-wider hover:border-brand-navy transition-colors"
              >
                View Full Bag
              </Link>
            </div>

            <div className="flex flex-col items-center gap-gutter-xs text-center">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                30-Day Money-Back Guarantee • Easy Size Exchanges
              </span>
              <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                {['VISA', 'MC', 'AMEX', 'PAYPAL', 'COD'].map((badge) => (
                  <span
                    key={badge}
                    className="bg-light-surface border border-light-outline-variant text-brand-navy px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartSidebar;
