'use client';

import React, { useState, useEffect } from 'react';
import { FiStar, FiUser, FiLoader } from 'react-icons/fi';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types';
import StarRating from './ui/StarRating';

interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  status: string;
  users: {
    name: string;
    email: string;
  };
}

interface ProductReviewsProps {
  productId: string;
  product: Product;
}

const ProductReviews: React.FC<ProductReviewsProps> = ({ productId, product }) => {
  const { session } = useStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    comment: '',
    reviewerName: '',
    reviewerEmail: '',
    orderNumber: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/reviews?productId=${productId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }
      const data = await response.json();
      setReviews(data);

      if (session?.user?.id) {
        const userId = session.user.id;
        const userRev = data.find((r: Review) => r.user_id === userId);
        setUserReview(userRev || null);
      }
    } catch (err) {
      setError('Error fetching reviews');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (session?.user?.id && userReview) {
      setError('You have already submitted a review for this product');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating: newReview.rating,
          title: newReview.title,
          comment: newReview.comment,
          ...(!session?.user?.id
            ? {
                reviewerName: newReview.reviewerName,
                reviewerEmail: newReview.reviewerEmail,
                orderNumber: newReview.orderNumber,
              }
            : {}),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit review');
      }

      setNewReview({
        rating: 5,
        title: '',
        comment: '',
        reviewerName: '',
        reviewerEmail: '',
        orderNumber: '',
      });
      setSuccessMsg('Thank you! Your review has been submitted and is pending approval.');
      fetchReviews();
    } catch (err: any) {
      setError(err.message || 'Error submitting review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-section-md">
        <FiLoader className="animate-spin w-7 h-7 text-brand-navy" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <span className="font-label text-label-sm text-crimson-red uppercase">
            VERIFIED FEEDBACK
          </span>
          <h2 className="font-headline text-headline-sm text-brand-navy mt-1">
            Customer Reviews
          </h2>
        </div>
        <StarRating
          rating={product.rating}
          reviewCount={product.reviewCount}
          showValue
          size="md"
        />
      </div>

      {error && (
        <div role="alert" className="p-gutter-md bg-light-surface-container-low border border-crimson-red rounded-xs font-body text-body-sm text-crimson-red">
          {error}
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-gutter-md bg-light-surface-container-low border border-forest-green rounded-xs font-body text-body-sm text-forest-green">
          {successMsg}
        </div>
      )}

      {!userReview && (
        <div className="p-gutter-xl bg-light-surface-container-low rounded-md border border-light-outline-variant">
          <h3 className="font-headline text-title-lg text-brand-navy mb-1">
            Write a Review
          </h3>
          {!session?.user?.id && (
            <p className="font-body text-body-sm text-light-on-surface-variant mb-gutter-lg">
              Ordered as a guest? Enter your order number and checkout email to verify your purchase.
            </p>
          )}
          <form onSubmit={handleSubmitReview} className="flex flex-col gap-gutter-md mt-gutter-md">
            {!session?.user?.id && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Your Name</span>
                  <input
                    type="text"
                    value={newReview.reviewerName}
                    onChange={(e) => setNewReview({ ...newReview, reviewerName: e.target.value })}
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none"
                    placeholder="Full name"
                    required
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Checkout Email</span>
                  <input
                    type="email"
                    value={newReview.reviewerEmail}
                    onChange={(e) => setNewReview({ ...newReview, reviewerEmail: e.target.value })}
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none"
                    placeholder="you@example.com"
                    required
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">Order Number</span>
                  <input
                    type="text"
                    value={newReview.orderNumber}
                    onChange={(e) => setNewReview({ ...newReview, orderNumber: e.target.value })}
                    className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none"
                    placeholder="e.g. LL-..."
                    required
                  />
                </label>
              </div>
            )}

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Your Rating</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className="p-0.5 focus:outline-none"
                  >
                    <FiStar
                      className={`w-6 h-6 ${
                        star <= newReview.rating
                          ? 'fill-amber-gold text-amber-gold'
                          : 'text-light-outline-variant'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Review Title</span>
              <input
                type="text"
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none"
                placeholder="Summarize your experience"
                required
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Review</span>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                rows={4}
                className="w-full bg-light-surface border border-light-outline-variant rounded-xs px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-brand-navy focus:outline-none resize-none"
                placeholder="Share your experience with this jacket"
                required
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="self-start inline-flex items-center justify-center gap-gutter-sm bg-brand-navy text-on-brand-navy px-gutter-2xl py-gutter-md rounded-xs font-headline text-label-lg uppercase tracking-wider hover:bg-crimson-red transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <FiLoader className="animate-spin w-4 h-4" /> Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </button>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="flex flex-col divide-y divide-light-outline-variant">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <article key={review.id} className="py-gutter-xl flex items-start gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center shrink-0">
                <FiUser className="w-4 h-4 text-brand-navy" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-title text-title-sm text-brand-navy">
                      {review.users?.name || 'Anonymous'}
                    </span>
                    <span className="font-label text-label-sm text-forest-green uppercase">
                      Verified Buyer
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <StarRating rating={review.rating} />
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <h4 className="font-title text-title-md text-light-on-surface mt-gutter-xs">
                  {review.title}
                </h4>
                <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                  {review.comment}
                </p>
              </div>
            </article>
          ))
        ) : (
          <div className="text-center py-section-md bg-light-surface-container-low rounded-md border border-light-outline-variant">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No reviews yet. Be the first to review this jacket!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductReviews;
