"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CategoryNavigation({
  categories = [],
  isLoading = false,
  isError = false,
}) {
  const router = useRouter();
  const listRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("");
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
  }, [categories.length, isLoading, updateControls]);

  if (isLoading) {
    return (
      <nav aria-label="Property categories" className="mx-auto w-[92%]">
        <div className="mb-4 h-6 w-40 animate-pulse rounded bg-gray-100" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="w-[min(46vw,190px)] shrink-0 space-y-2">
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </nav>
    );
  }

  if (isError || categories.length === 0) return null;

  const selectCategory = (category) => {
    setActiveCategory(category.slug);
    const section = document.getElementById(`category-${category.slug}`);

    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    router.push(`/search?category=${encodeURIComponent(category.slug)}`);
  };

  const scroll = (direction) => {
    const list = listRef.current;
    const firstCard = list?.querySelector("[data-category-card]");
    if (!list) return;

    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : list.clientWidth * 0.8;
    list.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <nav aria-label="Property categories" className="mx-auto w-[92%]">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#222222] md:text-xl">
            Explore by category
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Find a stay that fits your escape.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Show previous categories"
            onClick={() => scroll(-1)}
            disabled={!canScrollLeft}
            className="grid size-11 place-items-center rounded-full border border-gray-200 bg-white text-[#222222] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button
            type="button"
            aria-label="Show more categories"
            onClick={() => scroll(1)}
            disabled={!canScrollRight}
            className="grid size-11 place-items-center rounded-full border border-gray-200 bg-white text-[#222222] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </div>
      </div>

      <ul
        ref={listRef}
        onScroll={updateControls}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-1 py-2 scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category, index) => {
          const isActive =
            category.slug === (activeCategory || categories[0]?.slug);

          return (
            <li
              key={category._id || category.slug}
              data-category-card
              className="w-[min(46vw,190px)] shrink-0 snap-start sm:w-47.5 lg:w-51.25"
            >
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => selectCategory(category)}
                className={`group block w-full rounded-2xl text-left transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_#DA1249] ${
                  isActive
                    ? "border-[3px] border-[#222222] overflow-hidden"
                    : "border-2 border-gray-200 hover:border-gray-500"
                }`}
              >
                <span className="relative block aspect-4/3 overflow-hidden rounded-[14px] bg-gray-100">
                  {category.image?.secureUrl ? (
                    <Image
                      src={category.image.secureUrl}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 46vw, 205px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="grid h-full place-items-center bg-linear-to-br from-rose-50 to-orange-100 text-4xl font-semibold text-rose-300">
                      {category.name?.slice(0, 1) || index + 1}
                    </span>
                  )}
                  <span className="absolute inset-0 bg-linear-to-t from-black/65 via-black/5 to-transparent" />
                  <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm font-semibold text-white drop-shadow-sm sm:text-base">
                    {category.name}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
