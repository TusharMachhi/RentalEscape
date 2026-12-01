import api from "@/lib/axiosServerApi";

const getAllProperties = async () => {
  const res = await api.get(
    "/property/getall-properties?category=villa&populate=category",
  );

  return res?.data?.data ?? null;
};

const getPropertyById = async (id) => {
  const res = await api.get(`/property/get-property/${id}`);

  return res?.data?.data ?? null;
};

const getRandomProperty = async () => {
  const res = await api.get(`/property/get-property-random`);

  return res?.data?.data ?? null;
};

const getCategory = async (id) => {
  const res = await api.get(`/category/get-category/${id}`);
  return res?.data?.data ?? null;
};

export { getAllProperties, getPropertyById, getRandomProperty, getCategory };
