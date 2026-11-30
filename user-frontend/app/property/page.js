import Property from "@/components/property/Property";
import Skeleton from "@/components/property/Skeleton";
import Hero from "@/components/property/Hero";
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
