"use client";

import { useState } from "react";
import { BadgeCheck, Pencil, Trash2 } from "lucide-react";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import StarRating from "@/features/reviews/components/StarRating";
import {
  useBookingReview,
  useCreateReview,
  useDeleteReview,
  useUpdateReview,
} from "@/features/reviews/hooks/usePropertyReviews";

export default function BookingReviewActions({ bookingId, propertyId }) {
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeError, setNoticeError] = useState(false);
  const query = useBookingReview(bookingId);
  const create = useCreateReview();
  const update = useUpdateReview();
  const remove = useDeleteReview();

  if (query.isPending) return <p className="text-sm text-gray-500" role="status">Checking review eligibility…</p>;
  if (query.isError) return <p className="text-sm text-red-700" role="alert">Review actions are temporarily unavailable.</p>;
  if (!query.data?.eligible) return null;

  const review = query.data.review;
  const save = async (values) => {
    setNotice("");
    setNoticeError(false);
    try {
      if (review) await update.mutateAsync({ reviewId: review._id, propertyId, ...values });
      else await create.mutateAsync({ propertyId, bookingId, ...values });
      setFormOpen(false);
      setNotice(review ? "Your review has been updated." : "Thanks for reviewing your stay.");
    } catch (error) {
      setNoticeError(true);
      setNotice(error.response?.data?.message || "We could not save your review. Please try again.");
    }
  };

  const deleteReview = async () => {
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    setNotice("");
    setNoticeError(false);
    try {
      await remove.mutateAsync({ reviewId: review._id, propertyId });
      setNotice("Your review has been deleted.");
    } catch (error) {
      setNoticeError(true);
      setNotice(error.response?.data?.message || "Could not delete your review.");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 p-5" aria-labelledby="booking-review-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="booking-review-heading" className="font-semibold">Your review</h2>
          <p className="mt-1 text-sm text-gray-600">Share your completed stay with future guests.</p>
        </div>
        {review ? <div className="flex gap-2">
          <button type="button" onClick={() => setFormOpen((value) => !value)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium"><Pencil size={15} />{formOpen ? "Close editor" : "Edit review"}</button>
          <button type="button" onClick={deleteReview} disabled={remove.isPending} aria-label="Delete your review" className="rounded-lg border p-2 text-gray-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"><Trash2 size={16} /></button>
        </div> : <button type="button" onClick={() => setFormOpen(true)} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white">Write a review</button>}
      </div>

      {notice && <p role={noticeError ? "alert" : "status"} className={`rounded-lg p-3 text-sm ${noticeError ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{notice}</p>}
      {review && !formOpen && <div className="rounded-xl bg-gray-50 p-4">
        <div className="flex flex-wrap items-center gap-3"><StarRating value={review.rating} readOnly size="sm" /><span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><BadgeCheck size={14} /> Verified stay</span></div>
        {review.title && <h3 className="mt-2 font-semibold">{review.title}</h3>}
        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">{review.comment}</p>
      </div>}
      {formOpen && <ReviewForm key={review?._id || "new-booking-review"} initial={review || {}} pending={create.isPending || update.isPending} onCancel={() => setFormOpen(false)} onSubmit={save} />}
    </section>
  );
}
