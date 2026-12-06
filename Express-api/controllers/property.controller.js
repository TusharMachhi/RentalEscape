import { propertyService } from "../services/property.service.js";
import { ResponseApi } from "../utils/ResponseApi.js";
import { bookingAvailabilityService } from "../services/bookingAvailability.js";

export const createProperty = async (req, res) => {
  const data = req?.validated?.body;
  const userId = req?.user;
  const files = req?.files;
  const propertyData = {
    data,
    userId,
    files,
  };

  await propertyService.createProperty(propertyData);

  res.status(201).json(new ResponseApi(201, "property created successfully"));
};

export const createHostApplication = async (req, res) => {
  const result = await propertyService.createHostApplication(
    req.user.userId,
    req.validated.body,
    req.files || {},
  );
  res
    .status(201)
    .json(
      new ResponseApi(201, "host application submitted for review", result),
    );
};

export const getMyHostApplication = async (req, res) => {
  const result = await propertyService.getHostApplication(req.user.userId);
  res
    .status(200)
    .json(new ResponseApi(200, "host application fetched", result));
};

export const getHostApplications = async (req, res) => {
  const result = await propertyService.listHostApplications(
    req.validated.query,
  );
  res
    .status(200)
    .json(new ResponseApi(200, "host applications fetched", result));
};

export const getAllProperties = async (req, res) => {
  const query = req.validated.query;

  const properties = await propertyService.getAllProperties(query);

  res
    .status(200)
    .json(
      new ResponseApi(200, "all properties fetch successfully", properties),
    );
};

export const getPropertyById = async (req, res) => {
  const id = req.params.id;
  console.log(id);

  const user = await propertyService.getPropertyById(id);

  res
    .status(200)
    .json(new ResponseApi(200, "fetch property successfully", user));
};

export const getRandomProperty = async (req, res) => {
  const property = await propertyService.getRandomProperty();
  res
    .status(200)
    .json(new ResponseApi(200, "fetch random property successfully", property));
};

export const getPropertyAvailability = async (req, res) => {
  const { id } = req.validated.params;
  const { from, to } = req.validated.query;
  const availability = await bookingAvailabilityService.getUnavailableDates({
    propertyId: id,
    from,
    to,
  });

  res
    .status(200)
    .json(
      new ResponseApi(200, "property availability fetched successfully", {
        unavailableDates: availability.unavailableDates,
      }),
    );
};

export const getHostPropertyAvailability = async (req, res) => {
  const { id } = req.validated.params;
  const { from, to } = req.validated.query;
  await propertyService.getHostProperty(id, req.user.userId);
  const availability = await bookingAvailabilityService.getUnavailableDates({
    propertyId: id,
    from,
    to,
  });
  res
    .status(200)
    .json(
      new ResponseApi(200, "host property availability fetched", availability),
    );
};

export const getHostProperties = async (req, res) => {
  const result = await propertyService.getHostProperties(
    req.user.userId,
    req.validated.query,
  );
  res.status(200).json(new ResponseApi(200, "host properties fetched", result));
};

export const getAdminProperties = async (req, res) => {
  const result = await propertyService.getAdminProperties(req.validated.query);
  res
    .status(200)
    .json(new ResponseApi(200, "admin properties fetched", result));
};

export const moderateProperty = async (req, res) => {
  const property = await propertyService.moderateProperty(
    req.params.id,
    req.user.userId,
    req.validated.body,
  );
  res
    .status(200)
    .json(new ResponseApi(200, "property status updated", property));
};

export const updateAdminListingStatus = async (req, res) => {
  const property = await propertyService.updateAdminListingStatus(
    req.validated.params.id,
    req.validated.body.status,
  );
  res
    .status(200)
    .json(new ResponseApi(200, "admin listing status updated", property));
};


export const getHostProperty = async (req, res) => {
  const property = await propertyService.getHostProperty(
    req.validated.params.id,
    req.user.userId,
  );
  res.status(200).json(new ResponseApi(200, "host property fetched", property));
};
export const updateHostProperty = async (req, res) => {
  const property = await propertyService.updateProperty(
    req.validated.params.id,
    req.user.userId,
    req.validated.body,
    req.files || {},
  );
  res
    .status(200)
    .json(
      new ResponseApi(
        200,
        "property updated; submit it for review when ready",
        property,
      ),
    );
};
export const deleteHostProperty = async (req, res) => {
  await propertyService.deleteProperty(
    req.validated.params.id,
    req.user.userId,
  );
  res.status(200).json(new ResponseApi(200, "property deleted"));
};
export const submitHostProperty = async (req, res) => {
  const property = await propertyService.submitPropertyForReview(
    req.validated.params.id,
    req.user.userId,
  );
  res
    .status(200)
    .json(new ResponseApi(200, "property submitted for review", property));
};
export const updateHostAvailability = async (req, res) => {
  const result = await propertyService.updateHostAvailability(
    req.validated.params.id,
    req.user.userId,
    req.validated.body,
  );
  res.status(200).json(new ResponseApi(200, "availability updated", result));
};
export const setHostListingStatus = async (req, res) => {
  const property = await propertyService.setHostListingStatus(
    req.validated.params.id,
    req.user.userId,
    req.validated.body.status,
  );
  res
    .status(200)
    .json(new ResponseApi(200, "listing status updated", property));
};
