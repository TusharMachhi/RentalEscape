import clientApi from "@/lib/api/client";

export async function getPropertyCategories(signal) {
  const response = await clientApi.get("/category/getall-catergories", {
    signal,
  });
  return response.data.data || [];
}
