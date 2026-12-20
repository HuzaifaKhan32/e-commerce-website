'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { FiTrash2, FiPlus, FiLoader } from 'react-icons/fi';
import { Product } from '@/types';
import ProductCard from './ProductCard';
import ProductUnavailableNotice from './ui/ProductUnavailableNotice';

interface WishlistPageProps {
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onContinueShopping: () => void;
  onClearAll: () => void;
  onProductClick: (product: Product) => void;
  isProductInCart: (id: string) => boolean;
}

const WishlistPage: React.FC<WishlistPageProps> = ({
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onContinueShopping,
  onClearAll,
  onProductClick,
  isProductInCart,
}) => {
  const [items, setItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const fetchWishlistProducts = useCallback(async () => {
    if (wishlistIds.length === 0) {
      setItems([]);
      setLoadFailed(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadFailed(false);
    try {
      const res = await fetch('/api/products?limit=100');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const allProductsData = await res.json();
      const mapped: Product[] = (Array.isArray(allProductsData) ? allProductsData : []).map(
        (p: any) => ({
          id: p.id,
          name: p.name,
          price: parseFloat(p.price) || 0,
          rating: parseFloat(p.rating) || 5,
          reviewCount: p.review_count || 0,
          imageUrl: p.image_url || '',
          backImageUrl: p.back_image_url || undefined,
          category: p.category || 'Jackets',
          stock: p.stock ?? 0,
        })
      );
      setItems(mapped.filter((p) => wishlistIds.includes(p.id)));
    } catch (e) {
      console.error('Wishlist products temporarily unavailable:', e);
      setItems([]);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, [wishlistIds]);

  useEffect(() => {
    fetchWishlistProducts();
  }, [fetchWishlistProducts]);

  return (
    <div className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md animate-fade-in">
      <div className="mb-gutter-xl flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg">
        <div>
          <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
            SAVED ITEMS
          </span>
          <h1 className="font-headline text-headline-lg text-brand-navy mt-1">My Wishlist</h1>
          <p className="mt-1 font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-gutter-xs rounded-xs border border-light-outline-variant bg-light-surface px-gutter-lg py-gutter-sm font-label text-label-md text-light-on-surface hover:border-crimson-red hover:text-crimson-red transition-colors"
          >
            <FiTrash2 className="w-4 h-4" /> Clear All
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-section-lg text-center">
          <FiLoader className="animate-spin w-8 h-8 text-brand-navy mx-auto" />
        </div>
      ) : loadFailed ? (
        <ProductUnavailableNotice
          title="No Products Found"
          message="We are currently unable to load your saved items. Our technical team is working on it — please check back shortly."
          onRetry={fetchWishlistProducts}
          showHomeLink
        />
      ) : items.length === 0 ? (
        <div className="py-section-lg text-center bg-light-surface-container-low rounded-md border border-light-outline-variant px-gutter-xl">
          <div className="inline-flex w-16 h-16 items-center justify-center rounded-full bg-light-surface border border-light-outline-variant mb-gutter-md">
            <FiPlus className="w-6 h-6 text-brand-navy" />
          </div>
          <h2 className="font-headline text-headline-sm text-brand-navy mb-2">
            Your wishlist is empty
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-lg max-w-sm mx-auto">
            Save your favorite Leather Land pieces here to revisit them anytime.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-label text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-xl items-stretch">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onClick={() => onProductClick(product)}
              onAddToCart={() => onAddToCart(product)}
              onToggleWishlist={() => onToggleWishlist(product.id)}
              isWishlisted={true}
              isInCart={isProductInCart(product.id)}
            />
          ))}

          <button
            type="button"
            onClick={onContinueShopping}
            className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-light-outline-variant p-gutter-xl text-center hover:border-brand-navy hover:bg-light-surface-container-low transition-colors gap-gutter-sm min-h-[280px]"
          >
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-light-surface-container-low text-brand-navy">
              <FiPlus className="w-6 h-6" />
            </div>
            <span className="font-headline text-title-md text-brand-navy">Add More</span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Continue browsing outerwear
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
