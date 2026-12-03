import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { ApiError } from "../ErorrClassAPi.js";
import fsPromises from "node:fs/promises";

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    if (!fs.existsSync("./uploads")) fs.mkdirSync("./uploads", { recursive: true });
    cb(null, "./uploads");
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

export const uploadfile = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 11 },
  fileFilter(_req, file, cb) {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.mimetype)) {
      return cb(new ApiError(400, "Only JPEG, PNG, WebP, and AVIF images are allowed"));
    }
    cb(null, true);
  },
});

export const isSupportedImageSignature = (mimeType, signature) => {
  if (mimeType === "image/jpeg") return signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff;
  if (mimeType === "image/png") return signature.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimeType === "image/webp") return signature.toString("ascii", 0, 4) === "RIFF" && signature.toString("ascii", 8, 12) === "WEBP";
  if (mimeType === "image/avif") {
    return signature.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(signature.toString("ascii", 8, 12));
  }
  return false;
};

export const cleanupUploadedFiles = (req, res, next) => {
  res.once("finish", () => {
    const files = [...Object.values(req.files || {}).flat(), ...(req.file ? [req.file] : [])];
    for (const file of files) fsPromises.unlink(file.path).catch(() => {});
  });
  next();
};

export const verifyUploadedImages = async (req, res, next) => {
  const files = [...Object.values(req.files || {}).flat(), ...(req.file ? [req.file] : [])];
  try {
    for (const file of files) {
      const handle = await fsPromises.open(file.path, "r");
      const signature = Buffer.alloc(12);
      try { await handle.read(signature, 0, signature.length, 0); } finally { await handle.close(); }
      const valid = isSupportedImageSignature(file.mimetype, signature);
      if (!valid) throw new ApiError(400, "Uploaded file contents do not match a supported image type");
    }
    next();
  } catch (error) { next(error); }
};
