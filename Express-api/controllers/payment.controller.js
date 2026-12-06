import { ResponseApi } from "../utils/ResponseApi.js";
import { paymentService } from "../services/payment.service.js";

export const createPaymentOrder = async (req, res) => {
  const result = await paymentService.createOrder(
    req.user.userId,
    req.validated.body.bookingId,
  );
  res.status(201).json(new ResponseApi(201, "payment order created", result));
};

export const verifyPayment = async (req, res) => {
  const payment = await paymentService.verifyCheckout(
    req.user.userId,
    req.validated.body,
  );
  res.status(200).json(new ResponseApi(200, "payment verified", payment));
};

export const paymentWebhook = async (req, res) => {
  const result = await paymentService.handleWebhook({
    rawBody: req.rawBody,
    signature: req.get("x-razorpay-signature"),
    event: req.body?.event,
    eventId: req.get("x-razorpay-event-id"),
  });
  res.status(200).json(new ResponseApi(200, "webhook received", result));
};

export const getMyPayments = async (req, res) => {
  const result = await paymentService.getMyPayments(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "payments fetched", result));
};

export const getAllPayments = async (req, res) => {
  const result = await paymentService.getAllPayments(req.validated.query);
  res.status(200).json(new ResponseApi(200, "payments fetched", result));
};
