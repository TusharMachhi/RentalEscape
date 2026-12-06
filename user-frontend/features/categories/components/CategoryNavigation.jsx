"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCategoryIcon, LayoutGrid } from "@/features/categories/utils/categoryIcon.js";

export default function CategoryNavigation({
  categories = [],
  selectedCategory = "",
  onSelect,
  isLoading = false,
  isError = false,
}) {
  const listRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const entries = [{ name: "All", slug: "", Icon: LayoutGrid }, ...categories.map((category) => ({
    ...category,
    Icon: getCategoryIcon(category),
  }))];

  const updateControls = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setCanScrollLeft(list.scrollLeft > 1);
    setCanScrollRight(list.scrollWidth - list.clientWidth - list.scrollLeft > 1);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    updateControls();
    const observer = new ResizeObserver(updateControls);
    observer.observe(list);
    window.addEventListener("resize", updateControls);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateControls);
    };
  }, [categories.length, isLoading, updateControls]);

  const scroll = (direction) => {
    const list = listRef.current;
    if (!list) return;
    const item = list.querySelector("[data-category-item]");
    list.scrollBy({
      left: direction * (item?.getBoundingClientRect().width + 16 || list.clientWidth * 0.8),
      behavior: "smooth",
    });
  };

  return (
    <nav aria-label="Property categories" className="w-full">
      <div className="mb-3 flex min-h-10 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-[#222222] md:text-xl">
          Explore stays
        </h2>
        {(canScrollLeft || canScrollRight) && (
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Show previous categories"
              onClick={() => scroll(-1)}
              disabled={!canScrollLeft}
              className="grid size-9 place-items-center rounded-full border bg-white disabled:opacity-35"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Show more categories"
              onClick={() => scroll(1)}
              disabled={!canScrollRight}
              className="grid size-9 place-items-center rounded-full border bg-white disabled:opacity-35"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      {isError && (
        <p role="status" className="mb-2 text-sm text-gray-500">
          Categories are unavailable. You can still browse all properties.
        </p>
      )}
      <ul
        ref={listRef}
        onScroll={updateControls}
        className="flex snap-x gap-5 overflow-x-auto overscroll-x-contain px-0 scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {isLoading
          ? Array.from({ length: 7 }, (_, index) => (
              <li key={index} className="flex w-20 shrink-0 flex-col items-center gap-2 py-2">
                <span className="size-7 animate-pulse rounded-full bg-gray-200" />
                <span className="h-3 w-14 animate-pulse rounded bg-gray-200" />
              </li>
            ))
          : entries.map(({ name, slug, Icon }) => {
              const active = selectedCategory === slug;
              return (
                <li key={slug || "all"} data-category-item className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelect(slug)}
                    className={`flex min-w-16 flex-col items-center gap-2 border-b-2 px-2 pb-3 pt-2 text-xs font-semibold transition-colors ${active ? "border-[#222222] text-[#222222]" : "border-transparent text-gray-500 hover:border-gray-300 hover:text-[#222222]"}`}
                  >
                    <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    <span className="max-w-28 truncate">{name}</span>
                  </button>
                </li>
              );
            })}
      </ul>
    </nav>
  );
}
