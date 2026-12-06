"use client";

import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@/features/favorites/components/FavoriteButton.jsx";
import PropertyRating from "@/features/properties/components/PropertyRating.jsx";
import { formatCurrency } from "@/features/properties/utils/currencyConfig.mjs";

export default function SearchPropertyCard({ property }) {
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
    <article className="relative min-w-0 rounded-xl">
      <Link href={`/property/${property._id}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
          {property.thumbnail?.secureUrl ? (
            <Image
              src={property.thumbnail.secureUrl}
              alt={title}
              fill
              unoptimized
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, (max-width: 1536px) 25vw, 17vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="grid h-full place-items-center text-sm text-gray-500">
              Photo unavailable
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <p className="line-clamp-1 text-xs font-semibold sm:text-sm">
              {subtitle || title}
            </p>
            <h2 className="line-clamp-1 text-xs text-gray-600">{title}</h2>
          </div>
        </div>
        {facts && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-600">
            {facts}
          </p>
        )}
        <div className="mt-1 flex items-center justify-between gap-2 text-xs">
          <p className="min-w-0">
            <strong>
              {formatCurrency(
                property.pricing?.pricePerNight,
                property.pricing?.currency,
              )}
            </strong>{" "}
            per night
          </p>
          <PropertyRating
            rating={property.rating}
            emptyText="New"
            className="text-xs"
          />
        </div>
      </Link>
      <FavoriteButton
        propertyId={property._id}
        className="absolute right-3 top-3"
      />
    </article>
  );
}
