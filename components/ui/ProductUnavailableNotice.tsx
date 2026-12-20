'use client';

import React from 'react';
import Link from 'next/link';
import { FiPackage, FiRefreshCw } from 'react-icons/fi';

interface ProductUnavailableNoticeProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showHomeLink?: boolean;
  compact?: boolean;
}

export default function ProductUnavailableNotice({
  title = 'No Products Found',
  message = 'We are currently unable to load our collection. Our technical team is working on it — please check back shortly.',
  onRetry,
  showHomeLink = false,
  compact = false,
}: ProductUnavailableNoticeProps) {
  return (
    <div
      role="status"
      className={`w-full bg-light-surface-container-low border border-light-outline-variant rounded-md flex flex-col items-center justify-center text-center ${
        compact ? 'px-gutter-xl py-section-md gap-gutter-sm' : 'px-gutter-2xl py-section-lg gap-gutter-md'
      }`}
    >
      <div className="w-12 h-12 rounded-full bg-brand-navy text-amber-gold flex items-center justify-center">
        <FiPackage className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className={`font-headline text-brand-navy ${compact ? 'text-title-lg' : 'text-headline-sm'}`}>
        {title}
      </h3>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
        {message}
      </p>
      {(onRetry || showHomeLink) && (
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm mt-gutter-xs">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-gutter-xs bg-brand-navy text-on-brand-navy px-gutter-xl py-gutter-sm rounded-xs font-label text-label-md uppercase tracking-wider hover:bg-crimson-red transition-colors duration-state-change"
            >
              <FiRefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Try Again
            </button>
          )}
          {showHomeLink && (
            <Link
              href="/"
              className="inline-flex items-center justify-center border border-light-outline-variant bg-light-surface text-brand-navy px-gutter-xl py-gutter-sm rounded-xs font-label text-label-md uppercase tracking-wider hover:border-brand-navy transition-colors duration-state-change"
            >
              Return Home
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
