import clientApi from "@/lib/api/client";

export async function searchProperties(filters, signal) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      params.set(key, String(value));
  });
  const response = await clientApi.get(
    `/property/getall-properties?${params}`,
    { signal },
  );
  return response.data.data;
}
