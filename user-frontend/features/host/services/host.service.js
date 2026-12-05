import clientApi from "@/lib/api/client";

const dataFrom = (response) => response.data?.data ?? null;

const hostService = {
  async getApplication(signal) {
    return dataFrom(
      await clientApi.get("/property/host-application/me", { signal }),
    );
  },
  async submitApplication(formData) {
    return dataFrom(
      await clientApi.post("/property/host-application", formData, {
        timeout: 300_000,
      }),
    );
  },
  async getDashboard(signal, params = {}) {
    const [userResponse, overviewResponse, reviewResponse] = await Promise.all([
      clientApi.get("/users/me", { signal }),
      clientApi.get("/host/dashboard/overview", { signal, params }),
      clientApi.get("/reviews/host", { signal, params: { page: 1, limit: 4 } }),
    ]);

    return {
      user: dataFrom(userResponse),
      overview: dataFrom(overviewResponse),
      reviews: dataFrom(reviewResponse)?.reviews ?? [],
    };
  },
  async updateBookingStatus(bookingId, status) {
    return dataFrom(
      await clientApi.patch(`/bookings/${bookingId}/host-status`, { status }),
    );
  },
  async respondToReview(reviewId, message) {
    return dataFrom(
      await clientApi.patch(`/reviews/${reviewId}/response`, { message }),
    );
  },
};

export default hostService;
