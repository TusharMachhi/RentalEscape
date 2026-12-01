import { getPropertyById, getCategory } from "@/services/property.service";
import PropertyGallery from "./PropertyGallery";
import Propertyguset from "./Propertyguset";
import PropertyBook from "./PropertyBook";

const PropertyDetail = async ({ params }) => {
  const { propertyId } = await params;

  const property = await getPropertyById(propertyId);
  const category = property.category
    ? await getCategory(property.category)
    : null;

  const maxGuest = property?.guests.maxGuests || "";
  const bedrooms = property?.guests.bedrooms || "";
  const bathrooms = property?.guests.bathrooms || "";
  const beds = property?.guests.beds || "";

  console.log(property);

  const images = [
    property.thumbnail?.secureUrl,
    ...(property.images || []).map((image) => image.secureUrl),
  ].filter(Boolean);

  return (
    <main className="mx-auto max-w-7xl py-4 px-16">
      <section className="py-4">
        <h1 className="text-2xl font-semibold">{property.title}</h1>
      </section>
      <PropertyGallery images={images} />
      <Propertyguset
        maxGuest={maxGuest}
        bedrooms={bedrooms}
        bathrooms={bathrooms}
        beds={beds}
        category={category}
        property={property}
      />
      <PropertyBook property={property} />
    </main>
  );
};

export default PropertyDetail;
