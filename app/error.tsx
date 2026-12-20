'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { FiPackage, FiRefreshCw } from 'react-icons/fi';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-gutter-xl py-section-lg">
      <div className="max-w-md w-full bg-light-surface-container-low rounded-md p-gutter-2xl text-center border border-light-outline-variant flex flex-col items-center gap-gutter-md animate-fade-in">
        <div className="w-14 h-14 bg-brand-navy text-amber-gold rounded-full flex items-center justify-center">
          <FiPackage className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-headline-sm text-brand-navy">
          No Products Found
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          We&apos;re experiencing a temporary issue loading this page. Our technical team is working on it — please check back shortly.
        </p>
        <div className="flex flex-col sm:flex-row gap-gutter-sm w-full mt-gutter-xs">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 bg-brand-navy hover:bg-crimson-red text-on-brand-navy font-label text-label-md uppercase tracking-wider py-gutter-md px-gutter-lg rounded-xs transition-colors inline-flex items-center justify-center gap-gutter-xs"
          >
            <FiRefreshCw className="w-4 h-4" /> Try Again
          </button>
          <Link
            href="/"
            className="flex-1 bg-light-surface border border-light-outline-variant hover:border-brand-navy text-brand-navy font-label text-label-md uppercase tracking-wider py-gutter-md px-gutter-lg rounded-xs transition-colors inline-flex items-center justify-center"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
