import test from "node:test";
import assert from "node:assert/strict";
import { getHostEntry } from "../features/host/utils/hostEntry.mjs";

test("logged-out visitors are sent through login before onboarding", () => {
  assert.deepEqual(getHostEntry(null), {
    label: "Become a Host",
    destination: "login",
  });
});

test("a normal user can open the host application form", () => {
  assert.deepEqual(getHostEntry({ role: "user", roles: ["user"] }), {
    label: "Become a Host",
    destination: "apply",
  });
});

test("pending and currently submitting applications open the status page", () => {
  assert.equal(
    getHostEntry({ roles: ["user"], hostApplication: { status: "pending" } })
      .destination,
    "application",
  );
  assert.equal(
    getHostEntry({ roles: ["user"], hostApplication: { status: "submitting" } })
      .destination,
    "application",
  );
});

test("rejected applications open feedback and resubmission", () => {
  assert.deepEqual(
    getHostEntry({ roles: ["user"], hostApplication: { status: "rejected" } }),
    { label: "Review & resubmit", destination: "application" },
  );
});

test("an approved dual-role account keeps user access and gets the host dashboard action", () => {
  const user = {
    role: "user",
    roles: ["user", "host"],
    hostApplication: { status: "approved" },
  };
  assert.deepEqual(getHostEntry(user), {
    label: "Host Dashboard",
    destination: "dashboard",
  });
  assert.ok(user.roles.includes("user"));
});
