'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowRight, FiGlobe, FiTool, FiSun } from 'react-icons/fi';

const AboutPage: React.FC = () => {
  return (
    <div className="flex flex-col animate-fade-in">
      {/* Hero Section */}
      <section className="relative h-[460px] w-full overflow-hidden bg-brand-navy">
        <Image
          src="/her-section.png"
          alt="Leather Land craftsmanship"
          fill
          priority
          className="object-cover opacity-45"
          sizes="100vw"
          quality={85}
        />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-brand-navy via-brand-navy/50 to-transparent" />
        <div className="relative z-20 mx-auto flex h-full max-w-screen-xl flex-col items-center justify-center px-gutter-xl text-center gap-gutter-md">
          <span className="inline-block rounded-xs bg-amber-gold px-gutter-md py-gutter-xs font-label text-label-sm uppercase text-on-amber-gold">
            Direct-to-Consumer Craftsmanship
          </span>
          <h1 className="max-w-3xl font-display text-display-lg-mobile md:text-display-lg text-on-brand-navy">
            Real Lambskin. Honest Value.
          </h1>
          <p className="max-w-xl font-body text-body-md text-on-brand-navy/90">
            Tailored leather jackets, shearling aviators, and timeless coats crafted from full-grain hides without traditional luxury retail markups.
          </p>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="bg-light-surface py-section-lg">
        <div className="mx-auto max-w-screen-xl px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-crimson-red uppercase">Our Story</span>
            <h2 className="font-headline text-headline-lg text-brand-navy">
              Built for years of wear, not a single season.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Every Leather Land garment starts with carefully selected full-grain lambskin and cowhide leather. By partnering directly with skilled leather ateliers and shipping straight to your door, we eliminate middlemen while maintaining heirloom-grade stitching and hardware.
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              From reinforced YKK zippers to breathable quilted linings, every cut is tested for real-world comfort, tailored drape, and a patina that gets better every winter.
            </p>
            <Link
              href="/shop"
              className="mt-gutter-sm self-start inline-flex items-center gap-gutter-sm bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors"
            >
              Explore Outerwear <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/5] w-full max-w-lg mx-auto overflow-hidden rounded-lg bg-light-surface-container">
            <Image
              src="/completed_folder/05_black-quilted-shoulder-biker/05_black-quilted-shoulder-biker_front.webp"
              alt="Black quilted shoulder leather biker jacket"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-section-lg">
        <div className="mx-auto max-w-screen-xl px-gutter-xl">
          <div className="text-center mb-gutter-2xl flex flex-col items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-crimson-red uppercase">Our Standards</span>
            <h2 className="font-headline text-headline-lg text-brand-navy">
              Principles That Guide Every Cut
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl">
            {[
              {
                icon: <FiGlobe className="w-6 h-6" />,
                title: 'Responsibly Sourced',
                desc: 'We partner with audited tanneries that meet strict environmental and ethical hide-sourcing standards.',
              },
              {
                icon: <FiTool className="w-6 h-6" />,
                title: 'Master Tailoring',
                desc: 'Every seam is reinforced and every zipper, snap, and lining is inspected before dispatch.',
              },
              {
                icon: <FiSun className="w-6 h-6" />,
                title: 'Timeless Silhouettes',
                desc: 'Classic biker, cafe racer, bomber, and blazer cuts designed to stay sharp decade after decade.',
              },
            ].map((value) => (
              <div
                key={value.title}
                className="bg-light-surface rounded-md border border-light-outline-variant p-gutter-xl flex flex-col items-center text-center gap-gutter-sm"
              >
                <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-brand-navy flex items-center justify-center mb-gutter-xs">
                  {value.icon}
                </div>
                <h3 className="font-headline text-title-lg text-brand-navy">{value.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
