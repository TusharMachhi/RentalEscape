import { authService } from "../services/auth.service.js";
import { userServices } from "../services/user.service.js";
import { ResponseApi } from "../utils/ResponseApi.js";
import { clearAuthCookies } from "../utils/authCookies.js";

export const forgotPassword = async (req, res) => {
  await authService.requestPasswordReset(req.validated.body.email);
  res
    .status(200)
    .json(
      new ResponseApi(
        200,
        "If an account matches that email, a reset link will be sent shortly",
      ),
    );
};
export const resetPassword = async (req, res) => {
  await authService.resetPassword(req.validated.body);
  clearAuthCookies(res, req);
  res
    .status(200)
    .json(
      new ResponseApi(200, "Password changed. Sign in with your new password."),
    );
};
export const changePassword = async (req, res) => {
  await authService.changePassword(req.user.userId, req.validated.body);
  clearAuthCookies(res, req);
  res
    .status(200)
    .json(new ResponseApi(200, "Password changed. Sign in again."));
};
export const logoutAllSessions = async (req, res) => {
  await userServices.logoutUser(req.user.userId);
  clearAuthCookies(res, req);
  res
    .status(200)
    .json(new ResponseApi(200, "All sessions have been signed out"));
};
