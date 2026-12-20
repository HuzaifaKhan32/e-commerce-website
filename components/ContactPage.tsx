'use client';

import React, { useState, useEffect } from 'react';
import {
  FiMessageSquare,
  FiMail,
  FiRefreshCw,
  FiMapPin,
  FiCheckCircle,
  FiLoader,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const TOPICS = [
  'Sizing & Fit Advice',
  'Holiday Shipping & Tracking',
  'Returns & Exchanges',
  'Gift Cards & Promo Codes',
];

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    orderNumber: '',
    topic: TOPICS[0],
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const topicParam = params.get('topic');
      if (topicParam) {
        if (topicParam.toLowerCase().includes('gift')) {
          setFormData((prev) => ({
            ...prev,
            topic: 'Gift Cards & Promo Codes',
            message: prev.message || `I would like to inquire about: ${topicParam}.`,
          }));
        }
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmittedNotice(null);

    const subject = formData.orderNumber.trim()
      ? `${formData.topic} (Order ${formData.orderNumber.trim()})`
      : formData.topic;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const msg =
          data.message || 'Thank you! Your message has been received. We will reply shortly.';
        setSubmittedNotice(msg);
        toast.success(msg);
        setFormData({
          name: '',
          email: '',
          orderNumber: '',
          topic: TOPICS[0],
          message: '',
        });
      } else {
        toast.error(data.error || 'Failed to send message');
      }
    } catch {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      {/* CONTACT HERO HEADER */}
      <section className="w-full bg-light-surface-container-low border-b border-light-outline-variant py-section-md">
        <div className="max-w-screen-xl mx-auto px-gutter-xl text-center flex flex-col items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-crimson-red uppercase">
            CUSTOMER CARE
          </span>
          <h1 className="font-headline text-headline-lg text-brand-navy">
            We&apos;re Here to Help
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Questions about sizing, holiday delivery cutoffs, or custom orders? Reach out to our outerwear specialists and get a response within 4 business hours.
          </p>
        </div>
      </section>

      {/* CONTACT FORM & SUPPORT CHANNELS */}
      <section className="max-w-screen-xl w-full mx-auto px-gutter-xl py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-2xl items-start">
        {/* Left: Support Contact Form (7 cols) */}
        <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-2xl">
          <h2 className="font-headline text-headline-sm text-brand-navy mb-gutter-lg">
            Send Us a Message
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Alex Morgan"
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Email Address</span>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  placeholder="alex@domain.com"
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Order Number (Optional)
                </span>
                <input
                  type="text"
                  name="orderNumber"
                  value={formData.orderNumber}
                  onChange={(e) => setFormData((p) => ({ ...p, orderNumber: e.target.value }))}
                  placeholder="LL-2026-8419"
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Topic</span>
                <select
                  name="topic"
                  value={formData.topic}
                  onChange={(e) => setFormData((p) => ({ ...p, topic: e.target.value }))}
                  className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Message</span>
              <textarea
                rows={5}
                name="message"
                required
                value={formData.message}
                onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                placeholder="Tell us how we can help..."
                className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-gutter-sm bg-crimson-red text-on-crimson-red px-gutter-2xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-brand-navy transition-colors duration-state-change self-start disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <FiLoader className="w-4 h-4 animate-spin" />
                  SENDING...
                </>
              ) : (
                'SEND MESSAGE'
              )}
            </button>

            {submittedNotice && (
              <div
                role="status"
                className="bg-light-surface-container-low border border-forest-green rounded-sm px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"
              >
                <FiCheckCircle className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm text-light-on-surface">
                  {submittedNotice}
                </span>
              </div>
            )}
          </form>
        </div>

        {/* Right: Direct Channels (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-container-low rounded-md p-gutter-xl flex items-start gap-gutter-md">
            <FiMessageSquare className="w-6 h-6 text-brand-navy shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-brand-navy">Dedicated Concierge Support</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Sizing advice and order status updates with our leather specialists.
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-low rounded-md p-gutter-xl flex items-start gap-gutter-md">
            <FiMail className="w-6 h-6 text-brand-navy shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-brand-navy">Email Support</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                support@leatherland.com — Average reply in under 4 hours.
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-low rounded-md p-gutter-xl flex items-start gap-gutter-md">
            <FiRefreshCw className="w-6 h-6 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-brand-navy">30-Day Tailored Exchanges</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Complimentary size exchanges and returns within 30 days of delivery.
              </p>
            </div>
          </div>

          <div className="bg-light-surface-container-low rounded-md p-gutter-xl flex items-start gap-gutter-md">
            <FiMapPin className="w-6 h-6 text-brand-navy shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-brand-navy">Leather Land Atelier</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                1420 Commerce Way, Suite 300, Newark, NJ 07105
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
