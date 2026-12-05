import { userServices } from "../services/user.service.js";
import { ResponseApi } from "../utils/ResponseApi.js";
import { logger } from "../config/logger.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import { setAuthCookies, clearAuthCookies, getAuthCookieNames } from "../utils/authCookies.js";
import { authService } from "../services/auth.service.js";

export const register = async (req, res) => {
  logger.info("start user register controller");
  const data = req.validated.body;

  const user = await userServices.register(data);

  logger.info("user created successfully", {
    userId: user._id,
  });

  return res
    .status(201)
    .json(new ResponseApi(201, "user created successfuly", user));
};

export const loginUser = async (req, res) => {
  logger.info("login user controller started");
  const data = req.validated.body;

  const { accessToken, refreshToken, user } =
    await userServices.loginUser(data);
  logger.info("user login successfully");

  setAuthCookies(res, { accessToken, refreshToken }, req);
  res.status(200).json(new ResponseApi(200, "user login successfully", user));
};

export const logoutUser = async (req, res) => {
  await userServices.logoutUser(req.user.userId);
  logger.info("logout user successfully");

  clearAuthCookies(res, req);
  res.status(200).json(new ResponseApi(200, "user logout successfully "));
};

export const refresAceeshToken = async (req, res) => {
  logger.info("refresh access token controller started");

  const refreshToken = req?.cookies?.[getAuthCookieNames(req).refresh];

  const data = await userServices.renewedAccessToken(refreshToken);

  setAuthCookies(res, data, req);
  res.status(200).json(new ResponseApi(200, "access token refreshed"));
};

export const getAllUser = async (req, res) => {
  const users = await userServices.getAllUser(req.validated.query);

  res
    .status(200)
    .json(new ResponseApi(200, "all user fetch successfully", users));
};

export const getAdminUser = async (req, res) => {
  const user = await userServices.getAdminUser(req.validated.params.id);
  res.status(200).json(new ResponseApi(200, "user details fetched", user));
};

export const updateAdminUser = async (req, res) => {
  const user = await userServices.updateAdminUser(req.validated.params.id, req.validated.body.active, req.user.userId);
  res.status(200).json(new ResponseApi(200, "user account updated", user));
};

export const uploadProfileImage = async (req, res) => {
  const user = req?.user;
  if (!req.file) throw new ApiError(400, "A profile image is required");
  await userServices.uploadUserProfile(
    {
      localPath: req.file.path,
      folder: `EscapeRental/user/${user?.userId}/images`,
      resourceType: "image",
    },
    user.userId,
  );

  return res
    .status(201)
    .json(new ResponseApi(201, "user profile uploaded successfully"));
};

export const getUserById = async (req, res) => {
  const { id } = req.params;
  const user = await userServices.getUser(id);

  res
    .status(200)
    .json(new ResponseApi(200, "fetch user data successfully", user));
};

export const getCurrentUser = async (req, res) => {
  const user = await userServices.getUser(req.user.userId);
  res.status(200).json(new ResponseApi(200, "current user fetched", user));
};

export const updateCurrentUser = async (req, res) => {
  const user = await userServices.updateProfile(req.user.userId, req.validated.body);
  res.status(200).json(new ResponseApi(200, "profile updated", user));
};

export const updateCurrentPassword = async (req, res) => {
  await authService.changePassword(req.user.userId, req.validated.body);
  clearAuthCookies(res, req);
  res.status(200).json(new ResponseApi(200, "password changed; sign in again"));
};

export const deleteUser = async (req, res) => {
  await userServices.deletUser(req?.user?.userId);
  logger.info("user account deactivated", { userId: req.user.userId });
  res.status(200).json(new ResponseApi(200, "user deleted successfully"));
};
