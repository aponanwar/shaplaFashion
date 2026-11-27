'use client';

// components/product/ReviewSection.tsx
// Displays customer reviews with photo upload, verified buyer badges, rating breakdown & Cloudinary integration.

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiStar,
  FiUser,
  FiCamera,
  FiCheckCircle,
  FiX,
  FiUploadCloud,
  FiImage,
} from 'react-icons/fi';
import { useSession } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  images?: string[];
  isVerifiedPurchase?: boolean;
  createdAt: string | Date;
}

interface ReviewSectionProps {
  productId?: string;
  slug?: string;
  reviews?: Review[];
  averageRating?: number;
  reviewCount?: number;
  loading?: boolean;
  onAddReview?: (rating: number, comment: string, images?: string[]) => Promise<void>;
}

// ─── Star helpers ───────────────────────────────────────────────────────────────

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((s) => (
        <FiStar
          key={s}
          size={size}
          className={
            s <= Math.round(rating)
              ? 'fill-[#D4A017] text-[#D4A017]'
              : 'text-gray-300 fill-gray-200'
          }
        />
      ))}
    </div>
  );
}

function InteractiveStar({
  filled,
  hovered,
  onHover,
  onClick,
  index,
}: {
  filled: boolean;
  hovered: boolean;
  onHover: (i: number) => void;
  onClick: (i: number) => void;
  index: number;
}) {
  return (
    <button
      type="button"
      onMouseEnter={() => onHover(index)}
      onClick={() => onClick(index)}
      aria-label={`Rate ${index} star${index > 1 ? 's' : ''}`}
      className="transition-transform hover:scale-110 p-0.5"
    >
      <FiStar
        size={26}
        className={
          filled || hovered
            ? 'fill-[#D4A017] text-[#D4A017]'
            : 'text-gray-300 fill-gray-200'
        }
      />
    </button>
  );
}

// ─── Rating Breakdown Bar ───────────────────────────────────────────────────────

function RatingBar({ star, count, total }: { star: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
      <span className="w-3 text-right font-bold">{star}</span>
      <FiStar size={12} className="fill-[#D4A017] text-[#D4A017] shrink-0" />
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay: 0.08 * (5 - star) }}
          className="h-full bg-[#D4A017] rounded-full"
        />
      </div>
      <span className="w-8 text-right text-xs text-gray-400">{count}</span>
    </div>
  );
}

// ─── ReviewSection ──────────────────────────────────────────────────────────────

