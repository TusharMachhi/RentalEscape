import { getAllProperties } from "@/services/property.service";
import PropertyCard from "./PropertyCard";

const Property = async () => {
  const data = await getAllProperties();

  return (
    <section className="w-[92%] mx-auto overflow-hidden relative  bg-white">
      <p className="py-4 text-xl font-semibold tracking-normal text-[#222222]">
        Top ten Villas
      </p>

      <div className="flex w-full gap-3 overflow-x-auto pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden">
        {data?.properties?.map((property) => (
          <div key={property._id} className="flex-none">
            <PropertyCard data={property} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Property;
