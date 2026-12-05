import Property from "@/features/properties/components/PropertySections";
import Skeleton from "@/features/properties/components/Skeleton";
import Hero from "@/features/properties/components/Hero";
import { Suspense } from "react";

const PropertyList = () => {
  return (
    <>
      <Suspense fallback={<Skeleton />}>
        <Hero />
      </Suspense>
      <Suspense fallback={<Skeleton />}>
        <Property />
      </Suspense>
    </>
  );
};
export default PropertyList;
