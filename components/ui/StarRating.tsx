import React from 'react';
import { FiStar } from 'react-icons/fi';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  showValue?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export default function StarRating({
  rating,
  reviewCount,
  showValue = false,
  size = 'sm',
  className = '',
}: StarRatingProps) {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const filledCount = Math.round(safeRating);
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div
      className={`inline-flex items-center gap-gutter-xs ${className}`}
      role="img"
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5 stars${reviewCount !== undefined ? ` based on ${reviewCount} reviews` : ''}`}
    >
      <div className="inline-flex items-center gap-0.5 text-amber-gold" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <FiStar
            key={i}
            className={`${iconClass} ${i < filledCount ? 'fill-amber-gold text-amber-gold' : 'text-light-outline-variant'}`}
          />
        ))}
      </div>
      {showValue && (
        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
          {safeRating.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
