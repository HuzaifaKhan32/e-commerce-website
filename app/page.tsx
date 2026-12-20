'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FiCheckCircle,
  FiShield,
  FiTruck,
  FiCalendar,
  FiStar,
  FiRotateCcw,
} from 'react-icons/fi';
import ProductCard from '@/components/ProductCard';
import ProductSkeleton from '@/components/ProductSkeleton';
import ProductUnavailableNotice from '@/components/ui/ProductUnavailableNotice';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types';

const CATEGORY_CARDS = [
  {
    label: "MEN'S LEATHER",
    href: '/shop?category=Men',
    src: '/completed_folder/05_black-quilted-shoulder-biker/05_black-quilted-shoulder-biker_front.webp',
    alt: "Men's Leather Jackets",
  },
  {
    label: "WOMEN'S LEATHER",
    href: '/shop?category=Women',
    src: '/completed_folder/39_womens-burgundy-biker/39_womens-burgundy-biker_front.webp',
    alt: "Women's Leather Jackets",
  },
  {
    label: 'SHEARLING JACKETS',
    href: '/shop?category=Shearling',
    src: '/completed_folder/23_black-shearling-leather-trucker/23_black-shearling-leather-trucker_front.webp',
    alt: 'Shearling Jackets',
  },
  {
    label: 'BOMBER JACKETS',
    href: '/shop?category=Bomber',
    src: '/completed_folder/13_cognac-leather-bomber/13_cognac-leather-bomber_front.webp',
    alt: 'Bomber Jackets',
  },
  {
    label: 'BLAZERS',
    href: '/shop?category=Blazer',
    src: '/completed_folder/02_dark-brown-leather-blazer/02_dark-brown-leather-blazer_front.webp',
    alt: 'Leather Blazers',
  },
  {
    label: 'WINTER COATS',
    href: '/shop?category=Trucker',
    src: '/completed_folder/33_burgundy-leather-trucker/33_burgundy-leather-trucker_front.webp',
    alt: 'Winter Leather Coats',
  },
];

const GIFT_AMOUNTS = [50, 100, 150, 200];

