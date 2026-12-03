import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs/promises";
import { ApiError } from "../ErorrClassAPi.js";
import { logger } from "../../config/logger.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadToCloudinary = async ({
  localPath,
  folder,
  resourceType = "auto",
}) => {
  if (!localPath) {
    throw new ApiError(400, "Local media file path is required");
  }

  if (!folder) {
    throw new ApiError(400, "Cloudinary folder is required");
  }

  const uploadStartedAt = Date.now();

  try {
    const file = await fs.stat(localPath);

    if (!file.isFile()) {
      throw new Error("The provided path is not a file");
    }

    logger.debug("Starting Cloudinary upload", {
      operation: "media_upload",
      provider: "cloudinary",
      localPath,
      folder,
      resourceType,
      fileSize: file.size,
      timeout: 120000,
    });

    const result = await cloudinary.uploader.upload(localPath, {
      resource_type: resourceType,
      folder,
      timeout: 120000,
    });

    logger.info("Cloudinary upload successful", {
      operation: "media_upload",
      provider: "cloudinary",
      publicId: result.public_id,
      resourceType: result.resource_type,
      format: result.format,
      bytes: result.bytes,
      durationMs: Date.now() - uploadStartedAt,
    });

    return result;
  } catch (error) {
    logger.error("Cloudinary upload failed", {
      operation: "media_upload",
      provider: "cloudinary",
      message: error.message,
      name: error.name,
      code: error.code,
      httpCode: error.http_code,
      cloudinaryError: error.error,
      response: error.response?.data,
      durationMs: Date.now() - uploadStartedAt,
      localPath,
      folder,
      resourceType,
      cloudNameConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
      apiKeyConfigured: Boolean(process.env.CLOUDINARY_API_KEY),
      apiSecretConfigured: Boolean(process.env.CLOUDINARY_API_SECRET),
      stack: error.stack,
    });

    throw new ApiError(500, "Failed to upload media to Cloudinary");
  } finally {
    try {
      await fs.unlink(localPath);

      logger.debug("Temporary media file deleted", {
        operation: "media_cleanup",
        localPath,
      });
    } catch (error) {
      if (error.code !== "ENOENT") {
        logger.warn("Failed to delete temporary media file", {
          operation: "media_cleanup",
          localPath,
          message: error.message,
          code: error.code,
        });
      }
    }
  }
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
};
