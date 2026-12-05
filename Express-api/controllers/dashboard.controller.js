import { ResponseApi } from "../utils/ResponseApi.js";
import { dashboardService } from "../services/dashboard.service.js";
import AdminActivity from "../models/adminActivity.model.js";

const send = (res, message, data) => res.status(200).json(new ResponseApi(200, message, data));
export const adminOverview = async (req, res) => send(res, "admin overview fetched", await dashboardService.adminOverview(req.validated.query));
export const adminRevenue = async (req, res) => send(res, "admin revenue fetched", await dashboardService.revenue(null, req.validated.query));
export const adminBookings = async (req, res) => send(res, "admin booking analytics fetched", await dashboardService.bookings(null, req.validated.query));
export const adminUsers = async (req, res) => send(res, "admin user analytics fetched", await dashboardService.adminUsers(req.validated.query));
export const adminProperties = async (req, res) => send(res, "admin property analytics fetched", await dashboardService.adminProperties());
export const adminOperations = async (req, res) => send(res, "admin operations fetched", await dashboardService.operations(req.validated.query));
export const adminActivity = async (req, res) => {
  const { page, limit } = req.validated.query;
  const [items, total] = await Promise.all([
    AdminActivity.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).populate("admin", "userName email").lean(),
    AdminActivity.countDocuments(),
  ]);
  send(res, "admin activity fetched", { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
};
export const hostOverview = async (req, res) => send(res, "host overview fetched", await dashboardService.hostOverview(req.user.userId, req.validated.query));
export const hostRevenue = async (req, res) => send(res, "host revenue fetched", await dashboardService.revenue(req.user.userId, req.validated.query));
export const hostBookings = async (req, res) => send(res, "host booking analytics fetched", await dashboardService.bookings(req.user.userId, req.validated.query));
export const hostProperties = async (req, res) => send(res, "host property analytics fetched", await dashboardService.hostProperties(req.user.userId, req.validated.query));
