'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';
import ScrollToTop from '@/components/ScrollToTop';
import { useStore } from '@/context/StoreContext';
import { usePathname } from 'next/navigation';
import { FiMail, FiX } from 'react-icons/fi';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { emailPreview, closeEmailPreview, cartDrawerOpen, closeCartDrawer } = useStore();
  const isAdmin = pathname?.startsWith('/admin');

  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar />}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      {!isAdmin && <Footer />}

      {!isAdmin && <CartSidebar isOpen={cartDrawerOpen} onClose={closeCartDrawer} />}

      {/* Order Notification Preview Modal */}
      {emailPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-gutter-lg bg-brand-navy/60 backdrop-blur-sm animate-fade-in"
          aria-modal="true"
          role="dialog"
          aria-labelledby="email-preview-title"
        >
          <div className="bg-light-surface w-full max-w-2xl rounded-lg shadow-2xl border border-light-outline-variant overflow-hidden animate-scale-in">
            <div className="bg-brand-navy p-gutter-xl flex justify-between items-center text-on-brand-navy">
              <div className="flex items-center gap-gutter-md">
                <div className="w-10 h-10 bg-crimson-red rounded-md flex items-center justify-center text-on-crimson-red">
                  <FiMail className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="email-preview-title" className="font-headline text-title-lg">
                    Leather Land Mail
                  </h3>
                  <p className="font-label text-label-sm uppercase tracking-wider text-amber-gold">
                    Notification Preview
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEmailPreview}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
                aria-label="Close email preview"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <div className="p-gutter-2xl">
              <div className="mb-gutter-lg pb-gutter-md border-b border-light-outline-variant">
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase mb-1">
                  Subject
                </p>
                <p className="font-headline text-title-lg text-brand-navy">
                  {emailPreview.subject}
                </p>
              </div>
              <div
                className="font-body text-body-md text-light-on-surface leading-relaxed whitespace-pre-line"
                aria-label="Email content"
              >
                {emailPreview.body}
              </div>
              <div className="mt-gutter-xl pt-gutter-lg border-t border-light-outline-variant text-center">
                <p className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Sent via Leather Land Atelier
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
