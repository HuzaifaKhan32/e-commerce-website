'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { FiSearch, FiLoader } from 'react-icons/fi';
import ProductCard from '@/components/ProductCard';
import ProductUnavailableNotice from '@/components/ui/ProductUnavailableNotice';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';

  const {
    toggleCart,
    toggleWishlist,
    wishlist,
    isProductInCart,
    addToRecentlyViewed,
  } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const fetchSearchResults = useCallback(async () => {
    if (!query) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadFailed(false);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const mappedProducts: Product[] = (Array.isArray(data) ? data : []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: parseFloat(p.price) || 0,
        rating: parseFloat(p.rating) || 0,
        reviewCount: p.review_count || 0,
        imageUrl: p.image_url || '',
        backImageUrl: p.back_image_url || undefined,
        category: p.category || '',
        description: p.description || '',
        stock: p.stock ?? 0,
      }));
      setProducts(mappedProducts);
    } catch (err) {
      console.error('Search temporarily unavailable:', err);
      setProducts([]);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchSearchResults();
  }, [fetchSearchResults]);

  const handleProductClick = (product: Product) => {
    addToRecentlyViewed(product.id);
    router.push(`/product/${product.id}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <FiLoader className="animate-spin w-8 h-8 text-brand-navy" />
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md animate-fade-in">
      <div className="mb-gutter-xl pb-gutter-lg border-b border-light-outline-variant">
        <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
          SEARCH
        </span>
        <h1 className="font-headline text-headline-lg text-brand-navy mt-1">
          Search Results
        </h1>
        {query && (
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Showing results for{' '}
            <span className="font-semibold text-brand-navy">&ldquo;{query}&rdquo;</span>
          </p>
        )}
      </div>

      {!query ? (
        <div className="flex flex-col items-center justify-center py-section-lg bg-light-surface-container-low rounded-md border border-light-outline-variant px-gutter-xl text-center">
          <FiSearch className="w-10 h-10 text-light-on-surface-variant mb-gutter-md" />
          <h2 className="font-headline text-headline-sm text-brand-navy mb-2">No Search Query</h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-sm">
            Please enter a keyword to search our leather outerwear collection.
          </p>
        </div>
      ) : loadFailed ? (
        <ProductUnavailableNotice
          title="No Products Found"
          message="We are currently unable to load search results. Our technical team is working on it — please check back shortly."
          onRetry={fetchSearchResults}
          showHomeLink
        />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-section-lg bg-light-surface-container-low rounded-md border border-light-outline-variant px-gutter-xl text-center">
          <FiSearch className="w-10 h-10 text-light-on-surface-variant mb-gutter-md" />
          <h2 className="font-headline text-headline-sm text-brand-navy mb-2">No Results Found</h2>
          <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-lg max-w-sm">
            We could not find any jackets matching &ldquo;{query}&rdquo;. Try another keyword or browse all outerwear.
          </p>
          <button
            type="button"
            onClick={() => router.push('/shop')}
            className="bg-brand-navy text-on-brand-navy px-gutter-2xl py-gutter-md rounded-xs font-label text-label-md uppercase tracking-wider hover:bg-crimson-red transition-colors"
          >
            Browse All Jackets
          </button>
        </div>
      ) : (
        <>
          <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-lg tabular-nums">
            Found <strong className="text-brand-navy">{products.length}</strong>{' '}
            {products.length === 1 ? 'jacket' : 'jackets'}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-xl items-stretch">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => handleProductClick(product)}
                onAddToCart={() => toggleCart(product)}
                onToggleWishlist={() => toggleWishlist(product.id)}
                isWishlisted={wishlist.includes(product.id)}
                isInCart={isProductInCart(product.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-[50vh]">
          <FiLoader className="animate-spin w-8 h-8 text-brand-navy" />
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
