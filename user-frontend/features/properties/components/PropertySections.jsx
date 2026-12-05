"use client";

import { usePropertyCategories } from "@/features/categories/hooks/usePropertyCategories";
import { useCategoryProperties } from "@/features/properties/hooks/useCategoryProperties";
import PropertySection from "@/features/properties/components/PropertySection";
import CategoryNavigation from "@/features/categories/components/CategoryNavigation";

const CATEGORY_SECTION_LABELS = new Map([
  ["villa", "Villas"],
  ["apartment", "Apartments"],
  ["house", "Houses"],
  ["cottage", "Cottages"],
  ["cabbin", "Cabins"],
  ["beach house", "Beach Houses"],
  ["tree house", "Tree Houses"],
  ["resort", "Resorts"],
  ["guest house", "Guest Houses"],
  ["luxury home", "Luxury Homes"],
  ["lakefront", "Lakefront Properties"],
]);

export default function Property() {
  const categoriesQuery = usePropertyCategories();
  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : [];

  return (
    <div className="space-y-7 py-2 md:space-y-10">
      <CategoryNavigation
        categories={categories}
        isLoading={categoriesQuery.isPending}
        isError={categoriesQuery.isError}
      />
      {categoriesQuery.isError && (
        <div className="mx-auto w-[92%]" role="status">
          <p className="py-3 text-sm text-gray-600">
            Property categories are temporarily unavailable.
          </p>
        </div>
      )}
      {categories.map((category) => (
        <CategorySection
          key={category._id || category.slug}
          category={category}
        />
      ))}
    </div>
  );
}

function CategorySection({ category }) {
  const slug = category.slug;
  const query = useCategoryProperties(slug);
  if (!slug) return null;
  const properties = query.data?.properties || [];
  if (!query.isPending && !query.isError && properties.length === 0) return null;

  return (
    <div id={`category-${slug}`} className="scroll-mt-6">
      <PropertySection
        title={`Top 10 ${getCategorySectionLabel(category.name || "Property")}`}
        properties={properties}
        isLoading={query.isPending}
        error={query.isError}
        viewAllUrl={`/search?category=${encodeURIComponent(slug)}`}
      />
    </div>
  );
}

function getCategorySectionLabel(value) {
  const normalized = value.trim().toLowerCase();
  if (CATEGORY_SECTION_LABELS.has(normalized))
    return CATEGORY_SECTION_LABELS.get(normalized);

  return pluralize(value);
}

function pluralize(value) {
  if (/s$/i.test(value)) return value;
  if (/[^aeiou]y$/i.test(value)) return `${value.slice(0, -1)}ies`;
  return `${value}s`;
}
