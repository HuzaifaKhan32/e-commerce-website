'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';
import { Product } from '@/types';
import ProductCard from './ProductCard';
import ProductUnavailableNotice from './ui/ProductUnavailableNotice';

interface ShopPageProps {
  products: Product[];
  initialCategory?: string;
  loadFailed?: boolean;
  onRetry?: () => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  wishlistIds: string[];
  isProductInCart: (productId: string) => boolean;
}

const STYLE_FILTERS = [
  { id: 'men', label: "Men's Leather", match: (p: Product) => !p.category.toLowerCase().includes('women') && !p.name.toLowerCase().includes('womens') && !p.name.toLowerCase().includes("women's") },
  { id: 'women', label: "Women's Leather", match: (p: Product) => p.category.toLowerCase().includes('women') || p.name.toLowerCase().includes('womens') || p.name.toLowerCase().includes("women's") },
  { id: 'biker', label: 'Biker & Moto', match: (p: Product) => /biker|moto/i.test(`${p.name} ${p.category}`) },
  { id: 'cafe-racer', label: 'Cafe Racer', match: (p: Product) => /cafe racer/i.test(`${p.name} ${p.category}`) },
  { id: 'blazer', label: 'Leather Blazers', match: (p: Product) => /blazer/i.test(`${p.name} ${p.category}`) },
  { id: 'bomber', label: 'Bomber Jackets', match: (p: Product) => /bomber/i.test(`${p.name} ${p.category}`) },
  { id: 'shearling', label: 'Trucker & Shearling', match: (p: Product) => /shearling|trucker|hooded/i.test(`${p.name} ${p.category}`) },
];

const COLOR_FILTERS = [
  { id: 'black', label: 'Black', swatchClass: 'bg-light-on-surface', regex: /\b(black|charcoal)\b/i },
  { id: 'brown', label: 'Cognac, Tan & Brown', swatchClass: 'bg-kraft-tan border border-light-outline-variant', regex: /\b(brown|cognac|tan|espresso|mahogany|rust|terracotta)\b/i },
  { id: 'burgundy', label: 'Burgundy & Red', swatchClass: 'bg-crimson-red', regex: /\b(burgundy|red|oxblood)\b/i },
  { id: 'navy', label: 'Navy & Blue', swatchClass: 'bg-brand-navy', regex: /\b(navy|blue|teal)\b/i },
  { id: 'green', label: 'Forest Green', swatchClass: 'bg-forest-green', regex: /\bgreen\b/i },
];

function mapCategoryParamToFilterIds(param: string): string[] {
  const lower = param.toLowerCase().trim();
  if (!lower) return [];
  if (lower.includes('women')) return ['women'];
  if (lower.includes('men')) return ['men'];
  if (lower.includes('biker') || lower.includes('moto')) return ['biker'];
  if (lower.includes('cafe') || lower.includes('racer')) return ['cafe-racer'];
  if (lower.includes('blazer')) return ['blazer'];
  if (lower.includes('bomber')) return ['bomber'];
  if (lower.includes('shearling') || lower.includes('trucker') || lower.includes('coat')) return ['shearling'];
  return [];
}

