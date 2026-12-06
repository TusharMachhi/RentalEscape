import { adminActivityRepo } from "../repositories/adminActivity.repo.js";
import {
  ApiFeatures,
  buildMongoFilter,
} from "../utils/middleware/ApiFeatures.js";

function getAction({ resource, method, body = {} }) {
  if (body.status) {
    return `${resource} ${body.status}`;
  }

  if (typeof body.active === "boolean") {
    return `${resource} ${body.active ? "activated" : "deactivated"}`;
  }

  if (body.visibility) {
    return `${resource} ${body.visibility}`;
  }

  if (method === "POST") {
    return `${resource} created`;
  }

  if (method === "DELETE") {
    return `${resource} deleted`;
  }

  if (method === "PATCH" || method === "PUT") {
    return `${resource} updated`;
  }

  return `${resource} ${method.toLowerCase()}`;
}

async function recordActivity({
  admin,
  resource,
  resourceId = null,
  method,
  body = {},
}) {
  const action = getAction({ resource, method, body });

  return adminActivityRepo.create({
    admin,
    action,
    resource,
    resourceId,
    method,
  });
}

async function getActivities(queryString) {
  const filter = buildMongoFilter(queryString);

  const { query, total } = await adminActivityRepo.list(filter);

  const features = new ApiFeatures(query, queryString, total);

  features.sort().fields().paginate();

  const items = await features.query;

  return {
    items,
    pagination: {
      ...features.pagination,
      page: Number(queryString.page) || 1,
      limit: Number(queryString.limit) || 10,
      total,
      totalPages: Math.ceil(total / (Number(queryString.limit) || 10)),
    },
  };
}

export const adminActivityService = {
  record: recordActivity,
  list: getActivities,
};
