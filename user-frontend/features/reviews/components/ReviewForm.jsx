"use client";

import { useState } from "react";
import StarRating from "@/features/reviews/components/StarRating";

export default function ReviewForm({ initial = {}, pending, onCancel, onSubmit }) {
  const [rating, setRating] = useState(initial.rating || 0);
  const [title, setTitle] = useState(initial.title || "");
  const [comment, setComment] = useState(initial.comment || "");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!rating) return setError("Choose a star rating before submitting.");
    if (comment.trim().length < 5) return setError("Write at least 5 characters about your stay.");
    if (comment.trim().length > 2000) return setError("Keep your review under 2,000 characters.");
    setError("");
    try {
      await onSubmit({ rating, title: title.trim(), comment: comment.trim() });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We could not save your review. Please try again.");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5" aria-label={initial._id ? "Edit your review" : "Write a review"}>
      <div>
        <p className="mb-2 text-sm font-medium">Your rating</p>
        <StarRating value={rating} onChange={(next) => { setRating(next); setError(""); }} label="Choose a rating" size="lg" />
      </div>
      <label className="block text-sm font-medium">Review title <span className="font-normal text-gray-500">(optional)</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="What stood out about your stay?" />
      </label>
      <label className="block text-sm font-medium">Your review
        <textarea value={comment} onChange={(event) => setComment(event.target.value)} minLength={5} maxLength={2000} required rows={4} className="mt-1 w-full resize-y rounded-lg border border-gray-300 px-3 py-2" placeholder="Share what future guests should know…" />
        <span className="mt-1 block text-right text-xs text-gray-500">{comment.length}/2000</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{pending ? "Saving…" : initial._id ? "Save changes" : "Submit review"}</button>
        {onCancel && <button type="button" disabled={pending} onClick={onCancel} className="rounded-lg border px-4 py-2">Cancel</button>}
      </div>
    </form>
  );
}