const ShopPage: React.FC<ShopPageProps> = ({
  products,
  initialCategory = '',
  loadFailed = false,
  onRetry,
  onProductClick,
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  isProductInCart,
}) => {
  const [selectedStyles, setSelectedStyles] = useState<string[]>(() =>
    mapCategoryParamToFilterIds(initialCategory)
  );
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    setSelectedStyles(mapCategoryParamToFilterIds(initialCategory));
    setCurrentPage(1);
  }, [initialCategory]);

  const toggleStyle = (id: string) => {
    setSelectedStyles((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCurrentPage(1);
  };

  const toggleColor = (id: string) => {
    setSelectedColors((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSelectedStyles([]);
    setSelectedColors([]);
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('featured');
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // If URL had an unmapped non-empty category string (e.g. legacy query), match substring
    if (
      initialCategory.trim() &&
      selectedStyles.length === 0 &&
      mapCategoryParamToFilterIds(initialCategory).length === 0 &&
      initialCategory.toLowerCase() !== 'all'
    ) {
      const q = initialCategory.toLowerCase();
      result = result.filter(
        (p) =>
          p.category.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q)
      );
    }

    if (selectedStyles.length > 0) {
      result = result.filter((product) =>
        selectedStyles.some((id) => {
          const def = STYLE_FILTERS.find((f) => f.id === id);
          return def ? def.match(product) : true;
        })
      );
    }

    if (selectedColors.length > 0) {
      result = result.filter((product) => {
        const text = `${product.name} ${product.description || ''}`;
        return selectedColors.some((id) => {
          const def = COLOR_FILTERS.find((c) => c.id === id);
          return def ? def.regex.test(text) : true;
        });
      });
    }

    const minVal = minPrice !== '' ? Number(minPrice) : null;
    const maxVal = maxPrice !== '' ? Number(maxPrice) : null;
    if (minVal !== null && !Number.isNaN(minVal)) {
      result = result.filter((p) => p.price >= minVal);
    }
    if (maxVal !== null && !Number.isNaN(maxVal)) {
      result = result.filter((p) => p.price <= maxVal);
    }

    if (inStockOnly) {
      result = result.filter((p) => (p.stock ?? 0) > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      default:
        break;
    }

    return result;
  }, [products, initialCategory, selectedStyles, selectedColors, minPrice, maxPrice, inStockOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const activeFilterCount =
    selectedStyles.length +
    selectedColors.length +
    (minPrice || maxPrice ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderFilterControls = () => (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant">
        <h2 className="font-title text-title-md text-brand-navy">Filters</h2>
        <button
          type="button"
          onClick={clearAllFilters}
          className="font-label text-label-md text-crimson-red hover:underline"
        >
          Reset All
        </button>
      </div>

      {/* Category / Style Filter */}
      <div className="flex flex-col gap-gutter-sm">
        <h3 className="font-label text-label-md text-brand-navy uppercase">Category</h3>
        {STYLE_FILTERS.map((filter) => (
          <label key={filter.id} className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={selectedStyles.includes(filter.id)}
              onChange={() => toggleStyle(filter.id)}
              className="rounded-xs border-light-outline text-brand-navy focus:ring-brand-navy"
            />
            <span className="font-body text-body-sm text-light-on-surface">
              {filter.label}
            </span>
          </label>
        ))}
      </div>

      {/* Color Filter */}
      <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
        <h3 className="font-label text-label-md text-brand-navy uppercase">Color</h3>
        {COLOR_FILTERS.map((color) => (
          <label key={color.id} className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={selectedColors.includes(color.id)}
              onChange={() => toggleColor(color.id)}
              className="rounded-xs border-light-outline text-brand-navy focus:ring-brand-navy"
            />
            <span className={`w-4 h-4 rounded-full inline-block shrink-0 ${color.swatchClass}`} />
            <span className="font-body text-body-sm text-light-on-surface">
              {color.label}
            </span>
          </label>
        ))}
      </div>

      {/* Price Range */}
      <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
        <h3 className="font-label text-label-md text-brand-navy uppercase">Price Range</h3>
        <div className="flex items-center gap-gutter-sm">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-body-sm">
              $
            </span>
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Min"
              aria-label="Minimum price"
              className="w-full bg-light-surface border border-light-outline-variant rounded-xs pl-6 pr-2 py-gutter-xs font-body text-body-sm text-light-on-surface focus:border-brand-navy focus:outline-none"
            />
          </div>
          <span className="text-light-on-surface-variant">-</span>
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-body-sm">
              $
            </span>
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Max"
              aria-label="Maximum price"
              className="w-full bg-light-surface border border-light-outline-variant rounded-xs pl-6 pr-2 py-gutter-xs font-body text-body-sm text-light-on-surface focus:border-brand-navy focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Prime / In Stock Toggle */}
      <div className="pt-gutter-md border-t border-light-outline-variant">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-title text-title-sm text-forest-green">
            Ready to Ship (In Stock)
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setCurrentPage(1);
            }}
            className="rounded-xs border-light-outline text-forest-green focus:ring-forest-green"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col">
      {/* COLLECTION HEADER */}
      <section className="w-full bg-light-surface-container-low border-b border-light-outline-variant py-gutter-2xl">
        <div className="max-w-screen-xl mx-auto px-gutter-xl flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
              LEATHER LAND ARCHIVE
            </span>
            <h1 className="font-headline text-headline-lg text-brand-navy">
              All Leather Outerwear
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
              Full-grain lambskin jackets, shearling aviators, and tailored coats — complimentary express shipping and 30-day easy exchanges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-gutter-xs bg-brand-navy text-on-brand-navy px-gutter-md py-gutter-sm rounded-xs font-label text-label-md uppercase"
            >
              <FiFilter className="w-4 h-4" aria-hidden="true" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 bg-crimson-red text-on-crimson-red px-1.5 py-0.5 rounded-full text-label-sm tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'jacket' : 'jackets'}
            </span>

            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </section>

      {/* SHOP GRID WITH STICKY SIDE FILTERS */}
      <section className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-start">
        {/* Desktop Sticky Filter Sidebar */}
        <aside
          aria-label="Product Filters"
          className="hidden lg:flex lg:col-span-3 flex-col lg:sticky lg:top-24 bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl"
        >
          {renderFilterControls()}
        </aside>

        {/* Right Product Grid */}
        <div className="lg:col-span-9 flex flex-col gap-gutter-2xl">
          {loadFailed || products.length === 0 ? (
            <ProductUnavailableNotice
              title="No Products Found"
              message="We are currently unable to load our collection. Our technical team is working on it — please check back shortly."
              onRetry={onRetry}
            />
          ) : currentProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-xl items-stretch">
              {currentProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => onProductClick(product)}
                  onAddToCart={() => onAddToCart(product)}
                  onToggleWishlist={() => onToggleWishlist(product.id)}
                  isWishlisted={wishlistIds.includes(product.id)}
                  isInCart={isProductInCart(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-section-lg bg-light-surface-container-low rounded-md border border-light-outline-variant px-gutter-xl">
              <FiSearch className="w-10 h-10 text-light-on-surface-variant mx-auto mb-gutter-md" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-brand-navy mb-2">
                No jackets found
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-lg max-w-sm mx-auto">
                We couldn&apos;t find any jackets matching your active filters. Try broadening your selection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-crimson-red text-on-crimson-red px-gutter-xl py-gutter-sm rounded-xs font-headline text-label-md uppercase tracking-wider hover:bg-brand-navy transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md pt-gutter-lg border-t border-light-outline-variant">
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Page {safePage} of {totalPages}
              </p>

              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage === 1}
                  className="px-gutter-md py-gutter-sm rounded-xs border border-light-outline-variant font-label text-label-md text-brand-navy hover:border-brand-navy disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    aria-current={safePage === page ? 'page' : undefined}
                    className={`w-9 h-9 rounded-xs font-label text-label-md tabular-nums transition-colors ${
                      safePage === page
                        ? 'bg-brand-navy text-on-brand-navy'
                        : 'border border-light-outline-variant text-light-on-surface hover:border-brand-navy'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage === totalPages}
                  className="px-gutter-md py-gutter-sm rounded-xs border border-light-outline-variant font-label text-label-md text-brand-navy hover:border-brand-navy disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-brand-navy/60"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Product Filters"
            className="absolute inset-y-0 right-0 w-full max-w-xs bg-light-surface shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-gutter-xl py-gutter-lg border-b border-light-outline-variant">
              <span className="font-headline text-title-lg text-brand-navy">Filters</span>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-1 text-light-on-surface-variant hover:text-brand-navy"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-gutter-xl">
              {renderFilterControls()}
            </div>
            <div className="p-gutter-lg border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full bg-brand-navy text-on-brand-navy py-gutter-md rounded-xs font-headline text-label-md uppercase tracking-wider"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default ShopPage;
