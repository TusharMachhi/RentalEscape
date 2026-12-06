import clientApi from "@/lib/api/client";

export const createBooking = async (payload) =>
  (await clientApi.post("/bookings", payload)).data.data;
export const createPaymentOrder = async (bookingId) =>
  (await clientApi.post("/payments/orders", { bookingId })).data.data;
export const verifyPayment = async (payload) =>
  (await clientApi.post("/payments/verify", payload)).data.data;
export const getMyBookings = async (filters = {}) =>
  (await clientApi.get("/bookings/mine", { params: filters })).data.data;
export const getBooking = async (id) =>
  (await clientApi.get(`/bookings/${id}`)).data.data;
export const cancelBooking = async (id) =>
  (await clientApi.patch(`/bookings/${id}/cancel`)).data.data;
