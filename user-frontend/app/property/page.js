import PropertyBrowser from "@/features/properties/components/PropertyBrowser";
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
        <PropertyBrowser />
      </Suspense>
    </>
  );
};
export default PropertyList;
