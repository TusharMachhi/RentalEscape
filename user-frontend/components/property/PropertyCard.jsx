"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PropertyCard = ({ data }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  const category = data?.category?.name ?? "Property";
  const city = data?.city ?? "";
  const title = `${category} in ${city}`;
  const price = (data?.pricing?.pricePerNight ?? 0) * 2;

  const handleFavorite = () => {
    setIsFavorite((previous) => !previous);
  };

  return (
    <Card className="group relative h-62 w-50 gap-0 overflow-hidden rounded-none border-0 bg-transparent p-0 shadow-none">
      <Link href={`/property/${data?._id}`} className="block">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
          <Image
            src={data?.thumbnail?.secureUrl}
            alt={title}
            loading="eager"
            fill
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 30vw, 16vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <CardContent className="gap-0  px-1 py-2">
          <h3 className="m-0 line-clamp-1 text-sm font-semibold text-[#222222]">
            {title}
          </h3>

          <div className="m-0 flex items-center gap-1 text-sm tracking-wide text-muted-foreground">
            <p className="m-0 text-xs">₹{price} for 2 nights.</p>
            <Star className="size-3.5 fill-current" />
            <span>4.5</span>
          </div>
        </CardContent>
      </Link>

      <Badge className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-black shadow-sm hover:bg-white">
        Guest favourite
      </Badge>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={isFavorite ? "Remove from favourites" : "Add to favourites"}
        aria-pressed={isFavorite}
        onClick={handleFavorite}
        className="absolute right-3 top-1 z-10 size-9 hover:bg-transparent"
      >
        <Heart
          className={`size-6 transition-colors ${
            isFavorite
              ? "fill-[#DA1249] text-[#DA1249]"
              : "fill-black/30 text-white"
          }`}
          strokeWidth={2}
        />
      </Button>
    </Card>
  );
};

export default PropertyCard;
