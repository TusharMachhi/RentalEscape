"use client";

import { Heart, LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useFavorite } from "@/features/favorites/hooks/useFavorites.js";

export default function FavoriteButton({ propertyId, className = "" }) {
  const router = useRouter();
  const pathname = usePathname();
  const favorite = useFavorite(propertyId);
  const label = favorite.isFavorite ? "Remove from favorites" : "Add to favorites";

  const handleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (favorite.isPending || favorite.isLoading) return;
    if (!favorite.userId) {
      const next = typeof window === "undefined"
        ? pathname || "/"
        : `${pathname || "/"}${window.location.search}`;
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    favorite.toggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!propertyId || favorite.isPending || favorite.isLoading}
      aria-label={favorite.isPending ? "Updating favorite" : label}
      aria-pressed={favorite.isFavorite}
      aria-busy={favorite.isPending || favorite.isLoading}
      title={label}
      className={`group grid size-10 place-items-center rounded-full bg-white/95 text-[#222222] shadow transition duration-200 hover:scale-105 hover:bg-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DA1249] disabled:cursor-wait disabled:opacity-70 ${className}`}
    >
      {favorite.isPending ? (
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          aria-hidden="true"
          className={`size-5 transition-[color,fill,transform] duration-200 group-active:scale-90 ${favorite.isFavorite ? "fill-[#DA1249] text-[#DA1249]" : "text-[#222222]"}`}
          strokeWidth={2}
        />
      )}
    </button>
  );
}
