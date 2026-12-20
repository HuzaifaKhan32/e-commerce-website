'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FiHeart, FiPlus, FiCheck, FiLoader } from 'react-icons/fi';
import { Product } from '@/types';
import Badge from './ui/Badge';
import StarRating from './ui/StarRating';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  isWishlisted: boolean;
  isInCart: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onClick,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  isInCart,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [frontError, setFrontError] = useState(false);
  const [backError, setBackError] = useState(false);

  const frontSrc = product.imageUrl || (product as any).image_url || '';
  const backSrc = product.backImageUrl || '';
  const hasBackPreview = Boolean(backSrc && backSrc !== frontSrc && !backError);

  const handleClick = () => {
    setIsLoading(true);
    setTimeout(() => {
      onClick();
    }, 100);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist();
  };

  const topBadge =
    product.stock !== undefined && product.stock > 0 && product.stock <= 5
      ? { label: 'LIMITED RUN', variant: 'crimson' as const }
      : product.rating >= 4.8 || product.reviewCount >= 50
        ? { label: 'SIGNATURE', variant: 'navy' as const }
        : { label: 'NEW ARRIVAL', variant: 'navy' as const };

  return (
    <article
      onClick={handleClick}
      className="group bg-light-surface flex flex-col gap-gutter-sm h-full cursor-pointer relative"
    >
      {/* Image Container */}
      <div className="relative bg-light-surface-container rounded-md overflow-hidden aspect-[3/4] border border-light-outline-variant/80">
        {isLoading && (
          <div className="absolute inset-0 bg-light-surface/80 backdrop-blur-[2px] z-20 flex items-center justify-center">
            <FiLoader className="animate-spin w-7 h-7 text-brand-navy" />
          </div>
        )}

        <Badge variant={topBadge.variant} className="absolute top-2 left-2 z-10">
          {topBadge.label}
        </Badge>

        {frontSrc && !frontError ? (
          <>
            <Image
              src={frontSrc}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              quality={85}
              onError={() => setFrontError(true)}
              className={`object-cover transition-all duration-card-hover ease-card-hover ${
                hasBackPreview ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              }`}
            />
            {hasBackPreview && (
              <Image
                src={backSrc}
                alt={`${product.name} - Back View`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                quality={80}
                onError={() => setBackError(true)}
                className="object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm uppercase px-4 text-center">
            {product.name}
          </div>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-light-surface/95 flex items-center justify-center border border-light-outline-variant transition-all duration-state-change hover:border-brand-navy ${
            isWishlisted ? 'text-crimson-red' : 'text-brand-navy opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
          }`}
        >
          <FiHeart className={`w-4 h-4 ${isWishlisted ? 'fill-crimson-red' : ''}`} />
        </button>

        {/* Quick Add button */}
        <button
          type="button"
          onClick={handleAddToCart}
          aria-label={isInCart ? `${product.name} in bag` : `Add ${product.name} to bag`}
          className={`absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded-xs font-label text-label-sm uppercase transition-all duration-state-change shadow-sm ${
            isInCart
              ? 'bg-forest-green text-on-forest-green'
              : 'bg-brand-navy text-on-brand-navy sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 hover:bg-crimson-red'
          }`}
        >
          {isInCart ? (
            <>
              <FiCheck className="w-3.5 h-3.5" aria-hidden="true" />
              In Bag
            </>
          ) : (
            <>
              <FiPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Quick Add
            </>
          )}
        </button>
      </div>

      {/* Promo / Status Badges */}
      <div className="flex flex-wrap items-center gap-gutter-xs">
        <Badge variant="crimson">FREE SHIPPING</Badge>
        {product.stock !== undefined && product.stock === 0 ? (
          <Badge variant="neutral">OUT OF STOCK</Badge>
        ) : product.stock !== undefined && product.stock <= 5 ? (
          <Badge variant="gold">{product.stock} LEFT</Badge>
        ) : (
          <Badge variant="forest">IN STOCK</Badge>
        )}
      </div>

      {/* Rating */}
      <StarRating rating={product.rating} reviewCount={product.reviewCount} />

      {/* Title */}
      <h3 className="font-title text-title-sm text-light-on-surface line-clamp-2 group-hover:text-brand-navy transition-colors">
        {product.name}
      </h3>

      {/* Price */}
      <div className="flex items-baseline gap-gutter-sm tabular-nums mt-auto">
        <span className="font-title text-title-md text-light-on-surface">
          ${product.price.toFixed(2)}
        </span>
      </div>
    </article>
  );
};

export default ProductCard;
