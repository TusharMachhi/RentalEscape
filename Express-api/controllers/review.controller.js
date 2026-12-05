import { ResponseApi } from "../utils/ResponseApi.js";
import { reviewService } from "../services/review.service.js";

export const createReview = async (req, res) => {
  const review = await reviewService.createReview(
    req.user.userId,
    req.validated.body,
  );
  res.status(201).json(new ResponseApi(201, "review created", review));
};

export const getPropertyReviews = async (req, res) => {
  const reviews = await reviewService.getPropertyReviews(
    req.params.propertyId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "property reviews fetched", reviews));
};

export const getPropertyRating = async (req, res) => {
  const rating = await reviewService.getPropertyRating(req.params.propertyId);
  res.status(200).json(new ResponseApi(200, "property rating fetched", rating));
};

export const getEligibleBookings = async (req, res) => {
  const bookings = await reviewService.getEligibleBookings(req.user.userId, req.params.propertyId);
  res.status(200).json(new ResponseApi(200, "review eligible bookings fetched", bookings));
};

export const getBookingReview = async (req, res) => {
  const result = await reviewService.getBookingReview(req.user.userId, req.params.bookingId);
  res.status(200).json(new ResponseApi(200, "booking review status fetched", result));
};

export const updateReview = async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.user.userId, req.validated.body);
  res.status(200).json(new ResponseApi(200, "review updated", review));
};

export const deleteReview = async (req, res) => {
  const result = await reviewService.deleteReview(req.params.id, req.user.userId);
  res.status(200).json(new ResponseApi(200, "review deleted", result));
};

export const getGuestReviews = async (req, res) => {
  const reviews = await reviewService.getGuestReviews(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "reviews fetched", reviews));
};

export const getHostReviews = async (req, res) => {
  const reviews = await reviewService.getHostReviews(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "host reviews fetched", reviews));
};

export const respondToReview = async (req, res) => {
  const review = await reviewService.respondToReview(
    req.params.id,
    req.user.userId,
    req.validated.body.message,
  );
  res.status(200).json(new ResponseApi(200, "review response saved", review));
};

export const moderateReview = async (req, res) => {
  const review = await reviewService.moderateReview(
    req.params.id,
    req.user.userId,
    req.validated.body.visibility,
  );
  res.status(200).json(new ResponseApi(200, "review moderated", review));
};

export const getAllReviews = async (req, res) => {
  const reviews = await reviewService.getAllReviews(req.validated.query);
  res.status(200).json(new ResponseApi(200, "reviews fetched", reviews));
};
