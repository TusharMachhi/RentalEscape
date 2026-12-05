"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PropertyCard from "@/features/properties/components/PropertyCard";

export default function PropertyCarousel({ title, properties = [] }) {
  const listRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateControls = useCallback(() => {
    const list = listRef.current;
    if (!list) return;

    const maxScrollLeft = list.scrollWidth - list.clientWidth;
    setCanScrollLeft(list.scrollLeft > 1);
    setCanScrollRight(maxScrollLeft - list.scrollLeft > 1);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    updateControls();
    const resizeObserver = new ResizeObserver(updateControls);
    resizeObserver.observe(list);
    window.addEventListener("resize", updateControls);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateControls);
    };
  }, [properties.length, updateControls]);

  const scroll = (direction) => {
    const list = listRef.current;
    if (!list) return;

    const firstCard = list.querySelector("[data-carousel-card]");
    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : list.clientWidth * 0.8;

    list.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <div className="relative min-w-0">
      {canScrollLeft && (
        <button
          type="button"
          aria-label={`Scroll ${title} left`}
          onClick={() => scroll(-1)}
          className="absolute left-2 top-[42%] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white/95 text-[#222222] shadow-md transition hover:scale-105 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#222222] sm:left-3"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          aria-label={`Scroll ${title} right`}
          onClick={() => scroll(1)}
          className="absolute right-2 top-[42%] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-gray-200 bg-white/95 text-[#222222] shadow-md transition hover:scale-105 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#222222] sm:right-3"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      )}
      <div
        ref={listRef}
        onScroll={updateControls}
        aria-label={title}
        className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {properties.map((property) => (
          <div
            key={property._id}
            data-carousel-card
            className="w-[min(72vw,250px)] flex-none snap-start sm:w-[220px]"
          >
            <PropertyCard data={property} />
          </div>
        ))}
      </div>
    </div>
  );
}
