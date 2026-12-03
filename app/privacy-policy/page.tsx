import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | Leather Land',
  description: 'How Leather Land collects, uses, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-3">Legal</p>
      <h1 className="font-serif text-4xl md:text-5xl font-bold text-secondary mb-8">Privacy Policy</h1>

      <div className="bg-white rounded-2xl p-8 md:p-10 shadow-soft border border-taupe/10 space-y-6 text-grey text-sm leading-relaxed">
        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">1. Information We Collect</h2>
          <p>
            When you place an order (as a guest or registered customer), subscribe to our newsletter, or contact us, we collect the information you provide—such as your name, email address, phone number, and shipping address.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">2. How We Use Your Information</h2>
          <p>
            We use your information strictly to process and deliver your Cash on Delivery orders, send order status updates, respond to support inquiries, and improve your shopping experience. We never sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">3. Guest Shopping & Cookies</h2>
          <p>
            You may browse, save items to your bag or wishlist, and complete checkout without creating an account. Local browser storage is used to keep your guest bag and wishlist between page visits.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold text-secondary mb-2">4. Contact Us</h2>
          <p>
            If you have questions about your data or wish to request deletion of your account information, please reach out via our{' '}
            <Link href="/contact" className="text-primary font-bold underline">
              Contact Page
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
