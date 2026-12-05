export default function PropertySectionSkeleton({ title }) {
  return (
    <section
      className="mx-auto w-[92%]"
      aria-busy="true"
      aria-label={`Loading ${title}`}
    >
      <h2 className="py-4 text-lg font-semibold text-[#222222] md:text-xl">
        {title}
      </h2>
      <div className="flex gap-3 overflow-hidden pb-4">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="w-[min(44vw,220px)] flex-none sm:w-[220px]"
          >
            <div className="aspect-square animate-pulse rounded-2xl bg-gray-100" />
            <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-gray-100" />
            <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </section>
  );
}
