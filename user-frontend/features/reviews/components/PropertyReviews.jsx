"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Pencil, Trash2 } from "lucide-react";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";
import StarRating from "@/features/reviews/components/StarRating";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import {
  useCreateReview,
  useDeleteReview,
  useEligibleReviewBookings,
  usePropertyReviewStats,
  usePropertyReviews,
  useUpdateReview,
} from "@/features/reviews/hooks/usePropertyReviews";

const formatDate = (date) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(date));
const subscribeHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function PropertyReviews({ propertyId }) {
  const hydrated = useSyncExternalStore(subscribeHydration, getHydratedSnapshot, getServerHydrationSnapshot);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const userQuery = useCurrentUser();
  const user = userQuery.data;
  const stats = usePropertyReviewStats(propertyId);
  const reviews = usePropertyReviews(propertyId, page);
  const eligible = useEligibleReviewBookings(propertyId, Boolean(user));
  const create = useCreateReview();
  const update = useUpdateReview();
  const remove = useDeleteReview();
  const rows = reviews.data?.reviews || [];
  const canWrite = (eligible.data || []).length > 0;

  const submit = async (values) => {
    setNotice("");
    try {
      if (editing) {
        await update.mutateAsync({ reviewId: editing._id, propertyId, ...values });
        setNotice("Your review has been updated.");
      } else {
        const bookingId = eligible.data?.[0]?._id;
        if (!bookingId) throw new Error("A completed stay is required before you can review this property.");
        await create.mutateAsync({ propertyId, bookingId, ...values });
        setNotice("Thanks for sharing your stay with future guests.");
      }
      setEditing(null);
      setFormOpen(false);
      setPage(1);
    } catch (error) {
      throw error;
    }
  };

  const deleteReview = async (review) => {
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    setNotice("");
    try {
      await remove.mutateAsync({ reviewId: review._id, propertyId });
      setNotice("Your review has been deleted.");
      if (rows.length === 1 && page > 1) setPage((value) => value - 1);
      setEditing(null);
      setFormOpen(false);
    } catch (error) {
      setNotice(error.response?.data?.message || "Could not delete your review.");
    }
  };

  const summary = stats.data;
  if (!hydrated) {
    return (
      <section id="reviews" className="my-12 space-y-6" aria-labelledby="reviews-heading" aria-busy="true">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-rose-600">Guest experiences</p>
          <h2 id="reviews-heading" className="mt-1 text-2xl font-semibold">Reviews</h2>
        </div>
        <p role="status" className="text-sm text-gray-500">Loading guest reviews…</p>
      </section>
    );
  }

  return (
    <section id="reviews" className="my-12 space-y-6" aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-rose-600">Guest experiences</p>
          <h2 id="reviews-heading" className="mt-1 text-2xl font-semibold">Reviews</h2>
        </div>
        {user && canWrite && !formOpen && !editing && <button onClick={() => setFormOpen(true)} className="rounded-lg border border-gray-300 px-4 py-2 font-semibold hover:bg-gray-50">Write a review</button>}
        {!user && <Link href={`/login?next=${encodeURIComponent(`/property/${propertyId}#reviews`)}`} className="rounded-lg border border-gray-300 px-4 py-2 font-semibold hover:bg-gray-50">Sign in to review</Link>}
      </div>

      {stats.isPending ? <p role="status" className="text-sm text-gray-500">Loading rating summary…</p> : stats.isError ? <p role="alert" className="text-sm text-red-700">Rating summary is temporarily unavailable.</p> : summary?.count ? (
        <div className="grid gap-6 rounded-2xl border border-gray-200 p-5 sm:grid-cols-[180px_1fr]">
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2"><span className="text-4xl font-semibold">{Number(summary.average).toFixed(2)}</span><span className="text-amber-500">★</span></div>
            <p className="mt-1 text-sm text-gray-600">{summary.count} {summary.count === 1 ? "review" : "reviews"}</p>
          </div>
          <div className="space-y-2" aria-label="Rating breakdown">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = summary.breakdown?.[rating] || 0;
              const percentage = summary.count ? (count / summary.count) * 100 : 0;
              return <div key={rating} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-3 text-sm">
                <span>{rating} stars</span>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-amber-400" style={{ width: `${percentage}%` }} /></div>
                <span className="text-right text-gray-500">{count}</span>
              </div>;
            })}
          </div>
        </div>
      ) : !stats.isPending && <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-600">No guest reviews yet. Be the first to share a verified stay.</p>}

      {user && canWrite && !formOpen && !editing && <p className="text-sm text-gray-600">You have a completed stay here. Tell other guests about it.</p>}
      {user && eligible.isSuccess && !canWrite && !rows.some((review) => String(review.guest?._id) === String(user._id)) && <p className="text-sm text-gray-500">Reviews are available after a completed stay at this property.</p>}
      {user && eligible.isError && eligible.error?.response?.status !== 401 && <p role="alert" className="text-sm text-red-700">We could not check review eligibility. Please refresh and try again.</p>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {(formOpen || editing) && <ReviewForm key={editing?._id || "new-review"} initial={editing || {}} pending={create.isPending || update.isPending} onCancel={() => { setFormOpen(false); setEditing(null); }} onSubmit={submit} />}

      {reviews.isPending ? <p role="status" className="py-4 text-sm text-gray-500">Loading guest reviews…</p> : reviews.isError ? <p role="alert" className="text-sm text-red-700">Guest reviews could not be loaded. Please try again.</p> : rows.length > 0 && <div className="divide-y divide-gray-200">
        {rows.map((review) => {
          const owner = user && String(review.guest?._id) === String(user._id);
          return <article key={review._id} className="py-6 first:pt-1">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {review.guest?.profile?.secureUrl ? <Image src={review.guest.profile.secureUrl} alt="" width={44} height={44} unoptimized className="h-11 w-11 rounded-full object-cover" /> : <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full bg-gray-100 font-semibold text-gray-600">{review.guest?.userName?.[0]?.toUpperCase() || "G"}</span>}
                <div><p className="font-semibold">{review.guest?.userName || "Guest"}</p><p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p></div>
              </div>
              {owner && <div className="flex gap-2">
                <button aria-label="Edit your review" onClick={() => { setEditing(review); setFormOpen(false); setNotice(""); }} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"><Pencil size={17} /></button>
                <button aria-label="Delete your review" onClick={() => deleteReview(review)} disabled={remove.isPending} className="rounded-lg p-2 text-gray-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"><Trash2 size={17} /></button>
              </div>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3"><StarRating value={review.rating} readOnly size="sm" />{review.booking?.status === "completed" && <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><BadgeCheck size={14} /> Verified stay</span>}</div>
            {review.title && <h3 className="mt-3 font-semibold">{review.title}</h3>}
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">{review.comment}</p>
          </article>;
        })}
      </div>}

      {reviews.data?.pagination?.totalPages > 1 && <nav className="flex items-center justify-between border-t pt-4" aria-label="Review pages">
        <button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button>
        <span className="text-sm text-gray-600">Page {page} of {reviews.data.pagination.totalPages}</span>
        <button disabled={!reviews.data.pagination.hasNextPage} onClick={() => setPage((value) => value + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button>
      </nav>}
    </section>
  );
}
