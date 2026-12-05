import clientApi from "@/lib/api/client";

export async function getPropertyAvailability(propertyId, { from, to, signal }) {
  const response = await clientApi.get(
    `/property/get-property/${propertyId}/availability`,
    { params: { from, to }, signal },
  );
  return response.data?.data?.unavailableDates ?? [];
}
