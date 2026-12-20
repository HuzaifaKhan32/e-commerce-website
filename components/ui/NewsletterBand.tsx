'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);
    setIsError(false);

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (response.ok) {
        const msg =
          data.message || 'Welcome to Leather Land! Check your inbox for your private welcome code.';
        setStatusMessage(msg);
        toast.success(msg);
        setEmail('');
      } else {
        const errMsg = data.error || 'Failed to subscribe. Please try again.';
        setIsError(true);
        setStatusMessage(errMsg);
        toast.error(errMsg);
      }
    } catch {
      const errMsg = 'An error occurred. Please try again.';
      setIsError(true);
      setStatusMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-brand-navy text-on-brand-navy py-section-md border-t-2 border-amber-gold/60">
      <div className="max-w-screen-xl mx-auto px-gutter-xl flex flex-col items-center text-center gap-gutter-md">
        <span className="font-label text-label-sm uppercase tracking-[0.2em] text-amber-gold">
          PRIVATE LIST
        </span>
        <h2 className="font-headline text-headline-md text-on-brand-navy">
          Join the Leather Land Atelier
        </h2>
        <p className="font-body text-body-md text-on-brand-navy/85 max-w-lg">
          Receive private access to limited leather runs, seasonal edits, and $20 off your first order
        </p>
        <form
          onSubmit={handleSubscribe}
          className="w-full max-w-md flex flex-col sm:flex-row items-stretch gap-gutter-xs mt-gutter-xs"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 bg-light-surface text-light-on-surface border-0 rounded-xs px-gutter-lg py-gutter-md font-body text-body-md placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-amber-gold"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-crimson-red text-on-crimson-red px-gutter-xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-light-secondary/90 transition-colors duration-state-change shrink-0 disabled:opacity-60"
          >
            {isSubmitting ? 'SENDING...' : 'SUBSCRIBE'}
          </button>
        </form>
        {statusMessage && (
          <p
            role="status"
            className={`font-body text-body-sm ${isError ? 'text-dark-error' : 'text-amber-gold'}`}
          >
            {statusMessage}
          </p>
        )}
      </div>
    </section>
  );
}
