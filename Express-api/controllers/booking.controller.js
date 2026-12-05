import { ResponseApi } from "../utils/ResponseApi.js";
import { bookingService } from "../services/booking.service.js";

export const createBooking = async (req, res) => {
  const booking = await bookingService.createBooking(
    req.user.userId,
    req.validated.body,
  );
  res
    .status(201)
    .json(new ResponseApi(201, "booking created; payment is required", booking));
};

export const getMyBookings = async (req, res) => {
  const result = await bookingService.getGuestBookings(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "bookings fetched", result));
};

export const getHostBookings = async (req, res) => {
  const result = await bookingService.getHostBookings(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "host bookings fetched", result));
};

export const getAdminBookings = async (req, res) => {
  const result = await bookingService.getAdminBookings(req.validated.query);
  res.status(200).json(new ResponseApi(200, "admin bookings fetched", result));
};

export const getBooking = async (req, res) => {
  const booking = await bookingService.getBooking(req.params.id, req.user);
  res.status(200).json(new ResponseApi(200, "booking fetched", booking));
};

export const cancelBooking = async (req, res) => {
  const booking = await bookingService.cancelBooking(
    req.params.id,
    req.user.userId,
  );
  res.status(200).json(new ResponseApi(200, "booking cancelled", booking));
};

export const updateHostBooking = async (req, res) => {
  const booking = await bookingService.updateHostBooking(
    req.params.id,
    req.user.userId,
    req.validated.body.status,
  );
  res.status(200).json(new ResponseApi(200, "booking updated", booking));
};
