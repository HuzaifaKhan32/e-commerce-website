'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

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
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full bg-white rounded-3xl p-10 text-center shadow-soft border border-taupe/10 animate-fade-in">
        <div className="size-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-6">
          <FiAlertCircle className="text-3xl" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-secondary mb-4">Something Went Wrong</h1>
        <p className="text-grey text-sm leading-relaxed mb-8">
          We encountered an unexpected issue while loading this page. Please try again or return home.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => reset()}
            className="flex-1 bg-primary hover:bg-secondary text-white font-bold py-3.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <FiRefreshCw /> Try Again
          </button>
          <Link
            href="/"
            className="flex-1 bg-white border border-taupe/30 hover:border-secondary text-secondary font-bold py-3.5 px-6 rounded-xl transition-all text-xs uppercase tracking-widest flex items-center justify-center"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
