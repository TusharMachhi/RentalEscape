"use client";

import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@/features/favorites/components/FavoriteButton.jsx";
import PropertyRating from "@/features/properties/components/PropertyRating.jsx";

const priceLabel = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function SearchPropertyCard({
  property,
  active,
  onMouseEnter,
  onMouseLeave,
  cardRef,
}) {
  const title = property.title || "Property";
  const subtitle = [property.category?.name, property.city]
    .filter(Boolean)
    .join(" in ");
  const facts = [
    property.guests?.bedrooms !== undefined
      ? `${property.guests.bedrooms} bedrooms`
      : null,
    property.guests?.beds ? `${property.guests.beds} beds` : null,
    property.guests?.bathrooms ? `${property.guests.bathrooms} baths` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <article
      ref={cardRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`relative min-w-0 rounded-xl ${active ? "ring-2 ring-[#DA1249] ring-offset-2" : ""}`}
    >
      <Link href={`/property/${property._id}`} className="group block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
          {property.thumbnail?.secureUrl ? (
            <Image
              src={property.thumbnail.secureUrl}
              alt={title}
              fill
              unoptimized
              sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 30vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="grid h-full place-items-center text-sm text-gray-500">
              Photo unavailable
            </span>
          )}
        </div>
        <div className="mt-2 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold">
              {subtitle || title}
            </p>
            <h2 className="line-clamp-1 text-sm text-gray-600">{title}</h2>
          </div>
          <PropertyRating rating={property.rating} className="text-sm" />
        </div>
        {facts && (
          <p className="mt-0.5 line-clamp-1 text-sm text-gray-600">{facts}</p>
        )}
        <p className="mt-1 text-sm">
          <strong>{priceLabel(property.pricing?.pricePerNight)}</strong> per
          night
        </p>
      </Link>
      <FavoriteButton
        propertyId={property._id}
        className="absolute right-3 top-3"
      />
    </article>
  );
}
