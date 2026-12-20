'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ShopPage from '@/components/ShopPage';
import ProductSkeleton from '@/components/ProductSkeleton';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types';

export default function ShopClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category') || '';

  const { toggleCart, toggleWishlist, wishlist, isProductInCart, addToRecentlyViewed } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    try {
      const response = await fetch('/api/products?limit=100');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();

      const mappedProducts: Product[] = (Array.isArray(data) ? data : []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: parseFloat(p.price) || 0,
        rating: parseFloat(p.rating) || 5,
        reviewCount: p.review_count || 0,
        imageUrl: p.image_url || '',
        backImageUrl: p.back_image_url || undefined,
        images: Array.isArray(p.images) ? p.images : undefined,
        category: p.category || 'Jackets',
        description: p.description || '',
        stock: p.stock ?? 0,
      }));

      setProducts(mappedProducts);
    } catch (err) {
      console.error('Shop catalog temporarily unavailable:', err);
      setProducts([]);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleProductClick = (product: Product) => {
    addToRecentlyViewed(product.id);
    router.push(`/product/${product.id}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md">
        <div className="h-10 w-64 rounded-xs bg-light-surface-container-high animate-pulse mb-gutter-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl">
          <div className="hidden lg:block lg:col-span-3 h-96 rounded-md bg-light-surface-container-low animate-pulse" />
          <div className="lg:col-span-9 grid grid-cols-2 md:grid-cols-3 gap-gutter-xl">
            {[...Array(6)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <ShopPage
      products={products}
      initialCategory={categoryParam}
      loadFailed={loadFailed}
      onRetry={fetchProducts}
      onProductClick={handleProductClick}
      onAddToCart={toggleCart}
      onToggleWishlist={toggleWishlist}
      wishlistIds={wishlist}
      isProductInCart={isProductInCart}
    />
  );
}
