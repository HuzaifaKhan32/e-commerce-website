'use client';

import React from 'react';
import Link from 'next/link';
import { FiMessageSquare, FiStar } from 'react-icons/fi';
import NewsletterBand from './ui/NewsletterBand';

const Footer: React.FC = () => {
  return (
    <>
      <NewsletterBand />

      <footer className="w-full bg-footer-navy text-on-footer-navy border-t border-brand-navy pb-20">
        <div className="max-w-screen-xl mx-auto px-gutter-xl py-section-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-2xl">
          {/* Col 1: Brand */}
          <div className="flex flex-col gap-gutter-md">
            <Link href="/" className="font-headline text-headline-sm text-on-footer-navy tracking-[0.12em] uppercase">
              Leather Land
            </Link>
            <p className="font-body text-body-sm text-on-footer-navy opacity-75">
              Full-grain lambskin &amp; cowhide jackets, tailored blazers, and heritage coats crafted by Leather Land with honest direct-to-consumer value.
            </p>
            <div className="flex items-center gap-gutter-sm">
              {[
                { label: 'Facebook', code: 'FB' },
                { label: 'Instagram', code: 'IG' },
                { label: 'Pinterest', code: 'PI' },
                { label: 'YouTube', code: 'YT' },
                { label: 'TikTok', code: 'TT' },
              ].map((social) => (
                <a
                  key={social.code}
                  href="#"
                  aria-label={social.label}
                  className="w-8 h-8 rounded-full bg-brand-navy text-on-brand-navy flex items-center justify-center hover:bg-crimson-red transition-colors duration-state-change"
                >
                  <span className="font-label text-label-sm">{social.code}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Shop */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-footer-navy uppercase tracking-wider mb-gutter-xs">
              Shop
            </h3>
            <Link href="/shop?category=Men" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Men&apos;s Jackets
            </Link>
            <Link href="/shop?category=Women" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Women&apos;s Jackets
            </Link>
            <Link href="/shop?category=Shearling" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Shearling &amp; Trucker
            </Link>
            <Link href="/shop?category=Bomber" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Bomber Jackets
            </Link>
            <Link href="/shop" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              All Outerwear
            </Link>
          </div>

          {/* Col 3: Company */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-footer-navy uppercase tracking-wider mb-gutter-xs">
              Company
            </h3>
            <Link href="/about" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              About Us
            </Link>
            <Link href="/about" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Our Leather
            </Link>
            <Link href="/#reviews" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Reviews
            </Link>
            <Link href="/wishlist" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Wishlist
            </Link>
          </div>

          {/* Col 4: Customer Care */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-footer-navy uppercase tracking-wider mb-gutter-xs">
              Customer Care
            </h3>
            <Link href="/track-order" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Track Order
            </Link>
            <Link href="/faq" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Shipping &amp; Delivery
            </Link>
            <Link href="/faq" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Returns &amp; Exchanges
            </Link>
            <Link href="/contact" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Contact Us
            </Link>
          </div>

          {/* Col 5: Policies */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-on-footer-navy uppercase tracking-wider mb-gutter-xs">
              Policies
            </h3>
            <Link href="/privacy-policy" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Privacy Policy
            </Link>
            <Link href="/terms" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Terms of Service
            </Link>
            <Link href="/faq" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              FAQ
            </Link>
            <Link href="/auth" className="font-body text-body-sm text-on-footer-navy opacity-80 hover:opacity-100 transition-opacity">
              Account Sign In
            </Link>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-brand-navy">
          <div className="max-w-screen-xl mx-auto px-gutter-xl py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <p className="font-body text-body-sm text-on-footer-navy opacity-75">
              © {new Date().getFullYear()} Leather Land. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {['VISA', 'MC', 'AMEX', 'PAYPAL', 'COD'].map((badge) => (
                <span
                  key={badge}
                  className="bg-light-surface text-brand-navy px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase"
                >
                  {badge}
                </span>
              ))}
              <Link
                href="/#reviews"
                className="inline-flex items-center gap-gutter-xs bg-forest-green text-on-forest-green px-gutter-md py-gutter-xs rounded-xs font-label text-label-sm uppercase"
              >
                <FiStar className="w-3 h-3 fill-current" aria-hidden="true" />
                Customer Reviews
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Fixed Bottom-Right Support FAB */}
      <Link
        href="/contact"
        aria-label="Open customer support"
        className="fixed bottom-6 right-6 z-30 w-12 h-12 rounded-full bg-brand-navy text-on-brand-navy shadow-lg flex items-center justify-center hover:bg-crimson-red transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
      >
        <FiMessageSquare className="w-5 h-5" aria-hidden="true" />
      </Link>
    </>
  );
};

export default Footer;
