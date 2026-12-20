'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiSearch, FiChevronDown, FiMessageSquare } from 'react-icons/fi';

const FAQ_SECTIONS = [
  {
    id: 'ordering',
    title: 'Ordering',
    questions: [
      {
        q: 'How do I place an order?',
        a: 'Browse our collection, select your preferred color and size, and click "Add to Bag". When ready, proceed to checkout for a fast, secure order.',
      },
      {
        q: 'Can I modify my order after placing it?',
        a: 'We process orders quickly. If you need to change a size or address, contact our support team within 1 hour of purchase.',
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We currently support Cash on Delivery across Pakistan with free insured shipping included.',
      },
    ],
  },
  {
    id: 'shipping',
    title: 'Shipping & Delivery',
    questions: [
      {
        q: 'Do you ship nationwide?',
        a: 'Yes, we offer free express shipping across Pakistan on all outerwear orders.',
      },
      {
        q: 'How long will my order take to arrive?',
        a: 'In-stock Prime Delivery jackets ship within 24 hours and typically arrive in 3–4 business days.',
      },
    ],
  },
  {
    id: 'returns',
    title: 'Returns & Exchanges',
    questions: [
      {
        q: 'What is your return policy?',
        a: 'Unworn items in original condition qualify for free size exchanges and returns within 30 days (extended through January 31 for holiday orders).',
      },
    ],
  },
  {
    id: 'products',
    title: 'Leather & Care',
    questions: [
      {
        q: 'How do I care for my leather jacket?',
        a: 'Keep away from prolonged direct sunlight and heavy rain. Wipe clean with a soft dry cloth, condition every 6 months, and hang on a wide padded hanger.',
      },
      {
        q: 'Is it real leather?',
        a: 'Yes — every jacket is crafted from 100% real full-grain lambskin or cowhide leather with breathable interior lining.',
      },
    ],
  },
];

const FAQPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const visibleSections = FAQ_SECTIONS.map((section) => ({
    ...section,
    questions: normalized
      ? section.questions.filter(
          (item) =>
            item.q.toLowerCase().includes(normalized) ||
            item.a.toLowerCase().includes(normalized)
        )
      : section.questions,
  })).filter((s) => s.questions.length > 0);

  return (
    <div className="flex flex-col animate-fade-in">
      {/* Header & Search */}
      <section className="w-full bg-light-surface-container-low border-b border-light-outline-variant py-section-md px-gutter-xl">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-crimson-red uppercase">HELP CENTER</span>
          <h1 className="font-headline text-headline-lg text-brand-navy">
            Frequently Asked Questions
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
            Quick answers on sizing, real lambskin care, shipping times, and extended holiday returns.
          </p>
          <div className="w-full max-w-md relative mt-gutter-sm">
            <FiSearch className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for answers..."
              className="w-full bg-light-surface border border-light-outline-variant rounded-xs pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
            />
          </div>
        </div>
      </section>

      <section className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-start">
        {/* Sidebar */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-gutter-md lg:sticky lg:top-24">
          <nav className="flex flex-col gap-gutter-xs border border-light-outline-variant rounded-md p-gutter-md bg-light-surface">
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant px-gutter-sm pb-gutter-xs">
              Categories
            </span>
            {FAQ_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="px-gutter-sm py-gutter-sm rounded-xs font-label text-label-md text-brand-navy hover:bg-light-surface-container-low transition-colors"
              >
                {section.title}
              </a>
            ))}
          </nav>

          <div className="bg-brand-navy text-on-brand-navy rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
            <FiMessageSquare className="w-6 h-6 text-amber-gold" />
            <h3 className="font-headline text-title-md">Still need help?</h3>
            <p className="font-body text-body-sm opacity-85">
              Our team responds within 4 business hours.
            </p>
            <Link
              href="/contact"
              className="mt-gutter-xs bg-crimson-red text-on-crimson-red px-gutter-lg py-gutter-sm rounded-xs font-label text-label-md uppercase hover:bg-light-surface hover:text-brand-navy transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </aside>

        {/* Questions */}
        <div className="lg:col-span-9 flex flex-col gap-section-md">
          {visibleSections.length === 0 ? (
            <div className="p-gutter-2xl bg-light-surface-container-low rounded-md border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
              No FAQ entries match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            visibleSections.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-brand-navy border-b border-light-outline-variant pb-gutter-sm">
                  {section.title}
                </h2>
                <div className="flex flex-col divide-y divide-light-outline-variant border-b border-light-outline-variant">
                  {section.questions.map((item) => (
                    <details key={item.q} className="group py-gutter-md">
                      <summary className="flex cursor-pointer items-center justify-between gap-gutter-md list-none">
                        <span className="font-title text-title-md text-brand-navy group-hover:text-crimson-red transition-colors">
                          {item.q}
                        </span>
                        <FiChevronDown className="w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform group-open:rotate-180" />
                      </summary>
                      <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default FAQPage;
