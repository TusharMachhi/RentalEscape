"use client";

import { Star } from "lucide-react";

export default function StarRating({ value = 0, onChange, label = "Rating", size = "md", readOnly = false }) {
  const interactive = !readOnly && typeof onChange === "function";
  const iconSize = size === "sm" ? 15 : size === "lg" ? 27 : 20;
  return (
    <div className="inline-flex items-center gap-1" role={interactive ? "group" : "img"} aria-label={interactive ? label : `${Number(value).toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((rating) => {
        const star = <Star size={iconSize} aria-hidden="true" className={rating <= value ? "fill-amber-400 text-amber-500" : "text-gray-300"} />;
        return interactive ? (
          <button key={rating} type="button" onClick={() => onChange(rating)} aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`} aria-pressed={value === rating} className="rounded-sm p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500">
            {star}
          </button>
        ) : <span key={rating}>{star}</span>;
      })}
    </div>
  );
}
