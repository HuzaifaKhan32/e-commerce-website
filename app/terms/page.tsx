import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions | Leather Land',
  description: 'Terms and conditions for shopping with Leather Land.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-3">Legal</p>
      <h1 className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-8">Terms &amp; Conditions</h1>

      <div className="bg-white rounded-2xl p-8 md:p-10 shadow-soft border border-taupe/10 space-y-6 text-grey text-sm leading-relaxed">
        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">1. Orders &amp; Cash on Delivery</h2>
          <p>
            All orders placed on Leather Land are subject to stock availability. Currently, orders are fulfilled via Cash on Delivery (COD). Please ensure your shipping address and phone number are accurate so our courier can reach you.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">2. Pricing &amp; Taxes</h2>
          <p>
            Product prices are displayed in USD. Applicable taxes are calculated at checkout and shown clearly before you confirm your order. Standard shipping across Pakistan is complimentary.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">3. Returns &amp; Craftsmanship Warranty</h2>
          <p>
            We stand behind every handcrafted piece with a 30-day return window for unused items in original condition and a lifetime warranty on hardware. For assistance, see our{' '}
            <Link href="/faq" className="text-primary font-bold underline">
              FAQ
            </Link>{' '}
            or{' '}
            <Link href="/contact" className="text-primary font-bold underline">
              Contact Us
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
