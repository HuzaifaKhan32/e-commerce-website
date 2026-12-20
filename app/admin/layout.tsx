'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import {
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiStar,
  FiLogOut,
  FiExternalLink,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth?callbackUrl=/admin/dashboard');
    } else if (status === 'authenticated' && session?.user?.role !== 'admin') {
      router.push('/');
    }
  }, [status, session, router]);

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-light-surface-container-low">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (status === 'unauthenticated' || session?.user?.role !== 'admin') {
    return null;
  }

  const navItems = [
    { name: 'Overview', href: '/admin/dashboard', icon: FiGrid },
    { name: 'Orders', href: '/admin/orders', icon: FiShoppingBag },
    { name: 'Products', href: '/admin/products', icon: FiPackage },
    { name: 'Reviews', href: '/admin/reviews', icon: FiStar },
  ];

  const userInitials = (session?.user?.name || session?.user?.email || 'AD')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-light-surface-container-low text-light-on-surface flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-brand-navy/60 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* LEFT ADMIN SIDEBAR */}
      <aside
        aria-label="Admin Navigation"
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-brand-navy text-on-brand-navy flex flex-col justify-between shrink-0 transform transition-transform duration-200 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col gap-gutter-xl p-gutter-xl">
          <div className="flex items-center justify-between pb-gutter-lg border-b border-footer-navy">
            <Link href="/admin/dashboard" className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-sm text-on-brand-navy tracking-[0.1em] uppercase">
                Leather Land
              </span>
              <span className="font-label text-label-sm text-amber-gold uppercase">
                MERCHANT ADMIN
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Close admin menu"
              className="lg:hidden text-on-brand-navy/80 hover:text-on-brand-navy"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-gutter-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin/dashboard' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-sm font-label text-label-md transition-colors ${
                    isActive
                      ? 'bg-crimson-red text-on-crimson-red'
                      : 'text-on-brand-navy opacity-85 hover:opacity-100 hover:bg-footer-navy'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-gutter-xl border-t border-footer-navy flex flex-col gap-gutter-sm">
          <Link
            href="/"
            className="flex items-center gap-gutter-sm text-on-brand-navy opacity-85 hover:opacity-100 font-body text-body-sm"
          >
            <FiExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-gutter-sm text-on-brand-navy opacity-85 hover:opacity-100 font-body text-body-sm text-left"
          >
            <FiLogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="bg-light-surface border-b border-light-outline-variant px-gutter-xl lg:px-gutter-2xl py-gutter-lg flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-1 text-brand-navy"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-brand-navy">
                Merchant Workspace
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
                Leather Land Operations &amp; Order Fulfillment
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-gutter-xs bg-crimson-red text-on-crimson-red px-gutter-lg py-gutter-sm rounded-xs font-label text-label-md uppercase hover:bg-brand-navy transition-colors"
            >
              <span>Manage Products</span>
            </Link>
            <div
              title={session?.user?.name || session?.user?.email || 'Admin'}
              className="w-9 h-9 rounded-full bg-brand-navy text-on-brand-navy flex items-center justify-center font-label text-label-md shrink-0"
            >
              {userInitials}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-gutter-xl lg:p-gutter-2xl">
          {children}
        </main>
      </div>
    </div>
  );
}