const TESTIMONIALS = [
  {
    quote:
      '"The full-grain leather feels supple right out of the garment bag. Ordered the burgundy biker from Leather Land and it arrived in two days."',
    author: 'Rachel M.',
  },
  {
    quote:
      '"Tailored drape without the designer markup. The stitching, solid hardware, and lining easily rival jackets three times the price."',
    author: 'Daniel K.',
  },
  {
    quote:
      '"Swapped from Medium to Large effortlessly—the complimentary exchange was quick and the craftsmanship is genuinely built to last."',
    author: 'Sophia L.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const {
    toggleCart,
    toggleWishlist,
    wishlist,
    isProductInCart,
    recentlyViewed,
    clearRecentlyViewed,
    getRecentlyViewedProducts,
    addToRecentlyViewed,
  } = useStore();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [selectedGiftAmount, setSelectedGiftAmount] = useState<number>(100);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    try {
      const response = await fetch('/api/products?limit=100');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();

      const mapped: Product[] = (Array.isArray(data) ? data : []).map((p: any) => ({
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
        material: '100% Full-Grain Leather',
      }));

      setAllProducts(mapped);
    } catch (err) {
      console.error('Product catalog temporarily unavailable:', err);
      setAllProducts([]);
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const navigateToProduct = (product: Product) => {
    addToRecentlyViewed(product.id);
    router.push(`/product/${product.id}`);
  };

  const primeProducts = allProducts.slice(0, 6);
  const signatureProducts =
    allProducts.length > 6 ? allProducts.slice(6, 18) : allProducts.slice(0, 12);

  return (
    <div className="flex flex-col">
      {/* 3. HERO BANNER (Warm Suede Stone + Editorial Serif) */}
      <section className="w-full bg-kraft-tan text-on-kraft-tan border-b border-light-outline-variant">
        <div className="max-w-screen-xl mx-auto px-gutter-xl py-section-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-5 flex flex-col items-start gap-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-[0.2em] text-forest-green">
              SIGNATURE WINTER EDIT
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-brand-navy tracking-tight">
              TIMELESS LEATHER
            </h1>
            <p className="font-headline text-headline-sm text-crimson-red">
              Up to $25 Off Your First Order
            </p>
            <p className="font-title text-title-md text-on-kraft-tan/85">
              Complimentary Express Shipping
            </p>
            <ul className="flex flex-col gap-gutter-xs my-gutter-xs">
              <li className="flex items-center gap-gutter-sm">
                <FiCheckCircle className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md text-on-kraft-tan">
                  Full-Grain Lambskin &amp; Cowhide
                </span>
              </li>
              <li className="flex items-center gap-gutter-sm">
                <FiCheckCircle className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md text-on-kraft-tan">
                  30-Day Easy Exchanges &amp; Returns
                </span>
              </li>
            </ul>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-lg rounded-xs font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
            >
              EXPLORE THE COLLECTION
            </Link>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-7">
            <div className="relative rounded-lg overflow-hidden h-72 sm:h-80 lg:h-96 bg-light-surface-container border border-brand-navy/10 shadow-luxury">
              <Image
                src="/her-section.png"
                alt="Leather Land handcrafted full-grain leather outerwear"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Divider Strip */}
      <div className="w-full bg-brand-navy text-amber-gold py-gutter-sm px-gutter-lg text-center">
        <p className="font-label text-label-sm uppercase tracking-[0.18em]">
          HANDCRAFTED FULL-GRAIN LEATHER &nbsp;•&nbsp; COMPLIMENTARY EXPRESS DELIVERY &nbsp;•&nbsp; LIFETIME HARDWARE WARRANTY
        </p>
      </div>

      {/* 4-Column Trust & Value Bar */}
      <section aria-label="Storefront Guarantees" className="w-full bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-screen-xl mx-auto px-gutter-xl py-gutter-xl grid grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          <div className="flex items-center gap-gutter-md">
            <FiShield className="w-6 h-6 text-crimson-red shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                100% Full-Grain Leather
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Hand-selected artisan hides
              </span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md">
            <FiTruck className="w-6 h-6 text-crimson-red shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                Complimentary Shipping
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Fast insured nationwide delivery
              </span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md">
            <FiCalendar className="w-6 h-6 text-crimson-red shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                30-Day Easy Exchanges
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Hassle-free tailored fit guarantee
              </span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md">
            <FiStar className="w-6 h-6 text-amber-gold fill-amber-gold shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                4.8/5 Verified Rating
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Trusted by outerwear enthusiasts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VISUAL CATEGORY CAROUSEL (6-CARD ROW) */}
      <section id="categories" className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-md">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-lg">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="group relative rounded-lg overflow-hidden aspect-[3/4] bg-light-surface-container border border-light-outline-variant/80 block"
            >
              <Image
                src={cat.src}
                alt={cat.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                className="object-cover transition-transform duration-card-hover ease-card-hover group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-navy/85 via-brand-navy/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-gutter-md flex justify-center">
                <span className="bg-brand-navy/90 text-amber-gold border border-amber-gold/40 px-gutter-md py-gutter-xs rounded-xs font-label text-label-sm uppercase text-center whitespace-nowrap backdrop-blur-sm group-hover:bg-crimson-red group-hover:text-on-crimson-red group-hover:border-crimson-red transition-colors">
                  {cat.label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. ASYMMETRIC FEATURED COLLECTION ("ATELIER EXPRESS") */}
      <section id="prime-delivery" className="max-w-screen-xl w-full mx-auto px-gutter-xl pb-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left Feature Card (5 cols) */}
          <article className="lg:col-span-5 relative rounded-lg overflow-hidden min-h-96 flex flex-col justify-end bg-brand-navy border border-brand-navy/10">
            <Image
              src="/completed_folder/39_womens-burgundy-biker/39_womens-burgundy-biker_front.webp"
              alt="Burgundy leather biker jacket ready for 24-hour dispatch"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/30 to-transparent" />
            <div className="relative z-10 p-gutter-2xl flex flex-col items-start gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-[0.2em] text-amber-gold">
                READY TO SHIP
              </span>
              <h2 className="font-headline text-headline-md text-on-brand-navy">
                Atelier Express
              </h2>
              <p className="font-body text-body-md text-on-brand-navy opacity-90">
                Dispatches within 24 hours
              </p>
              <Link
                href="/shop"
                className="mt-gutter-xs inline-flex items-center justify-center bg-crimson-red text-on-crimson-red px-gutter-xl py-gutter-sm rounded-xs font-label text-label-md uppercase tracking-wider hover:bg-amber-gold hover:text-on-amber-gold transition-colors duration-state-change"
              >
                Shop Now
              </Link>
            </div>
          </article>

          {/* Right 3x2 Product Grid (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-gutter-lg items-stretch">
            {isLoading ? (
              [...Array(6)].map((_, idx) => <ProductSkeleton key={idx} />)
            ) : !loadFailed && primeProducts.length > 0 ? (
              primeProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => navigateToProduct(product)}
                  onAddToCart={() => toggleCart(product)}
                  onToggleWishlist={() => toggleWishlist(product.id)}
                  isWishlisted={wishlist.includes(product.id)}
                  isInCart={isProductInCart(product.id)}
                />
              ))
            ) : (
              <div className="col-span-full flex items-center">
                <ProductUnavailableNotice
                  compact
                  title="No Products Found"
                  message="We are currently unable to load our collection. Our technical team is working on it — please check back shortly."
                  onRetry={fetchProducts}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. FULL-WIDTH GIFT CARD PROMOTIONAL BANNER */}
      <section id="gift-cards" className="w-full bg-light-surface-container-low py-section-lg border-y border-light-outline-variant">
        <div className="max-w-screen-xl mx-auto px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-center">
          {/* Left Visual */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-lg overflow-hidden relative h-80 bg-light-surface-container border border-light-outline-variant">
              <Image
                src="/completed_folder/20_cognac-leather-blazer/20_cognac-leather-blazer_front.webp"
                alt="Leather Land gift cards for full-grain leather outerwear"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-brand-navy/95 px-gutter-xl py-gutter-md border-t border-amber-gold/40">
                <p className="font-headline text-title-lg text-on-brand-navy">
                  Gift Cards — The Gift of Craftsmanship
                </p>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-md">
            <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
              THOUGHTFUL GIFTING
            </span>
            <h2 className="font-headline text-headline-md text-brand-navy">
              Not Sure of Their Size?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Send a digital Leather Land Gift Card straight to their inbox. No expiration dates, flexible amounts, and redeemable across every full-grain jacket, blazer, and coat.
            </p>

            {/* Denomination Selector Pills */}
            <div className="flex flex-wrap items-center gap-gutter-sm my-gutter-xs" role="group" aria-label="Select gift card amount">
              {GIFT_AMOUNTS.map((amount) => {
                const isSelected = selectedGiftAmount === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setSelectedGiftAmount(amount)}
                    className={`px-gutter-lg py-gutter-sm rounded-xs font-label text-label-md tabular-nums transition-colors duration-state-change ${
                      isSelected
                        ? 'border-2 border-brand-navy bg-brand-navy text-amber-gold'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-brand-navy'
                    }`}
                  >
                    ${amount}
                  </button>
                );
              })}
            </div>

            <Link
              href={`/contact?topic=${encodeURIComponent(`Gift Card Inquiry ($${selectedGiftAmount})`)}`}
              className="inline-flex items-center justify-center bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change hover:bg-brand-navy"
            >
              SHOP GIFT CARDS — ${selectedGiftAmount}
            </Link>
          </div>
        </div>
      </section>

      {/* 7. MAIN PRODUCT CATALOG GRID ("OUR SIGNATURE COLLECTION") */}
      <section id="signature-collection" className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-lg">
        <div className="text-center mb-gutter-2xl flex flex-col items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
            CURATED FAVORITES
          </span>
          <h2 className="font-headline text-headline-lg text-brand-navy">
            Our Signature Collection
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-xl items-stretch">
            {[...Array(8)].map((_, idx) => (
              <ProductSkeleton key={idx} />
            ))}
          </div>
        ) : !loadFailed && signatureProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-xl items-stretch">
            {signatureProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => navigateToProduct(product)}
                onAddToCart={() => toggleCart(product)}
                onToggleWishlist={() => toggleWishlist(product.id)}
                isWishlisted={wishlist.includes(product.id)}
                isInCart={isProductInCart(product.id)}
              />
            ))}
          </div>
        ) : (
          <ProductUnavailableNotice
            title="No Products Found"
            message="We are currently unable to load our signature collection. Our technical team is working on it — please check back shortly."
            onRetry={fetchProducts}
          />
        )}

        <div className="mt-gutter-2xl flex justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center bg-brand-navy text-on-brand-navy px-gutter-2xl py-gutter-md rounded-xs font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change hover:bg-crimson-red"
          >
            VIEW ALL OUTERWEAR
          </Link>
        </div>
      </section>

      {/* Recently Viewed Section */}
      {recentlyViewed.length > 0 && getRecentlyViewedProducts().length > 0 && (
        <section className="w-full bg-light-surface-container-low border-t border-light-outline-variant py-section-lg">
          <div className="max-w-screen-xl mx-auto px-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-2xl">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
                  YOUR HISTORY
                </span>
                <h2 className="font-headline text-headline-md text-brand-navy">
                  Recently Viewed
                </h2>
              </div>
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant hover:text-crimson-red transition-colors self-start sm:self-auto"
              >
                <FiRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear History
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-xl items-stretch">
              {getRecentlyViewedProducts().map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => navigateToProduct(product)}
                  onAddToCart={() => toggleCart(product)}
                  onToggleWishlist={() => toggleWishlist(product.id)}
                  isWishlisted={wishlist.includes(product.id)}
                  isInCart={isProductInCart(product.id)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. CUSTOMER REVIEWS / SOCIAL PROOF SECTION */}
      <section id="reviews" className="w-full bg-light-surface border-t border-light-outline-variant py-section-lg">
        <div className="max-w-screen-xl mx-auto px-gutter-xl">
          <div className="text-center mb-gutter-2xl flex flex-col items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-crimson-red uppercase tracking-[0.18em]">
              TRUSTED BY THOUSANDS
            </span>
            <h2 className="font-headline text-headline-lg text-brand-navy">
              As Seen &amp; Loved
            </h2>
          </div>

          {/* Press Mentions Row */}
          <div className="flex flex-wrap items-center justify-center gap-gutter-2xl py-gutter-lg mb-gutter-2xl border-y border-light-outline-variant">
            {['GQ', 'ESQUIRE', 'GEAR PATROL', 'FORBES', "MEN'S HEALTH"].map((pub) => (
              <span
                key={pub}
                className="font-headline text-title-lg text-light-on-surface-variant tracking-[0.16em] uppercase"
              >
                {pub}
              </span>
            ))}
          </div>

          {/* Verified Customer Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl items-stretch">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.author}
                className="bg-light-surface-container-low rounded-md border border-light-outline-variant/80 p-gutter-xl flex flex-col gap-gutter-sm h-full"
              >
                <div className="inline-flex items-center gap-0.5 text-amber-gold" aria-hidden="true">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="w-3.5 h-3.5 fill-amber-gold text-amber-gold" />
                  ))}
                </div>
                <p className="font-body text-body-md text-light-on-surface">
                  {t.quote}
                </p>
                <div className="mt-auto pt-gutter-sm flex items-center justify-between">
                  <span className="font-title text-title-sm text-brand-navy">
                    {t.author}
                  </span>
                  <span className="font-label text-label-sm text-forest-green uppercase">
                    Verified Buyer
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
