import { getPropertyById } from "@/services/property.service";
import PropertyGallery from "./PropertyGallery";

const PropertyDetail = async ({ params }) => {
  const { propertyId } = await params;

  const property = await getPropertyById(propertyId);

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
    </main>
  );
};

export default PropertyDetail;
