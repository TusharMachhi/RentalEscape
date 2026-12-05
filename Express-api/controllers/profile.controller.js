import { userServices } from "../services/user.service.js";
import { authService } from "../services/auth.service.js";
import { ResponseApi } from "../utils/ResponseApi.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { clearAuthCookies } from "../utils/authCookies.js";

export const getMyProfile = async (req, res) => {
  const user = await userServices.getUser(req.user.userId);
  res.status(200).json(new ResponseApi(200, "profile fetched", user));
};
export const updateMyProfile = async (req, res) => {
  const user = await userServices.updateProfile(req.user.userId, req.validated.body);
  res.status(200).json(new ResponseApi(200, "profile updated", user));
};
export const uploadMyAvatar = async (req, res) => {
  if (!req.file) throw new ApiError(400, "A profile image is required");
  await userServices.uploadUserProfile({ localPath: req.file.path, folder: `EscapeRental/user/${req.user.userId}/images`, resourceType: "image" }, req.user.userId);
  const user = await userServices.getUser(req.user.userId);
  res.status(200).json(new ResponseApi(200, "profile photo updated", user));
};
export const removeMyAvatar = async (req, res) => {
  const user = await userServices.removeProfileAvatar(req.user.userId);
  res.status(200).json(new ResponseApi(200, "profile photo removed", user));
};
export const requestEmailChange = async (req, res) => {
  await authService.requestEmailChange(req.user.userId, req.validated.body);
  res.status(200).json(new ResponseApi(200, "Check your new email address to verify the change"));
};
export const verifyEmailChange = async (req, res) => {
  await authService.verifyEmailChange(req.validated.body);
  clearAuthCookies(res, req);
  res.status(200).json(new ResponseApi(200, "Email updated. Sign in again with your new email."));
};