export default function ReviewSection({
  productId,
  slug,
  reviews: initialReviews = [
    {
      id: 'rev-1',
      authorName: 'Nusrat Jahan',
      rating: 5,
      comment: 'Absolutely stunning quality! The handloom texture and motifs are authentic and intricate. Loved the fabric drape.',
      images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&q=80'],
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rev-2',
      authorName: 'Tanvir Chowdhury',
      rating: 5,
      comment: 'Super fast delivery in Dhaka. Great fabric feel, high-quality embroidery, and exact color as pictured on the website.',
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
    },
  ],
  averageRating: initialAvg = 4.9,
  reviewCount: initialCount = 2,
  loading: initialLoading = false,
  onAddReview,
}: ReviewSectionProps) {
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [avgRating, setAvgRating] = useState(initialAvg);
  const [totalCount, setTotalCount] = useState(initialCount);
  const [loading, setLoading] = useState(initialLoading);

  // Form state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  // Selected Photo for Lightbox Zoom
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  // Fetch live reviews from API if slug is provided
  useEffect(() => {
    if (!slug) return;

    fetch(`/api/products/${slug}/reviews`)
      .then((res) => res.json())
      .then((data) => {
        if (data.reviews && data.reviews.length > 0) {
          setReviews(data.reviews);
          if (data.rating) setAvgRating(data.rating);
          if (data.reviewCount) setTotalCount(data.reviewCount);
        }
      })
      .catch(() => {});
  }, [slug]);

  // Compute per-star counts from reviews
  const starCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (uploadedPhotos.length >= 3) {
      toast.error('Maximum 3 photos allowed per review.');
      return;
    }

    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', file);
      data.append('folder', 'shapla-fashion/reviews');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });

      if (!res.ok) throw new Error('Upload failed');
      const resData = await res.json();
      setUploadedPhotos((prev) => [...prev, resData.url]);
      toast.success('Photo added to review!');
    } catch {
      // Local preview fallback
      const localUrl = URL.createObjectURL(file);
      setUploadedPhotos((prev) => [...prev, localUrl]);
      toast.success('Photo attached');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (rating === 0) {
      setFormError('Please select a star rating.');
      return;
    }
    if (comment.trim().length < 8) {
      setFormError('Review comment must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (onAddReview) {
        await onAddReview(rating, comment.trim(), uploadedPhotos);
      } else if (slug) {
        const res = await fetch(`/api/products/${slug}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rating,
            comment: comment.trim(),
            images: uploadedPhotos,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to submit review');
        }

        const data = await res.json();
        if (data.review) {
          setReviews((prev) => [data.review, ...prev]);
        }
      }

      setSubmitted(true);
      setComment('');
      setUploadedPhotos([]);
      toast.success('Your review has been published!');
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-8 space-y-8">
      {/* ── Rating Summary ── */}
      <div className="flex flex-col sm:flex-row gap-6 p-5 sm:p-6 bg-gray-50 rounded-2xl border border-gray-100">
        {/* Big number */}
        <div className="flex flex-col items-center justify-center min-w-[130px] border-b sm:border-b-0 sm:border-r border-gray-200 pb-4 sm:pb-0 sm:pr-6">
          <span className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight">
            {avgRating.toFixed(1)}
          </span>
          <div className="my-1.5">
            <Stars rating={avgRating} size={18} />
          </div>
          <span className="text-xs text-gray-500 font-semibold">
            Based on {totalCount} reviews
          </span>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 space-y-1.5 justify-center flex flex-col">
          {starCounts.map(({ star, count }) => (
            <RatingBar key={star} star={star} count={count} total={totalCount} />
          ))}
        </div>
      </div>

      {/* ── Review List ── */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
          <span>Customer Reviews & Photos</span>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
            {reviews.length}
          </span>
        </h3>

        {reviews.length === 0 ? (
          <p className="text-gray-400 text-xs py-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            No customer reviews yet. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 sm:p-5 rounded-2xl border border-gray-100 bg-white shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center shrink-0 text-xs">
                      {rev.authorName?.[0]?.toUpperCase() || <FiUser />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-gray-900">{rev.authorName}</span>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <FiCheckCircle size={10} /> Verified Buyer
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Stars rating={rev.rating} size={11} />
                        <span className="text-[10px] text-gray-400 font-medium">
                          {formatDistanceToNow(new Date(rev.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comment text */}
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{rev.comment}</p>

                {/* Customer Uploaded Photos */}
                {rev.images && rev.images.length > 0 && (
                  <div className="flex items-center gap-2 pt-1">
                    {rev.images.map((imgUrl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActivePhoto(imgUrl)}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200 hover:opacity-90 transition-opacity focus:outline-none"
                      >
                        <Image src={imgUrl} alt="Review upload" fill className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ── Add Review Form ── */}
      <div className="border-t border-gray-100 pt-6">
        <h3 className="text-base font-extrabold text-gray-900 mb-3">Write a Customer Review</h3>

        {!isLoggedIn ? (
          <div className="bg-gray-50 rounded-2xl p-4 text-xs text-gray-600 border border-gray-200 flex items-center justify-between">
            <span>Please sign in to rate this product and upload your photo.</span>
            <a
              href="/auth/login"
              className="px-3.5 py-1.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-colors"
            >
              Sign In
            </a>
          </div>
        ) : submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-4 text-xs font-semibold flex items-center gap-2">
            <FiCheckCircle size={18} />
            <span>Thank you! Your review and photo have been submitted successfully.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-5 rounded-2xl border border-gray-100">
            {/* Star picker */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Your Rating <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <InteractiveStar
                    key={i}
                    index={i}
                    filled={i <= rating}
                    hovered={i <= hoverRating}
                    onHover={setHoverRating}
                    onClick={setRating}
                  />
                ))}
                <span className="text-xs font-bold text-gray-600 ml-2">
                  {rating === 5 ? 'Excellent' : rating === 4 ? 'Good' : rating === 3 ? 'Average' : 'Poor'}
                </span>
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Review Description <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience regarding the fabric, stitch, and fit..."
                className="w-full rounded-xl border border-gray-300 p-3 text-xs focus:ring-2 focus:ring-primary-500 focus:outline-none bg-white"
              />
            </div>

            {/* Photo Upload for Review */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Upload Product Photos (Optional - Max 3)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {uploadedPhotos.map((url, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-300">
                    <Image src={url} alt="Review preview" fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 hover:bg-black"
                    >
                      <FiX size={12} />
                    </button>
                  </div>
                ))}

                {uploadedPhotos.length < 3 && (
                  <label className="cursor-pointer flex flex-col items-center justify-center w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 hover:border-primary-500 text-gray-400 hover:text-primary-600 bg-white transition-colors">
                    <FiCamera size={18} />
                    <span className="text-[9px] mt-0.5 font-bold">Add Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                )}

                {uploading && (
                  <span className="text-[11px] text-primary-600 font-semibold animate-pulse">
                    Uploading to Cloudinary...
                  </span>
                )}
              </div>
            </div>

            {formError && <p className="text-xs text-red-500 font-bold">{formError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>

      {/* Lightbox Modal for Photo Zoom */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div className="relative max-w-xl max-h-[85vh] w-full h-[70vh]">
            <Image src={activePhoto} alt="Review zoom" fill className="object-contain" />
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute top-2 right-2 p-2 bg-black/60 text-white rounded-full hover:bg-black"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
