import { Star } from "lucide-react";

export default function PropertyRating({ rating, className = "", emptyText }) {
  const count = Number(rating?.count);
  const average = Number(rating?.average);
  const hasRating =
    Number.isFinite(count) &&
    count > 0 &&
    Number.isFinite(average) &&
    average > 0;

  if (!hasRating) {
    return emptyText ? <span className={className}>{emptyText}</span> : null;
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 ${className}`}
      aria-label={`${average.toFixed(2)} out of 5 stars, ${count} ${count === 1 ? "review" : "reviews"}`}
    >
      <Star size={14} className="fill-current" aria-hidden="true" />
      <span>{average.toFixed(2)}</span>
      <span className="text-gray-500">({count})</span>
    </span>
  );
}
