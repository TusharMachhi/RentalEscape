import { adminActivityRepo } from "../repositories/adminActivity.repo.js";

const actionFor = ({ resource, method, body = {} }) => {
  const outcome = body.status ||
    (typeof body.active === "boolean"
      ? body.active ? "activated" : "deactivated"
      : body.visibility || "");
  const verb = method === "POST"
    ? "created"
    : method === "DELETE"
      ? "deleted"
      : method === "PATCH"
        ? "updated"
        : method.toLowerCase();
  return `${resource} ${outcome || verb}`;
};

export const adminActivityService = {
  record: ({ admin, resource, resourceId = null, method, body }) =>
    adminActivityRepo.create({
      admin,
      action: actionFor({ resource, method, body }),
      resource,
      resourceId,
      method,
    }),

  list: async ({ page, limit }) => {
    const { items, total } = await adminActivityRepo.list({ page, limit });
    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },
};
