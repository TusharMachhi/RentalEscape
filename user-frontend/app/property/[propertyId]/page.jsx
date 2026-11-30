import PropertyDetail from "@/components/property/PropertDetailPage";
import { Suspense } from "react";
import Skeleton from "@/components/property/Skeleton";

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
