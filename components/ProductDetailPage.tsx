'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  FiHeart,
  FiShoppingBag,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiCheck,
  FiCheckCircle,
  FiTruck,
  FiShield,
  FiRefreshCw,
  FiShare2,
  FiX,
  FiLink,
  FiZoomIn,
  FiMinus,
} from 'react-icons/fi';
import { Product, ProductGalleryImage } from '@/types';
import { buildProductGalleryImages, getImageViewLabel } from '@/utils/productImages';
import ProductCard from './ProductCard';
import ProductReviews from './ProductReviews';
import Badge from './ui/Badge';
import StarRating from './ui/StarRating';

export type ProductImage = ProductGalleryImage;

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  productImages: ProductImage[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number, color: string) => void;
  onAddRelatedToCart?: (product: Product) => void;
  onToggleWishlist: (id: string) => void;
  onProductClick: (product: Product) => void;
  wishlist: string[];
  isProductInCart: (id: string) => boolean;
  isWishlisted: boolean;
  isInCart: boolean;
}

const COLOR_OPTIONS = [
  { name: 'Black', className: 'bg-light-on-surface' },
  { name: 'Espresso', className: 'bg-[#3E2723]' },
  { name: 'Cognac', className: 'bg-kraft-tan border border-light-outline-variant' },
  { name: 'Burgundy', className: 'bg-crimson-red' },
  { name: 'Forest Green', className: 'bg-forest-green' },
  { name: 'Navy Blue', className: 'bg-brand-navy' },
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

const SIZE_GUIDE_ROWS = [
  { size: 'XS', chest: '34–36"', waist: '28–30"', sleeve: '24.5"' },
  { size: 'S', chest: '36–38"', waist: '30–32"', sleeve: '25.0"' },
  { size: 'M', chest: '38–40"', waist: '32–34"', sleeve: '25.5"' },
  { size: 'L', chest: '41–43"', waist: '35–37"', sleeve: '26.0"' },
  { size: 'XL', chest: '44–46"', waist: '38–40"', sleeve: '26.5"' },
  { size: '2XL', chest: '47–49"', waist: '41–43"', sleeve: '27.0"' },
  { size: '3XL', chest: '50–52"', waist: '44–46"', sleeve: '27.5"' },
];

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  relatedProducts,
  productImages,
  onAddToCart,
  onAddRelatedToCart,
  onToggleWishlist,
  onProductClick,
  wishlist,
  isProductInCart,
  isWishlisted,
  isInCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Black');
  const [selectedSize, setSelectedSize] = useState('M');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [bagConfirmation, setBagConfirmation] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Mobile fullscreen modal state
  const scrollPositionRef = useRef(0);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const [modalScale, setModalScale] = useState(1);
  const [modalTranslate, setModalTranslate] = useState({ x: 0, y: 0 });
  const [isPinching, setIsPinching] = useState(false);
  const [initialPinchDistance, setInitialPinchDistance] = useState(0);
  const [initialScale, setInitialScale] = useState(1);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const swipeDistanceX = useRef(0);
  const isSwipingRef = useRef(false);
  const mainSwipeStartX = useRef(0);

  // Build deduplicated front-first gallery combining product.imageUrl + productImages
  const fullGallery = useMemo(
    () => buildProductGalleryImages(product.imageUrl, productImages, product.name),
    [product.imageUrl, productImages, product.name]
  );

  const gallery = useMemo(
    () => fullGallery.filter((img) => !failedUrls[img.image_url]),
    [fullGallery, failedUrls]
  );

  const safeIndex = gallery.length > 0 ? Math.min(mainImageIndex, gallery.length - 1) : 0;
  const activeImage = gallery[safeIndex] || null;
  const activeViewLabel = activeImage ? getImageViewLabel(activeImage, safeIndex) : 'Front';

  useEffect(() => {
    setMainImageIndex(0);
    setQuantity(1);
    setFailedUrls({});
    setBagConfirmation(null);
    const lowerName = product.name.toLowerCase();
    const matched = COLOR_OPTIONS.find((c) =>
      lowerName.includes(c.name.toLowerCase().split(' ')[0])
    );
    setSelectedColor(matched ? matched.name : 'Black');
    setSelectedSize('M');
    setIsZoomed(false);
    setZoomPos({ x: 50, y: 50 });
  }, [product.id, product.name]);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleImageChange = useCallback(
    (index: number) => {
      if (gallery.length === 0) return;
      const wrapped = ((index % gallery.length) + gallery.length) % gallery.length;
      setMainImageIndex(wrapped);
      setIsZoomed(false);
      setZoomPos({ x: 50, y: 50 });
    },
    [gallery.length]
  );

  const closeMobileModal = useCallback(() => {
    setIsMobileModalOpen(false);
    setModalScale(1);
    setModalTranslate({ x: 0, y: 0 });
    const scrollY = scrollPositionRef.current;
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo(0, scrollY);
  }, []);

  // Keyboard navigation (Left / Right arrows and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'Escape') {
        if (isMobileModalOpen) closeMobileModal();
        if (isShareModalOpen) setIsShareModalOpen(false);
        if (isSizeGuideOpen) setIsSizeGuideOpen(false);
        return;
      }

      if (gallery.length <= 1) return;

      if (e.key === 'ArrowRight') {
        if (isMobileModalOpen) {
          setModalImageIndex((prev) => (prev + 1) % gallery.length);
          setModalScale(1);
          setModalTranslate({ x: 0, y: 0 });
        } else {
          handleImageChange(safeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (isMobileModalOpen) {
          setModalImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
          setModalScale(1);
          setModalTranslate({ x: 0, y: 0 });
        } else {
          handleImageChange(safeIndex - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gallery.length,
    safeIndex,
    handleImageChange,
    isMobileModalOpen,
    isShareModalOpen,
    isSizeGuideOpen,
    closeMobileModal,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handleMainTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      mainSwipeStartX.current = e.touches[0].clientX;
    }
  };

  const handleMainTouchEnd = (e: React.TouchEvent) => {
    if (gallery.length <= 1 || e.changedTouches.length !== 1) return;
    const deltaX = e.changedTouches[0].clientX - mainSwipeStartX.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        handleImageChange(safeIndex + 1);
      } else {
        handleImageChange(safeIndex - 1);
      }
    }
  };

  const handleAddToCart = () => {
    const variantLabel = `${selectedColor} · Size ${selectedSize}`;
    onAddToCart(product, quantity, variantLabel);
    setBagConfirmation(`Added ${selectedColor} (Size ${selectedSize}) × ${quantity} to your bag.`);
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  const openMobileModal = (index: number) => {
    scrollPositionRef.current = window.scrollY;
    setModalImageIndex(index);
    setModalScale(1);
    setModalTranslate({ x: 0, y: 0 });
    setIsMobileModalOpen(true);
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollPositionRef.current}px`;
    document.body.style.width = '100%';
  };

  const nextModalImage = useCallback(() => {
    if (gallery.length === 0) return;
    setModalImageIndex((prev) => (prev + 1) % gallery.length);
    setModalScale(1);
    setModalTranslate({ x: 0, y: 0 });
  }, [gallery.length]);

  const prevModalImage = useCallback(() => {
    if (gallery.length === 0) return;
    setModalImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
    setModalScale(1);
    setModalTranslate({ x: 0, y: 0 });
  }, [gallery.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
      swipeDistanceX.current = 0;
      isSwipingRef.current = false;
    } else if (e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setInitialPinchDistance(distance);
      setInitialScale(modalScale);
      setIsPinching(true);
      isSwipingRef.current = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && !isPinching) {
      const deltaX = e.touches[0].clientX - touchStartX.current;
      const deltaY = e.touches[0].clientY - touchStartY.current;
      swipeDistanceX.current = deltaX;

      if (!isSwipingRef.current && (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10)) {
        isSwipingRef.current = Math.abs(deltaX) > Math.abs(deltaY);
      }

      if (modalScale > 1) {
        e.preventDefault();
        const maxPan = (modalScale - 1) * 200;
        setModalTranslate({
          x: Math.max(-maxPan, Math.min(maxPan, modalTranslate.x + deltaX * 0.5)),
          y: Math.max(-maxPan, Math.min(maxPan, modalTranslate.y + deltaY * 0.5)),
        });
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
      }
    } else if (e.touches.length === 2 && isPinching) {
      e.preventDefault();
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newScale = Math.min(Math.max(initialScale * (distance / initialPinchDistance), 1), 3);
      setModalScale(newScale);
    }
  };

  const handleTouchEnd = () => {
    if (!isPinching && modalScale === 1 && isSwipingRef.current) {
      if (swipeDistanceX.current > 50) prevModalImage();
      else if (swipeDistanceX.current < -50) nextModalImage();
    }
    setIsPinching(false);
    isSwipingRef.current = false;
    swipeDistanceX.current = 0;
  };

  const markUrlFailed = (url: string) => {
    setFailedUrls((prev) => ({ ...prev, [url]: true }));
  };

  const isOutOfStock = product.stock !== undefined && product.stock === 0;

  return (
    <div className="flex flex-col">
      {/* BREADCRUMB */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-screen-xl w-full mx-auto px-gutter-xl pt-gutter-xl pb-gutter-md"
      >
        <ol className="flex flex-wrap items-center gap-gutter-sm text-light-on-surface-variant">
          <li>
            <Link href="/" className="font-body text-body-sm hover:text-brand-navy">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-body-sm">/</li>
          <li>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category || 'Jackets')}`}
              className="font-body text-body-sm hover:text-brand-navy"
            >
              {product.category || 'Leather Outerwear'}
            </Link>
          </li>
          <li aria-hidden="true" className="text-body-sm">/</li>
          <li>
            <span className="font-body text-body-sm text-light-on-surface">
              {product.name}
            </span>
          </li>
        </ol>
      </nav>

      {/* PRODUCT DETAIL HERO SECTION */}
      <section className="max-w-screen-xl w-full mx-auto px-gutter-xl pb-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-start">
        {/* Left: Product Gallery (7 cols) — Front + Back + Details */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-gutter-md">
          {/* Vertical Thumbnails on sm+, horizontal strip on mobile */}
          {gallery.length > 0 && (
            <div className="sm:col-span-2 order-2 sm:order-1 grid grid-cols-4 sm:grid-cols-1 gap-gutter-sm">
              {gallery.map((img, idx) => {
                const viewLabel = getImageViewLabel(img, idx);
                const isSelected = safeIndex === idx;
                return (
                  <button
                    key={img.id || img.image_url}
                    type="button"
                    onClick={() => handleImageChange(idx)}
                    aria-label={`Show ${viewLabel} view`}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`relative rounded-md overflow-hidden bg-light-surface-container aspect-[3/4] transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy ${
                      isSelected
                        ? 'border-2 border-brand-navy'
                        : 'border border-light-outline-variant hover:border-brand-navy'
                    }`}
                  >
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || `${product.name} - ${viewLabel} view`}
                      fill
                      sizes="(max-width: 640px) 25vw, 120px"
                      onError={() => markUrlFailed(img.image_url)}
                      className="object-cover"
                    />
                    <span className="absolute bottom-1 left-1 right-1 bg-brand-navy/80 text-on-brand-navy font-label text-[9px] uppercase tracking-wider rounded-xs py-0.5 text-center truncate">
                      {viewLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Studio Image */}
          <div
            className={`sm:col-span-10 order-1 sm:order-2 relative bg-light-surface-container rounded-lg overflow-hidden aspect-[3/4] group ${
              isMobile ? 'cursor-pointer' : 'cursor-zoom-in'
            }`}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => !isMobile && setIsZoomed(true)}
            onMouseLeave={() => !isMobile && setIsZoomed(false)}
            onTouchStart={handleMainTouchStart}
            onTouchEnd={handleMainTouchEnd}
            onClick={() => isMobile && activeImage && openMobileModal(safeIndex)}
          >
            <Badge variant="navy" className="absolute top-3 left-3 z-10">
              {product.rating >= 4.8 || product.reviewCount >= 50 ? 'SIGNATURE' : 'NEW ARRIVAL'}
            </Badge>

            {gallery.length > 1 && (
              <span className="absolute top-3 right-3 z-10 bg-brand-navy/85 text-on-brand-navy px-gutter-sm py-gutter-xs rounded-xs font-label text-label-sm uppercase tabular-nums">
                {safeIndex + 1} / {gallery.length} • {activeViewLabel}
              </span>
            )}

            {activeImage ? (
              <Image
                src={activeImage.image_url}
                alt={activeImage.alt_text || `${product.name} - ${activeViewLabel} view`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                quality={90}
                onError={() => markUrlFailed(activeImage.image_url)}
                className={`object-cover transition-transform duration-300 ease-out ${
                  isZoomed && !isMobile ? 'scale-[1.45]' : 'scale-100'
                }`}
                style={{ transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }}
                draggable={false}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant font-label text-label-md uppercase px-6 text-center">
                Image unavailable
              </div>
            )}

            {/* Prev / Next Navigation */}
            {gallery.length > 1 && !isZoomed && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleImageChange(safeIndex - 1);
                  }}
                  className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 text-brand-navy shadow-md absolute left-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-light-surface"
                >
                  <FiChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleImageChange(safeIndex + 1);
                  }}
                  className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface/90 text-brand-navy shadow-md absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-light-surface"
                >
                  <FiChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {isMobile && activeImage && (
              <div className="absolute bottom-3 right-3 bg-brand-navy/75 text-on-brand-navy p-2.5 rounded-full pointer-events-none">
                <FiZoomIn className="w-4 h-4" />
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Purchase Panel (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <Badge variant="crimson">FREE SHIPPING</Badge>
            {isOutOfStock ? (
              <Badge variant="neutral">OUT OF STOCK</Badge>
            ) : product.stock !== undefined && product.stock <= 5 ? (
              <Badge variant="gold">ONLY {product.stock} LEFT</Badge>
            ) : (
              <Badge variant="forest">IN STOCK</Badge>
            )}
            <Badge variant="neutral">ATELIER EXPRESS</Badge>
          </div>

          {/* Title & Rating */}
          <div className="flex flex-col gap-gutter-sm">
            <h1 className="font-headline text-headline-md text-brand-navy">
              {product.name}
            </h1>
            <a href="#reviews" className="inline-flex items-center gap-gutter-sm hover:opacity-80 transition-opacity w-fit">
              <StarRating rating={product.rating} showValue size="md" />
              <span className="font-body text-body-sm text-light-on-surface-variant underline tabular-nums">
                ({product.reviewCount} Verified Reviews)
              </span>
            </a>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-gutter-md tabular-nums">
            <span className="font-headline text-headline-md text-light-on-surface">
              ${product.price.toFixed(2)}
            </span>
            <span className="font-label text-label-md text-forest-green">
              Free Express Shipping
            </span>
          </div>

          {/* Shipping Promise Box */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex items-center gap-gutter-md">
            <FiTruck className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                Ships within 24 hours
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Complimentary express shipping &amp; 30-day exchanges
              </span>
            </div>
          </div>

          {/* Color Swatches */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Color:</span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {selectedColor}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md" role="radiogroup" aria-label="Select jacket color">
              {COLOR_OPTIONS.map((color) => {
                const isSelected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    role="radio"
                    aria-label={`Color ${color.name}`}
                    aria-checked={isSelected}
                    title={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-9 h-9 rounded-full transition-transform duration-state-change hover:scale-105 ${color.className} ${
                      isSelected ? 'ring-2 ring-offset-2 ring-brand-navy' : ''
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Size:</span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {selectedSize}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="font-label text-label-md text-brand-navy hover:underline"
              >
                Size Guide
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-gutter-sm" role="radiogroup" aria-label="Select jacket size">
              {SIZE_OPTIONS.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedSize(size)}
                    className={`py-gutter-sm rounded-xs font-label text-label-md transition-colors duration-state-change ${
                      isSelected
                        ? 'border-2 border-brand-navy bg-brand-navy text-on-brand-navy'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-brand-navy'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <div className="flex items-stretch gap-gutter-sm">
              <div className="inline-flex items-center border border-light-outline-variant rounded-xs bg-light-surface shrink-0">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                >
                  -
                </button>
                <span className="w-8 text-center font-label text-label-md tabular-nums text-brand-navy">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="w-10 h-full flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red px-gutter-lg py-gutter-lg rounded-xs font-headline text-label-lg uppercase tracking-wider transition-colors duration-state-change hover:bg-brand-navy disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isInCart ? (
                  <>
                    <FiCheck className="w-4 h-4" aria-hidden="true" />
                    <span className="tabular-nums">ADD ANOTHER — ${(product.price * quantity).toFixed(2)}</span>
                  </>
                ) : (
                  <>
                    <FiShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {isOutOfStock ? 'OUT OF STOCK' : `ADD TO BAG — $${(product.price * quantity).toFixed(2)}`}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 shrink-0 inline-flex items-center justify-center border rounded-xs transition-colors ${
                  isWishlisted
                    ? 'border-crimson-red text-crimson-red bg-light-surface'
                    : 'border-light-outline-variant text-brand-navy hover:border-brand-navy'
                }`}
              >
                <FiHeart className={`w-5 h-5 ${isWishlisted ? 'fill-crimson-red' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                aria-label="Share product"
                className="w-12 shrink-0 inline-flex items-center justify-center border border-light-outline-variant text-brand-navy rounded-xs hover:border-brand-navy transition-colors"
              >
                <FiShare2 className="w-5 h-5" />
              </button>
            </div>

            {bagConfirmation && (
              <div
                role="status"
                className="bg-light-surface-container-low border border-forest-green rounded-sm px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"
              >
                <FiCheckCircle className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm text-light-on-surface">
                  {bagConfirmation}
                </span>
              </div>
            )}
          </div>

          {/* Trust Micro-Row */}
          <div className="grid grid-cols-2 gap-gutter-md py-gutter-md border-y border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <FiShield className="w-4 h-4 text-brand-navy shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                100% Real Lambskin
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <FiRefreshCw className="w-4 h-4 text-brand-navy shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                30-Day Exchanges
              </span>
            </div>
          </div>

          {/* Product Details Accordions */}
          <div className="flex flex-col divide-y divide-light-outline-variant border-b border-light-outline-variant">
            <details open className="py-gutter-md group">
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <span className="font-title text-title-sm text-brand-navy">
                  Leather &amp; Craftsmanship
                </span>
                <FiChevronDown className="w-4 h-4 text-light-on-surface-variant transition-transform group-open:rotate-180" />
              </summary>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm whitespace-pre-line">
                {product.description ||
                  'Cut from supple 100% real full-grain leather with a soft breathable lining, durable metal hardware, and reinforced stitching designed for years of wear.'}
              </p>
            </details>

            <details className="py-gutter-md group">
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <span className="font-title text-title-sm text-brand-navy">
                  Fit &amp; Sizing
                </span>
                <FiChevronDown className="w-4 h-4 text-light-on-surface-variant transition-transform group-open:rotate-180" />
              </summary>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">
                True-to-size tailored fit with room for a light sweater underneath. Size up if you prefer a relaxed layered fit.
              </p>
            </details>

            <details className="py-gutter-md group">
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <span className="font-title text-title-sm text-brand-navy">
                  Shipping &amp; Holiday Returns
                </span>
                <FiChevronDown className="w-4 h-4 text-light-on-surface-variant transition-transform group-open:rotate-180" />
              </summary>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">
                Free express shipping on all outerwear orders. Holiday purchases qualify for free size exchanges and returns through January 31.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section id="reviews" className="max-w-screen-xl w-full mx-auto px-gutter-xl pb-section-lg border-t border-light-outline-variant pt-section-md">
        <ProductReviews productId={product.id} product={product} />
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="w-full bg-light-surface-container-low py-section-lg border-t border-light-outline-variant">
          <div className="max-w-screen-xl mx-auto px-gutter-xl">
            <div className="text-center mb-gutter-2xl flex flex-col items-center gap-gutter-xs">
              <span className="font-label text-label-sm text-crimson-red uppercase">
                YOU MAY ALSO LIKE
              </span>
              <h2 className="font-headline text-headline-lg text-brand-navy">
                More Signature Pieces
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-xl items-stretch">
              {relatedProducts.map((p) => (
                <div key={p.id} className="bg-light-surface p-gutter-md rounded-md border border-light-outline-variant flex flex-col h-full">
                  <ProductCard
                    product={p}
                    isWishlisted={wishlist.includes(p.id)}
                    isInCart={isProductInCart(p.id)}
                    onAddToCart={() => {
                      if (onAddRelatedToCart) onAddRelatedToCart(p);
                      else onAddToCart(p, 1, 'Black · Size M');
                    }}
                    onToggleWishlist={() => onToggleWishlist(p.id)}
                    onClick={() => onProductClick(p)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Share Modal */}
      {isShareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-brand-navy/60 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Share product"
        >
          <div className="bg-light-surface rounded-lg border border-light-outline-variant w-full max-w-md shadow-2xl p-gutter-2xl relative animate-scale-in">
            <button
              type="button"
              onClick={() => setIsShareModalOpen(false)}
              aria-label="Close share modal"
              className="absolute top-4 right-4 p-2 text-light-on-surface-variant hover:text-brand-navy"
            >
              <FiX className="w-5 h-5" />
            </button>
            <h3 className="font-headline text-headline-sm text-brand-navy mb-2">
              Share Product
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-lg">
              Copy the link below to share {product.name}.
            </p>
            <div className="bg-light-surface-container-low p-gutter-md rounded-xs border border-light-outline-variant flex items-center justify-between gap-gutter-sm mb-gutter-md">
              <span className="font-body text-body-sm text-light-on-surface truncate">
                {typeof window !== 'undefined' ? window.location.href : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className={`w-full py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider inline-flex items-center justify-center gap-gutter-sm transition-colors ${
                copyFeedback
                  ? 'bg-forest-green text-on-forest-green'
                  : 'bg-brand-navy text-on-brand-navy hover:bg-crimson-red'
              }`}
            >
              {copyFeedback ? (
                <>
                  <FiCheck className="w-4 h-4" /> Link Copied!
                </>
              ) : (
                <>
                  <FiLink className="w-4 h-4" /> Copy Link
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-brand-navy/60 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div className="bg-light-surface rounded-lg border border-light-outline-variant w-full max-w-lg shadow-2xl p-gutter-2xl relative animate-scale-in">
            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(false)}
              aria-label="Close size guide"
              className="absolute top-4 right-4 p-2 text-light-on-surface-variant hover:text-brand-navy"
            >
              <FiX className="w-5 h-5" />
            </button>
            <h3 className="font-headline text-headline-sm text-brand-navy mb-1">
              Outerwear Size Guide
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-lg">
              Measurements in inches. Size up if layering over heavy knitwear.
            </p>
            <div className="overflow-x-auto border border-light-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase text-brand-navy">Size</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase text-brand-navy">Chest</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase text-brand-navy">Waist</th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase text-brand-navy">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {SIZE_GUIDE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="px-gutter-md py-gutter-sm font-label text-label-md text-brand-navy">{row.size}</td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm tabular-nums text-light-on-surface">{row.chest}</td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm tabular-nums text-light-on-surface">{row.waist}</td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm tabular-nums text-light-on-surface">{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fullscreen Image Lightbox */}
      {isMobileModalOpen && gallery[modalImageIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-black flex items-center justify-center md:hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={closeMobileModal}
            aria-label="Close fullscreen image"
            className="absolute top-6 right-6 z-10 bg-black/60 text-white p-3 rounded-full"
          >
            <FiX className="w-6 h-6" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevModalImage}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 text-white p-3 rounded-full"
              >
                <FiChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={nextModalImage}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/60 text-white p-3 rounded-full"
              >
                <FiChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="w-full h-full flex items-center justify-center overflow-hidden">
            <img
              src={gallery[modalImageIndex].image_url}
              alt={gallery[modalImageIndex].alt_text || product.name}
              className="w-full h-full object-contain"
              style={{
                transform: `scale(${modalScale}) translate(${modalTranslate.x / modalScale}px, ${modalTranslate.y / modalScale}px)`,
                touchAction: 'none',
              }}
              draggable={false}
            />
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full font-label text-label-sm uppercase tabular-nums">
            {modalImageIndex + 1} / {gallery.length} • {getImageViewLabel(gallery[modalImageIndex], modalImageIndex)}
          </div>

          {modalScale > 1 && (
            <button
              type="button"
              onClick={() => {
                setModalScale(1);
                setModalTranslate({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom"
              className="absolute bottom-6 right-6 bg-black/60 text-white p-3 rounded-full"
            >
              <FiMinus className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
