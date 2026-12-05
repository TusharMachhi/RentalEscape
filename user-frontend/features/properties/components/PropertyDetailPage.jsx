import {
  getPropertyById,
  getCategory,
} from "@/features/properties/services/property.service";
import PropertyGallery from "./PropertyGallery";
import PropertyGuestDetails from "./PropertyGuestDetails";
import PropertyBook from "./PropertyBook";
import FavoriteButton from "@/features/favorites/components/FavoriteButton.jsx";
import PropertyReviews from "@/features/reviews/components/PropertyReviews.jsx";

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

  const images = [
    property.thumbnail?.secureUrl,
    ...(property.images || []).map((image) => image.secureUrl),
  ].filter(Boolean);

  return (
    <main className="mx-auto max-w-7xl px-4 py-4 sm:px-8 lg:px-16">
      <section className="flex items-center justify-between gap-4 py-4">
        <h1 className="text-2xl font-semibold">{property.title}</h1>
        <FavoriteButton propertyId={property._id} className="shrink-0" />
      </section>
      <PropertyGallery images={images} />
      <PropertyGuestDetails
        maxGuest={maxGuest}
        bedrooms={bedrooms}
        bathrooms={bathrooms}
        beds={beds}
        category={category}
        property={property}
      />
      <PropertyBook property={property} />
      <PropertyReviews propertyId={property._id} />
    </main>
  );
};

export default PropertyDetail;
