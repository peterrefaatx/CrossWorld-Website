/**
 * CrossWorld Unified SSO & Role-Based Auth Automated Test Suite
 * Tests:
 *  - Admin 2FA trigger on untrusted device & no bypass via /api/v1/team/login
 *  - Staff instant bcrypt password -> JWT login (no 2FA prompt)
 *  - Unauthenticated 401 blocks on /api/v1/team/sync and /api/v1/datacenter/workspace
 *  - Staff 403 block on Admin-only endpoints (/api/v1/auth/users, /api/v1/team/users POST)
 *  - Unified team roster returned from /api/v1/team/sync without password leaks
 * Run via: node scripts/test-sso-auth.mjs
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../backend/package.json", import.meta.url));
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "cw_sso_test_secret_not_prod";

const { database } = await import("../backend/db/database.js");
const { default: TeamPushSubscription } = await import("../backend/models/TeamPushSubscription.js");
const { default: authRoutes } = await import("../backend/routes/auth.js");
const { default: teamRoutes } = await import("../backend/routes/team.js");
const { default: datacenterRoutes } = await import("../backend/routes/datacenter.js");

const adminHash = await bcrypt.hash("AdminPass#2026!", 10);
const staffHash = await bcrypt.hash("StaffPass#2026!", 10);

const testAdmin = {
  id: 90001,
  email: "sso-admin@crossworld.test",
  password: adminHash,
  full_name: "SSO Admin QA",
  role: "admin",
  trusted_devices: [],
};
const testStaff = {
  id: 90002,
  email: "sso-staff@crossworld.test",
  password: staffHash,
  full_name: "SSO Staff QA",
  role: "staff",
  trusted_devices: [],
};

// Inject temporary mock stubs cleanly on memory without mutating disk data.json
const origFindByEmail = database.users.findByEmail;
const origFindById = database.users.findById;
const origFindAll = database.users.findAll;
const origUpdate = database.users.update;
const origPushUpsert = TeamPushSubscription.findOneAndUpdate;
const origPushDelete = TeamPushSubscription.deleteOne;

const pushSubsStore = new Map();
TeamPushSubscription.findOneAndUpdate = async (filter, doc) => {
  pushSubsStore.set(filter.endpoint, doc);
  return doc;
};
TeamPushSubscription.deleteOne = async (filter) => {
  pushSubsStore.delete(filter.endpoint);
  return { deletedCount: 1 };
};

const tempUsers = [testAdmin, testStaff];
database.users.findByEmail = async (em) =>
  tempUsers.find((u) => u.email === String(em).trim().toLowerCase()) || null;
database.users.findById = async (id) =>
  tempUsers.find((u) => String(u.id) === String(id)) || null;
database.users.findAll = async () => tempUsers;
database.users.update = async (id, patch) => {
  const idx = tempUsers.findIndex((u) => String(u.id) === String(id));
  if (idx === -1) return null;
  tempUsers[idx] = { ...tempUsers[idx], ...patch };
  return tempUsers[idx];
};

const app = express();
app.use(express.json());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/datacenter", datacenterRoutes);

const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const { port } = server.address();
const base = `http://127.0.0.1:${port}/api/v1`;

try {
  // 1. Unauthenticated access must fail with 401 across both team and datacenter APIs
  const rTeamNoAuth = await fetch(`${base}/team/sync`);
  assert.equal(rTeamNoAuth.status, 401, "Expected 401 on unauthenticated /team/sync");

  const rDcNoAuth = await fetch(`${base}/datacenter/workspace`);
  assert.equal(rDcNoAuth.status, 401, "Expected 401 on unauthenticated /datacenter/workspace");

  // 2. Admin login from untrusted device triggers 2FA (does NOT emit JWT)
  const rAdminLogin = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sso-admin@crossworld.test",
      password: "AdminPass#2026!",
      deviceId: "untrusted_dev_qa",
    }),
  });
  assert.equal(rAdminLogin.status, 200);
  const adminLoginJson = await rAdminLogin.json();
  assert.equal(adminLoginJson.status, "2fa_required");
  assert.equal(adminLoginJson.token, undefined, "JWT must NOT be issued before 2FA");

  // 3. Attempting to bypass Admin 2FA via legacy /team/login returns 403 2fa_required
  const rBypass = await fetch(`${base}/team/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sso-admin@crossworld.test",
      password: "AdminPass#2026!",
    }),
  });
  assert.equal(rBypass.status, 403, "Admin login via /team/login must NOT bypass 2FA");

  // 4. Staff login succeeds immediately via unified /auth/login without 2FA
  const rStaffLogin = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sso-staff@crossworld.test",
      password: "StaffPass#2026!",
    }),
  });
  assert.equal(rStaffLogin.status, 200);
  const staffJson = await rStaffLogin.json();
  assert.equal(staffJson.status, "success");
  assert.ok(staffJson.token, "Expected JWT token for staff user");
  assert.equal(staffJson.user.role, "staff");

  // 5. Staff JWT works across BOTH /team/sync and /datacenter/workspace (and never leaks passwords)
  const rSync = await fetch(`${base}/team/sync`, {
    headers: { Authorization: `Bearer ${staffJson.token}` },
  });
  assert.equal(rSync.status, 200);
  const syncJson = await rSync.json();
  assert.ok(syncJson.users.some((u) => u.email === "sso-admin@crossworld.test"));
  assert.ok(syncJson.users.some((u) => u.email === "sso-staff@crossworld.test"));
  syncJson.users.forEach((u) => {
    assert.equal(u.password, undefined, "Password hash leaked in unified /team/sync!");
  });

  const rDc = await fetch(`${base}/datacenter/workspace`, {
    headers: { Authorization: `Bearer ${staffJson.token}` },
  });
  assert.equal(rDc.status, 200);

  // 6. Staff JWT is strictly BLOCKED (403) from Admin-only user management endpoints
  const rStaffBlockedAuth = await fetch(`${base}/auth/users`, {
    headers: { Authorization: `Bearer ${staffJson.token}` },
  });
  assert.equal(rStaffBlockedAuth.status, 403, "Staff must be 403 blocked from GET /auth/users");

  const rStaffBlockedTeamUser = await fetch(`${base}/team/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${staffJson.token}`,
    },
    body: JSON.stringify({ email: "x@y.com", name: "X" }),
  });
  assert.equal(rStaffBlockedTeamUser.status, 403, "Staff must be 403 blocked from POST /team/users");

  // 7. Trusted-device Admin JWT grants access to /auth/users
  const adminToken = jwt.sign({ id: 90001, email: "sso-admin@crossworld.test", role: "admin", tokenVersion: 0 }, process.env.JWT_SECRET, { algorithm: "HS256" });
  const rAdminUsers = await fetch(`${base}/auth/users`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(rAdminUsers.status, 200);

  // 8. Push notification subscription is bound strictly to req.user.id (cannot spoof another user's userId)
  const rSub = await fetch(`${base}/team/notifications/subscribe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${staffJson.token}`,
    },
    body: JSON.stringify({
      userId: 90001, // Attacker tries to bind subscription to Admin's ID!
      subscription: { endpoint: "https://fcm.googleapis.com/fcm/send/qa-test-endpoint", keys: { p256dh: "k1", auth: "a1" } },
    }),
  });
  assert.equal(rSub.status, 200);
  const savedSub = pushSubsStore.get("https://fcm.googleapis.com/fcm/send/qa-test-endpoint");
  assert.ok(savedSub, "Push subscription should be saved");
  assert.equal(savedSub.userId, String(testStaff.id), "Push subscription must bind to authenticated req.user.id, not body userId");

  // 9. Password change bumps token_version and immediately revokes prior JWTs
  const rPwdChange = await fetch(`${base}/auth/change-password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${staffJson.token}`,
    },
    body: JSON.stringify({
      currentPassword: "StaffPass#2026!",
      newPassword: "StaffNew#2026!",
    }),
  });
  assert.equal(rPwdChange.status, 200, "Expected 200 on valid strong password change");

  const rAfterRevoke = await fetch(`${base}/team/sync`, {
    headers: { Authorization: `Bearer ${staffJson.token}` },
  });
  assert.equal(rAfterRevoke.status, 401, "Prior JWT must be rejected (401) after token_version bump");

  // 10. Repeated failed logins trigger persistent brute-force lockout without "N attempts remaining" leak
  for (let i = 0; i < 6; i++) {
    const rFail = await fetch(`${base}/team/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "sso-staff@crossworld.test", password: "WrongPassword#1" }),
    });
    const failJson = await rFail.json();
    assert.ok(!/attempts remaining/i.test(failJson.message || failJson.error || ""), "Login error must not leak exact attempts remaining");
    if (i === 5) {
      assert.equal(rFail.status, 429, "Expected 429 lockout after 5 failed /team/login attempts");
    }
  }

  console.log("ALL UNIFIED SSO, TOKEN REVOCATION, PUSH OWNERSHIP & BRUTE-FORCE TESTS PASSED (10 assertions).");
} finally {
  database.users.findByEmail = origFindByEmail;
  database.users.findById = origFindById;
  database.users.findAll = origFindAll;
  database.users.update = origUpdate;
  TeamPushSubscription.findOneAndUpdate = origPushUpsert;
  TeamPushSubscription.deleteOne = origPushDelete;
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
}
