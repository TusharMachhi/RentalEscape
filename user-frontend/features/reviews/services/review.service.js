import api from "@/lib/api/client";

const dataOf = (response) => response.data?.data;

export const reviewService = {
  async list(propertyId, { page = 1, limit = 6, signal } = {}) {
    return dataOf(await api.get(`/reviews/property/${propertyId}`, { params: { page, limit }, signal }));
  },
  async stats(propertyId, signal) {
    return dataOf(await api.get(`/reviews/property/${propertyId}/stats`, { signal }));
  },
  async eligibleBookings(propertyId, signal) {
    return dataOf(await api.get(`/reviews/eligible/${propertyId}`, { signal }));
  },
  async bookingReview(bookingId, signal) {
    return dataOf(await api.get(`/reviews/booking/${bookingId}`, { signal }));
  },
  async create(payload) {
    return dataOf(await api.post("/reviews", payload));
  },
  async update(reviewId, payload) {
    return dataOf(await api.patch(`/reviews/${reviewId}`, payload));
  },
  async remove(reviewId) {
    return dataOf(await api.delete(`/reviews/${reviewId}`));
  },
};
