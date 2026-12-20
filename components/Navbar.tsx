'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FiHeart,
  FiShoppingBag,
  FiUser,
  FiSearch,
  FiLogOut,
  FiX,
  FiMenu,
  FiGrid,
  FiShield,
} from 'react-icons/fi';
import { useStore } from '@/context/StoreContext';

interface LiveSearchResult {
  id: string;
  name: string;
  price: number;
  image_url: string;
}

const Navbar: React.FC = () => {
  const router = useRouter();
  const {
    session,
    logout,
    cart,
    wishlist,
    setSearchQuery: setGlobalSearchQuery,
    openCartDrawer,
  } = useStore();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [liveResults, setLiveResults] = useState<LiveSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  const totalCartItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
      if (
        profileContainerRef.current &&
        !profileContainerRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const fetchLiveResults = async () => {
      if (localSearchQuery.trim().length > 1) {
        setIsSearching(true);
        try {
          const res = await fetch(
            `/api/search?q=${encodeURIComponent(localSearchQuery.trim())}&limit=5`
          );
          if (res.ok) {
            const data = await res.json();
            setLiveResults(data);
          }
        } catch (err) {
          console.error('Live search error:', err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setLiveResults([]);
      }
    };

    const timeoutId = setTimeout(fetchLiveResults, 250);
    return () => clearTimeout(timeoutId);
  }, [localSearchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = localSearchQuery.trim();
    setGlobalSearchQuery(q);
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    }
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { name: 'Men', href: '/shop?category=Men' },
    { name: 'Women', href: '/shop?category=Women' },
    { name: 'Biker', href: '/shop?category=Biker' },
    { name: 'Shop All', href: '/shop' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <>
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="w-full bg-brand-navy text-amber-gold py-gutter-sm px-gutter-lg text-center border-b border-footer-navy">
        <p className="font-label text-label-sm uppercase tracking-[0.16em]">
          Complimentary Express Shipping &nbsp;|&nbsp; 30-Day Tailored Exchanges &amp; Returns
        </p>
      </div>

      {/* 2. STICKY MAIN HEADER BAR */}
      <header className="sticky top-0 z-40 w-full bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-screen-xl mx-auto px-gutter-xl py-gutter-lg flex items-center justify-between gap-gutter-lg">
          {/* Left: Brand Wordmark */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group" aria-label="Leather Land Home">
            <span className="w-1.5 h-6 bg-amber-gold rounded-full shrink-0" aria-hidden="true" />
            <span className="font-headline text-headline-sm text-brand-navy tracking-[0.12em] uppercase leading-none">
              Leather Land
            </span>
          </Link>

          {/* Center: Horizontal Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-2xl">
            {navLinks.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="font-label text-label-md text-light-on-surface-variant hover:text-brand-navy transition-colors duration-state-change whitespace-nowrap"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right: Action Icons */}
          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0 relative">
            {/* Desktop Search */}
            <div ref={searchContainerRef} className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-label="Search store"
                aria-expanded={isSearchOpen}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy"
              >
                <FiSearch className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>

              {isSearchOpen && (
                <div className="absolute right-0 top-12 w-80 sm:w-96 bg-light-surface border border-light-outline-variant rounded-md shadow-luxury overflow-hidden z-50 animate-fade-in">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm border-b border-light-outline-variant"
                    role="search"
                  >
                    <FiSearch className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={localSearchQuery}
                      onChange={(e) => setLocalSearchQuery(e.target.value)}
                      placeholder="Search leather jackets..."
                      className="flex-1 bg-transparent border-0 text-body-md font-body text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0 py-1"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setLocalSearchQuery('');
                        setIsSearchOpen(false);
                      }}
                      aria-label="Close search"
                      className="p-1 text-light-on-surface-variant hover:text-brand-navy"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </form>

                  {(isSearching || liveResults.length > 0) && (
                    <div className="max-h-80 overflow-y-auto custom-scrollbar">
                      {isSearching ? (
                        <div className="p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
                          Searching jackets...
                        </div>
                      ) : (
                        <>
                          {liveResults.map((product) => (
                            <Link
                              key={product.id}
                              href={`/product/${product.id}`}
                              onClick={() => {
                                setIsSearchOpen(false);
                                setLocalSearchQuery('');
                              }}
                              className="flex items-center gap-gutter-md px-gutter-md py-gutter-sm hover:bg-light-surface-container-low transition-colors border-b border-light-outline-variant last:border-b-0"
                            >
                              <div className="relative w-12 h-14 rounded-sm overflow-hidden bg-light-surface-container shrink-0">
                                {product.image_url && (
                                  <Image
                                    src={product.image_url}
                                    alt={product.name}
                                    fill
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-title text-title-sm text-light-on-surface truncate">
                                  {product.name}
                                </p>
                                <p className="font-body text-body-sm text-brand-navy tabular-nums font-semibold">
                                  ${Number(product.price).toFixed(2)}
                                </p>
                              </div>
                            </Link>
                          ))}
                          <button
                            type="button"
                            onClick={handleSearchSubmit}
                            className="w-full py-gutter-sm bg-light-surface-container-low font-label text-label-sm uppercase tracking-wider text-brand-navy hover:bg-light-surface-container transition-colors"
                          >
                            View all results
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist with ${wishlist.length} items`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy"
            >
              <FiHeart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlist.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 inline-flex items-center justify-center w-4 h-4 rounded-full bg-brand-navy text-on-brand-navy font-label text-label-sm tabular-nums"
                >
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* User Account */}
            <div ref={profileContainerRef} className="relative hidden md:block">
              {session.user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    aria-label="User account menu"
                    aria-expanded={isProfileOpen}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy overflow-hidden"
                  >
                    {session.user.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'Account'}
                        className="w-7 h-7 rounded-full object-cover border border-light-outline-variant"
                      />
                    ) : (
                      <FiUser className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
                  </button>

                  {isProfileOpen && (
                    <div className="absolute right-0 top-12 w-60 bg-light-surface rounded-md shadow-luxury border border-light-outline-variant p-gutter-md z-50 animate-fade-in">
                      <div className="pb-gutter-sm mb-gutter-sm border-b border-light-outline-variant">
                        <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                          Signed in as
                        </p>
                        <p className="font-title text-title-sm text-brand-navy truncate mt-0.5">
                          {session.user.name || session.user.email}
                        </p>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <Link
                          href="/dashboard"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                        >
                          <FiGrid className="w-4 h-4 text-brand-navy" aria-hidden="true" />
                          Dashboard
                        </Link>
                        {session.user.role === 'admin' && (
                          <Link
                            href="/admin/dashboard"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md text-crimson-red hover:bg-light-surface-container-low transition-colors"
                          >
                            <FiShield className="w-4 h-4" aria-hidden="true" />
                            Admin Portal
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md text-light-on-surface-variant hover:text-crimson-red hover:bg-light-surface-container-low transition-colors text-left"
                        >
                          <FiLogOut className="w-4 h-4" aria-hidden="true" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/auth"
                  aria-label="Sign in"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy"
                >
                  <FiUser className="w-[18px] h-[18px]" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Shopping Bag */}
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Shopping bag with ${totalCartItems} items`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy"
            >
              <FiShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              {totalCartItems > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-crimson-red text-on-crimson-red font-label text-label-sm tabular-nums leading-none"
                >
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container-low transition-colors"
            >
              {isMobileMenuOpen ? (
                <FiX className="w-5 h-5" aria-hidden="true" />
              ) : (
                <FiMenu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-brand-navy/60 animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="absolute inset-x-gutter-lg top-20 bg-light-surface rounded-md border border-light-outline-variant shadow-luxury p-gutter-xl flex flex-col gap-gutter-lg animate-slide-in-top"
          >
            <div className="flex items-center justify-between">
              <span className="font-headline text-title-lg text-brand-navy">Menu</span>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1 text-light-on-surface-variant hover:text-brand-navy"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative" role="search">
              <FiSearch className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={localSearchQuery}
                onChange={(e) => setLocalSearchQuery(e.target.value)}
                placeholder="Search leather jackets..."
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xs pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none"
              />
            </form>

            <nav className="flex flex-col divide-y divide-light-outline-variant">
              {navLinks.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-gutter-md font-title text-title-md text-brand-navy hover:text-crimson-red transition-colors"
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            <div className="pt-gutter-sm border-t border-light-outline-variant">
              {session.user ? (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-brand-navy truncate">
                      {session.user.name || session.user.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="font-label text-label-md text-crimson-red"
                    >
                      Sign Out
                    </button>
                  </div>
                  <div className="flex gap-gutter-sm">
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex-1 text-center py-gutter-sm bg-brand-navy text-on-brand-navy rounded-xs font-label text-label-md uppercase"
                    >
                      Dashboard
                    </Link>
                    {session.user.role === 'admin' && (
                      <Link
                        href="/admin/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex-1 text-center py-gutter-sm bg-crimson-red text-on-crimson-red rounded-xs font-label text-label-md uppercase"
                      >
                        Admin
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center py-gutter-md bg-brand-navy text-on-brand-navy rounded-xs font-headline text-label-lg uppercase tracking-wider"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
