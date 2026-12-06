import { propertyRepo } from "../repositories/property.repo.js";
import { categoryRepo } from "../repositories/categoryRepo.js";
import { ApiError } from "../utils/ErorrClassAPi.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/middleware/cloudinary.js";
import propertyModel from "../models/property.model.js";
import Booking from "../models/booking.model.js";
import { bookingRepo } from "../repositories/booking.repo.js";
import fs from "node:fs/promises";
import pLimit from "p-limit";
import { randomUUID } from "node:crypto";
import { userRepo } from "../repositories/user.repo.js";
import { reviewRepo } from "../repositories/review.repo.js";
import { buildAmenityPatterns } from "../utils/amenitySearch.js";

const uploadImages = async (files, folder) => {
  const limit = pLimit(3);
  const outcomes = await Promise.allSettled(
    files.map((file) =>
      limit(() =>
        uploadToCloudinary({
          localPath: file.path,
          folder,
          resourceType: "image",
        }),
      ),
    ),
  );
  const assets = outcomes
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);
  const failed = outcomes.find((result) => result.status === "rejected");
  return { assets, error: failed?.reason };
};

export const propertyService = {
  createProperty: async (data) => {
    const thumbnail = data?.files?.["thumbnail"]
      ? data.files["thumbnail"][0]
      : null;

    const images = data?.files?.["images"] ? data.files["images"] : [];
    const uploaded = [];
    const temporaryFiles = [thumbnail, ...images].filter(Boolean);
    try {
      if (!thumbnail) throw new ApiError(400, "A cover photo is required");
      if (data.status === "pending" && images.length < 4) {
        throw new ApiError(400, "At least four gallery photos are required");
      }
      const cover = await uploadToCloudinary({
        localPath: thumbnail.path,
        folder: "escaperental/properties/thumbnails",
        resourceType: "image",
      });
      uploaded.push(cover);
      const imageResults = await uploadImages(
        images,
        "escaperental/properties/images",
      );
      uploaded.push(...imageResults.assets);
      if (imageResults.error) throw imageResults.error;
      const allImages = imageResults.assets;
      const urls = allImages.map((image) => ({
        secureUrl: image.secure_url,
        publicId: image.public_id,
      }));
      const thumbnailData = {
        publicId: cover.public_id,
        secureUrl: cover.secure_url,
      };

      const propertyData = {
        host: data?.userId.userId,
        category: data?.data.category,
        title: data?.data.title,
        description: data?.data.description,
        address: data?.data.address,
        city: data?.data.city,
        state: data?.data.state,
        country: data?.data.country,
        postalCode: data?.data.postalCode,
        location: data?.data.location,
        guests: data?.data.guests,
        amenities: data?.data.amenities,
        pricing: data?.data.pricing,
        bookingRules: data?.data.bookingRules,
        houseRules: data?.data.houseRules,
        checkIn: data?.data.checkIn,
        checkOut: data?.data.checkOut,
        cancellationPolicy: data?.data.cancellationPolicy,
        thumbnail: thumbnailData,
        images: urls,
        status: data.status || "draft",
      };

      return await propertyRepo.create(propertyData);
    } catch (error) {
      await Promise.all(
        uploaded.map((asset) =>
          deleteFromCloudinary(asset.public_id).catch(() => {}),
        ),
      );
      throw error;
    } finally {
      await Promise.all(
        temporaryFiles.map((file) => fs.unlink(file.path).catch(() => {})),
      );
    }
  },
  createHostApplication: async (userId, data, files) => {
    const user = await userRepo.claimHostApplication(userId);
    if (!user) {
      const current = await userRepo.findById(userId);
      if (current?.roles?.includes("host") || current?.role === "host")
        throw new ApiError(409, "This account is already an approved host");
      if (["pending", "submitting"].includes(current?.hostApplication?.status))
        throw new ApiError(
          409,
          "A host application is already awaiting review",
        );
      throw new ApiError(409, "This host application cannot be resubmitted");
    }
    const previousStatus = user.hostApplication?.reviewHistory?.length
      ? "rejected"
      : "not_started";
    let createdProperty;
    try {
      createdProperty = await propertyService.createProperty({
        data,
        userId: { userId },
        files,
        status: "pending",
      });
      const application = await userRepo.completeHostApplication(
        userId,
        createdProperty._id,
      );
      if (!application)
        throw new ApiError(409, "Could not finalize the host application");
      return {
        application: application.hostApplication,
        property: createdProperty,
      };
    } catch (error) {
      if (createdProperty) {
        await propertyRepo.deleteById(createdProperty._id).catch(() => {});
        const assets = [
          createdProperty.thumbnail?.publicId,
          ...(createdProperty.images || []).map((image) => image.publicId),
        ].filter(Boolean);
        await Promise.all(
          assets.map((publicId) =>
            deleteFromCloudinary(publicId).catch(() => {}),
          ),
        );
      }
      await userRepo.resetHostApplicationSubmission(userId, previousStatus);
      throw error;
    }
  },
  getHostApplication: async (userId) => {
    const user = await userRepo.findById(userId);
    if (!user) throw new ApiError(404, "User not found");
    if (!user.hostApplication) return { status: "not_started" };
    await user.populate({
      path: "hostApplication.property",
      select:
        "title status rejectionReason thumbnail images pricing city country",
    });
    return user.hostApplication;
  },
  listHostApplications: async ({ page, limit }) => {
    const [applications, total] = await Promise.all([
      userRepo.listHostApplications({ skip: (page - 1) * limit, limit }),
      userRepo.countHostApplications(),
    ]);
    return {
      applications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },
  getAllProperties: async (data) => {
    const page = Number(data.page) || 1;
    const limit = Math.min(20, Number(data.limit) || 20);
    const q = String(data.q || "").trim();
    const filter = { status: "approved" };
    if (data.category) {
      const category = await categoryRepo.findBySlug(data.category);
      if (!category) throw new ApiError(404, "Category not found");
      filter.category = category._id;
    }
    if (q) {
      const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["title", "city", "state", "country"].map((field) => ({
        [field]: { $regex: escapedQuery, $options: "i" },
      }));
    }
    if (data.minPrice !== undefined || data.maxPrice !== undefined) {
      filter["pricing.pricePerNight"] = {};
      if (data.currency) filter["pricing.currency"] = data.currency;
      if (data.minPrice !== undefined)
        filter["pricing.pricePerNight"].$gte = Number(data.minPrice);
      if (data.maxPrice !== undefined)
        filter["pricing.pricePerNight"].$lte = Number(data.maxPrice);
    }
    for (const [field, min, max] of [
      ["guests.maxGuests", data.minGuests, data.maxGuests],
      ["guests.bedrooms", data.minBedrooms, data.maxBedrooms],
      ["guests.beds", data.minBeds, data.maxBeds],
      ["guests.bathrooms", data.minBathrooms, data.maxBathrooms],
      ["rating.average", data.minRating, data.maxRating],
    ]) {
      if (min !== undefined || max !== undefined) {
        filter[field] = {};
        if (min !== undefined) filter[field].$gte = Number(min);
        if (max !== undefined) filter[field].$lte = Number(max);
      }
    }
    if (data.allowsPets === "true" || data.allowsPets === true)
      filter["guests.allowsPets"] = true;
    if (data.instantBooking === "true" || data.instantBooking === true)
      filter["bookingRules.instantBooking"] = true;
    const amenities = buildAmenityPatterns(data.amenities);
    if (amenities.length) filter.amenities = { $all: amenities };
    if (data.checkIn && data.checkOut) {
      const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
      const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);
      const nights = Math.ceil((checkOut - checkIn) / 86400000);
      const unavailablePropertyIds = await bookingRepo.findUnavailablePropertyIds(
        checkIn,
        checkOut,
      );
      if (unavailablePropertyIds.length)
        filter._id = { $nin: unavailablePropertyIds };
      filter.blockedDates = {
        $not: { $elemMatch: { $gte: data.checkIn, $lt: data.checkOut } },
      };
      filter["bookingRules.minimumNights"] = { $lte: nights };
      filter["bookingRules.maximumNights"] = { $gte: nights };
    }
    if (data.bbox) {
      const [west, south, east, north] = data.bbox.split(",").map(Number);
      filter.location = {
        $geoWithin: {
          $geometry: {
            type: "Polygon",
            coordinates: [
              [
                [west, south],
                [east, south],
                [east, north],
                [west, north],
                [west, south],
              ],
            ],
          },
        },
      };
    }
    const sorts = {
      recommended: { isFeatured: -1, "rating.average": -1, createdAt: -1 },
      newest: { createdAt: -1 },
      "price-low": { "pricing.pricePerNight": 1 },
      "price-high": { "pricing.pricePerNight": -1 },
      rating: { "rating.average": -1, createdAt: -1 },
    };
    const [total, properties] = await Promise.all([
      propertyRepo.countDocuments(filter),
      propertyRepo.searchPublic({
        filter,
        sort: sorts[data.sort] || sorts.recommended,
        skip: (page - 1) * limit,
        limit,
        textSearch: false,
      }),
    ]);
    const ratings = await reviewRepo.getRatingSummaries(properties);
    return {
      properties: properties.map((property) => ({
        ...property,
        rating: ratings.get(property._id.toString()) || {
          average: 0,
          count: 0,
        },
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },
  getPropertyById: async (data) => {
    const property = await propertyRepo.findById(data);
    if (!property || property.status !== "approved") {
      throw new ApiError(404, "this property does not exixst");
    }

    const ratings = await reviewRepo.getRatingSummaries([property._id]);
    return {
      ...property.toObject(),
      rating: ratings.get(property._id.toString()) || { average: 0, count: 0 },
    };
  },
  getRandomProperty: async () => {
    const property = await propertyRepo.getRandomProperty();
    console.log("property random", property);
    if (!property) {
      throw new ApiError(404, "property not found");
    }
    const ratings = await reviewRepo.getRatingSummaries([property._id]);
    return {
      ...property,
      rating: ratings.get(property._id.toString()) || { average: 0, count: 0 },
    };
  },
  getHostProperties: async (
    hostId,
    { page, limit, status, search, sort = "newest" },
  ) => {
    const filter = {
      host: hostId,
      ...(status ? { status } : {}),
      ...(search
        ? {
            title: {
              $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
              $options: "i",
            },
          }
        : {}),
    };
    const total = await propertyRepo.countDocuments(filter);
    const sorts = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      title: { title: 1 },
      "price-low": { "pricing.pricePerNight": 1 },
      "price-high": { "pricing.pricePerNight": -1 },
    };
    const properties = await propertyRepo.findForHost(hostId, {
      skip: (page - 1) * limit,
      limit,
      filter: {
        ...(status ? { status } : {}),
        ...(filter.title ? { title: filter.title } : {}),
      },
      sort: sorts[sort] || sorts.newest,
    });
    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },
  getAdminProperties: async ({
    page,
    limit,
    status,
    search,
    category,
    host,
  }) => {
    const filter = {
      ...(category ? { category } : {}),
      ...(host ? { host } : {}),
      ...(search
        ? {
            $or: ["title", "city", "country"].map((field) => ({
              [field]: {
                $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
              },
            })),
          }
        : {}),
      ...(status === "unapproved"
        ? { status: { $in: ["draft", "pending"] } }
        : status
          ? { status }
          : {}),
    };
    const total = await propertyRepo.countDocuments(filter);
    const properties = await propertyModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("host", "userName email roles hostApplication")
      .populate("category", "name")
      .lean();
    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },
  moderateProperty: async (
    propertyId,
    adminId,
    { status, rejectionReason },
  ) => {
    const property = await propertyRepo.findById(propertyId);
    if (!property) throw new ApiError(404, "Property not found");
    if (!["draft", "pending"].includes(property.status)) {
      throw new ApiError(
        409,
        "This property has already been reviewed or is not awaiting review",
      );
    }
    if (status === "rejected" && !rejectionReason?.trim()) {
      throw new ApiError(400, "A rejection reason is required");
    }
    const updated = await propertyRepo.moderatePending(propertyId, {
      status,
      approvedBy: status === "approved" ? adminId : null,
      approvedAt: status === "approved" ? new Date() : null,
      rejectionReason: status === "rejected" ? rejectionReason.trim() : null,
    });
    if (!updated)
      throw new ApiError(409, "This property has already been reviewed");
    const owner = await userRepo.findById(property.host);
    const application = owner?.hostApplication;
    if (
      application?.property?.toString() === propertyId &&
      application.status === "pending"
    ) {
      const reviewed = await userRepo.reviewHostApplication(
        owner._id,
        status,
        rejectionReason?.trim() || "",
        adminId,
      );
      if (!reviewed)
        throw new ApiError(409, "Host application was already reviewed");
    }
    return updated;
  },
  updateAdminListingStatus: async (propertyId, status) => {
    const property = await propertyRepo.findById(propertyId);
    if (!property) throw new ApiError(404, "Property not found");
    const allowed =
      (property.status === "approved" && status === "inactive") ||
      (property.status === "inactive" && status === "approved");
    if (!allowed)
      throw new ApiError(
        409,
        "Only approved listings can be paused, and only paused listings can be republished",
      );
    const updated = await propertyRepo.updateAdminListingStatus(
      propertyId,
      property.status,
      status,
    );
    if (!updated)
      throw new ApiError(
        409,
        "Listing status changed before this update could be saved",
      );
    return updated;
  },
  getHostProperty: async (id, hostId) => {
    const property = await propertyRepo.findOneForHost(id, hostId);
    if (!property) throw new ApiError(404, "Property not found");
    return property;
  },
  updateProperty: async (id, hostId, fields, files = {}) => {
    const property = await propertyRepo.findOneForHost(id, hostId);
    if (!property) throw new ApiError(404, "Property not found");
    if (["pending", "suspended", "inactive"].includes(property.status))
      throw new ApiError(
        409,
        "This property cannot be edited in its current status",
      );
    const update = { ...fields };
    const removeImageIds = fields.removeImages || [];
    const replaceImageIds = fields.replaceImageIds || [];
    const removed = new Set(removeImageIds);
    const replacements = new Set(replaceImageIds);
    const replacementFiles = files.replacementImages || [];
    const additionalFiles = files.images || [];
    delete update.removeImages;
    delete update.replaceImageIds;
    if (
      removed.size !== removeImageIds.length ||
      replacements.size !== replaceImageIds.length
    ) {
      throw new ApiError(400, "An image can only be changed once per save");
    }
    if (removeImageIds.some((publicId) => replacements.has(publicId))) {
      throw new ApiError(
        400,
        "An image cannot be replaced and removed in the same save",
      );
    }
    const existingIds = new Set(property.images.map((image) => image.publicId));
    if (
      [...removed, ...replacements].some(
        (publicId) => !existingIds.has(publicId),
      )
    ) {
      throw new ApiError(
        400,
        "One or more selected property images no longer exist",
      );
    }
    if (replaceImageIds.length !== replacementFiles.length) {
      throw new ApiError(
        400,
        "Each replacement image must identify the image it replaces",
      );
    }
    if (property.images.length - removed.size + additionalFiles.length > 10) {
      throw new ApiError(
        400,
        "A property can have no more than 10 gallery images",
      );
    }
    const removedDocs = property.images.filter((image) =>
      removed.has(image.publicId),
    );
    const replacedDocs = property.images.filter((image) =>
      replacements.has(image.publicId),
    );
    const newImages = [];
    const uploadedAssets = [];
    let newThumbnail;
    try {
      const imageResults = await uploadImages(
        [...replacementFiles, ...additionalFiles],
        "escaperental/properties/images",
      );
      uploadedAssets.push(...imageResults.assets);
      if (imageResults.error) throw imageResults.error;
      const replacementAssets = imageResults.assets.slice(
        0,
        replacementFiles.length,
      );
      const additionalAssets = imageResults.assets.slice(
        replacementFiles.length,
      );
      const replacementById = new Map(
        replaceImageIds.map((publicId, index) => [
          publicId,
          replacementAssets[index],
        ]),
      );
      newImages.push(
        ...additionalAssets.map((image) => ({
          publicId: image.public_id,
          secureUrl: image.secure_url,
        })),
      );
      if (files.thumbnail?.[0]) {
        newThumbnail = await uploadToCloudinary({
          localPath: files.thumbnail[0].path,
          folder: "escaperental/properties/thumbnails",
          resourceType: "image",
        });
        uploadedAssets.push(newThumbnail);
        update.thumbnail = {
          publicId: newThumbnail.public_id,
          secureUrl: newThumbnail.secure_url,
        };
      }
      update.images = [
        ...property.images
          .filter((image) => !removed.has(image.publicId))
          .map((image) => {
            const replacement = replacementById.get(image.publicId);
            return replacement
              ? {
                  publicId: replacement.public_id,
                  secureUrl: replacement.secure_url,
                }
              : image;
          }),
        ...newImages,
      ];
      update.status = "draft";
      update.approvedAt = null;
      update.approvedBy = null;
      update.rejectionReason = null;
      const saved = await propertyRepo.updateForHost(id, hostId, {
        $set: update,
      });
      if (!saved) throw new ApiError(404, "Property not found");
      await Promise.all(
        [...removedDocs, ...replacedDocs].map((image) =>
          deleteFromCloudinary(image.publicId).catch(() => {}),
        ),
      );
      if (update.thumbnail && property.thumbnail?.publicId)
        await deleteFromCloudinary(property.thumbnail.publicId).catch(() => {});
      return saved;
    } catch (error) {
      await Promise.all(
        uploadedAssets.map((asset) =>
          deleteFromCloudinary(asset.public_id).catch(() => {}),
        ),
      );
      throw error;
    }
  },
  deleteProperty: async (id, hostId) => {
    const property = await propertyRepo.findOneForHost(id, hostId);
    if (!property) throw new ApiError(404, "Property not found");
    const bookingCount = await Booking.countDocuments({ property: id });
    if (bookingCount)
      throw new ApiError(
        409,
        "Properties with booking history cannot be deleted",
      );
    await propertyRepo.deleteForHost(id, hostId);
    await Promise.all(
      [
        property.thumbnail?.publicId,
        ...(property.images || []).map((image) => image.publicId),
      ]
        .filter(Boolean)
        .map((publicId) => deleteFromCloudinary(publicId).catch(() => {})),
    );
  },
  submitPropertyForReview: async (id, hostId) => {
    const property = await propertyRepo.findOneForHost(id, hostId);
    if (!property) throw new ApiError(404, "Property not found");
    if (!["draft", "rejected"].includes(property.status))
      throw new ApiError(
        409,
        "Only draft or rejected listings can be submitted",
      );
    if (!property.thumbnail?.secureUrl || property.images.length < 1)
      throw new ApiError(
        400,
        "Add a cover photo and at least one property photo before submitting",
      );
    return propertyRepo.updateForHost(id, hostId, {
      $set: { status: "pending", rejectionReason: null },
    });
  },
  setHostListingStatus: async (id, hostId, status) => {
    const property = await propertyRepo.findOneForHost(id, hostId);
    if (!property) throw new ApiError(404, "Property not found");
    if (status === "inactive" && property.status !== "approved")
      throw new ApiError(409, "Only approved listings can be paused");
    if (status === "approved" && property.status !== "inactive")
      throw new ApiError(409, "Only paused listings can be republished");
    return propertyRepo.updateForHost(id, hostId, { $set: { status } });
  },
  updateHostAvailability: async (
    id,
    hostId,
    { blockDates = [], unblockDates = [] },
  ) => {
    const existing = await propertyRepo.findOneForHost(id, hostId);
    if (!existing) throw new ApiError(404, "Property not found");
    const lockToken = randomUUID();
    const locked = await propertyRepo.acquireBookingLock(id, lockToken);
    if (!locked)
      throw new ApiError(409, "Property is processing a booking; try again");
    try {
      const property = await propertyRepo.findOneForHost(id, hostId);
      if (!property) throw new ApiError(404, "Property not found");
      if (blockDates.length) {
        const requested = new Set(blockDates);
        const from = new Date(`${[...requested].sort()[0]}T00:00:00.000Z`);
        const last = [...requested].sort().at(-1);
        const to = new Date(Date.parse(`${last}T00:00:00.000Z`) + 86400000);
        const bookings = await bookingRepo.findOverlappingForProperty(
          id,
          from,
          to,
        );
        const occupied = bookings.some((booking) => {
          for (
            let night = booking.checkIn;
            night < booking.checkOut;
            night = new Date(night.getTime() + 86400000)
          ) {
            if (requested.has(night.toISOString().slice(0, 10))) return true;
          }
          return false;
        });
        if (occupied) throw new ApiError(409, "Booked dates cannot be blocked");
      }
      const dates = new Set(property.blockedDates || []);
      blockDates.forEach((date) => dates.add(date));
      unblockDates.forEach((date) => dates.delete(date));
      const updated = await propertyRepo.updateForHost(id, hostId, {
        $set: { blockedDates: [...dates].sort() },
      });
      return { blockedDates: updated.blockedDates };
    } finally {
      await propertyRepo.releaseBookingLock(id, lockToken);
    }
  },
};
