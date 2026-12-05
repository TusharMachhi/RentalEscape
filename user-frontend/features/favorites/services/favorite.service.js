import clientApi from "@/lib/api/client";

const unwrap = (response) => response.data?.data ?? null;

const favoriteService = {
  async getIds(signal) {
    const data = unwrap(await clientApi.get("/favorites/ids", { signal }));
    return data?.ids || [];
  },
  async getList({ page = 1, limit = 12, signal } = {}) {
    return unwrap(
      await clientApi.get("/favorites", { params: { page, limit }, signal }),
    );
  },
  async add(propertyId) {
    return unwrap(await clientApi.post(`/favorites/${propertyId}`));
  },
  async remove(propertyId) {
    return unwrap(await clientApi.delete(`/favorites/${propertyId}`));
  },
};

export default favoriteService;
