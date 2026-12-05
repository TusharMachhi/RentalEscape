import Link from "next/link";
import PropertySectionSkeleton from "@/features/properties/components/PropertySectionSkeleton";
import PropertyCarousel from "@/features/properties/components/PropertyCarousel";

export default function PropertySection({
  id,
  title,
  subtitle,
  properties = [],
  isLoading,
  error,
  viewAllUrl,
}) {
  if (isLoading) return <PropertySectionSkeleton title={title} />;
  if (error)
    return (
      <section className="mx-auto w-[92%] py-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-gray-600" role="status">
          Could not load this section right now.
        </p>
      </section>
    );
  if (properties.length === 0) return null;

  return (
    <section id={id} className="mx-auto w-[92%] scroll-mt-6 overflow-hidden bg-white">
      <div className="flex items-end justify-between gap-4 py-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-[#222222] md:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 line-clamp-1 text-sm text-gray-500">
              {subtitle}
            </p>
          )}
        </div>
        <Link
          href={viewAllUrl}
          className="shrink-0 rounded-sm text-sm font-semibold text-[#222222] underline underline-offset-4 outline-offset-4 hover:text-gray-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#222222]"
        >
          View all
        </Link>
      </div>
      <PropertyCarousel title={title} properties={properties.slice(0, 10)} />
    </section>
  );
}
