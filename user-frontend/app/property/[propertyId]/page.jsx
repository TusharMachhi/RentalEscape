import PropertyDetail from "@/features/properties/components/PropertyDetailPage";
import { Suspense } from "react";
import Skeleton from "@/features/properties/components/Skeleton";

const page = ({ params }) => {
  return (
    <>
      <Suspense fallback={<Skeleton />}>
        <PropertyDetail params={params} />
      </Suspense>
    </>
  );
};

export default page;
