import { Suspense } from "react";
import PropertySearchResults from "@/features/properties/components/PropertySearchResults";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-screen-xl animate-pulse p-8">
          Loading stays…
        </div>
      }
    >
      <PropertySearchResults />
    </Suspense>
  );
}
