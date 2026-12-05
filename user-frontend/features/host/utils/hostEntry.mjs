export function getHostEntry(user) {
  if (!user) return { label: "Become a Host", destination: "login" };

  const roles = user.roles || (user.role ? [user.role] : []);
  if (roles.includes("host"))
    return { label: "Host Dashboard", destination: "dashboard" };

  const status = user.hostApplication?.status;
  if (["pending", "submitting"].includes(status)) {
    return { label: "Application status", destination: "application" };
  }
  if (status === "rejected")
    return { label: "Review & resubmit", destination: "application" };

  return { label: "Become a Host", destination: "apply" };
}
