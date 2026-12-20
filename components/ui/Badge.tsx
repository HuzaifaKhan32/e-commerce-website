import React from 'react';

export type BadgeVariant = 'navy' | 'crimson' | 'forest' | 'gold' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  navy: 'bg-brand-navy text-on-brand-navy',
  crimson: 'bg-crimson-red text-on-crimson-red',
  forest: 'bg-forest-green text-on-forest-green',
  gold: 'bg-amber-gold text-on-amber-gold',
  neutral: 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant',
};

export default function Badge({ variant = 'navy', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
