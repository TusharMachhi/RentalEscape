"use client";

import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import FavoriteButton from "@/features/favorites/components/FavoriteButton.jsx";
import PropertyRating from "@/features/properties/components/PropertyRating.jsx";

const PropertyCard = ({ data }) => {
  const category = data?.category?.name ?? "Property";
  const city = data?.city ?? "";
  const title = city ? `${category} in ${city}` : data?.title || category;
  const price = Number(data?.pricing?.pricePerNight);
  const ratingCount = Number(data?.rating?.count || 0);
  const rating = Number(data?.rating?.average || 0);
  const facts = [
    data?.guests?.maxGuests ? `${data.guests.maxGuests} guests` : null,
    data?.guests?.bedrooms !== undefined
      ? `${data.guests.bedrooms} bedrooms`
      : null,
    data?.guests?.beds ? `${data.guests.beds} beds` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const formattedPrice = Number.isFinite(price)
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: data?.pricing?.currency || "INR",
        maximumFractionDigits: 0,
      }).format(price)
    : null;

  return (
    <Card className="group relative w-full gap-0 overflow-hidden rounded-none border-0 bg-transparent p-0 shadow-none">
      <Link href={`/property/${data?._id}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gray-100">
          {data?.thumbnail?.secureUrl ? (
            <Image
              src={data.thumbnail.secureUrl}
              alt={title}
              loading="lazy"
              fill
              sizes="(max-width: 640px) 44vw, 220px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="grid h-full place-items-center text-sm text-gray-500">
              Photo unavailable
            </span>
          )}
        </div>

        <CardContent className="gap-0  px-1 py-2">
          <h3 className="m-0 line-clamp-1 text-sm font-semibold text-[#222222]">
            {title}
          </h3>

          {facts && (
            <p className="m-0 mt-0.5 line-clamp-1 text-xs text-muted-foreground">
              {facts}
            </p>
          )}
          <div className="m-0 mt-1 flex min-h-4 items-center justify-between gap-1 text-xs text-muted-foreground">
            {formattedPrice && (
              <p className="m-0">
                <span className="font-semibold text-[#222222]">
                  {formattedPrice}
                </span>{" "}
                per night
              </p>
            )}
            <PropertyRating
              rating={data?.rating}
              className="text-xs text-[#222222]"
            />
          </div>
        </CardContent>
      </Link>

      {rating >= 4.8 && ratingCount >= 5 && (
        <Badge className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-black shadow-sm hover:bg-white">
          Guest favourite
        </Badge>
      )}

      <FavoriteButton
        propertyId={data?._id}
        className="absolute right-3 top-3 z-10"
      />
    </Card>
  );
};

export default PropertyCard;
