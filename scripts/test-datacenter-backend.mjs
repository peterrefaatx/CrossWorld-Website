/**
 * CrossWorld Data Center — Backend JWT, RBAC, Concurrency & SSRF Security Test
 * Boots a local ephemeral Express instance mounting /api/v1/datacenter and verifies:
 *  1) Unauthenticated GET /workspace returns HTTP 401
 *  2) Invalid JWT PUT /workspace returns HTTP 403
 *  3) Unprivileged role ("viewer") returns HTTP 403
 *  4) Stale tokenVersion or deleted user returns HTTP 401
 *  5) Staff JWT GET/PUT /workspace succeeds, enforces optimistic 409 conflict, and staff is 403 on GET /audit-logs
 *  6) Admin JWT can read GET /audit-logs (200)
 *  7) SSRF attempts (127.0.0.1, [::1], 0.0.0.0, 10.0.0.1, 169.254.169.254) via POST /check-urls are blocked cleanly
 * Run via: node scripts/test-datacenter-backend.mjs
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../backend/package.json", import.meta.url));
const express = require("express");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "cw_test_secret_not_for_prod";

const { database } = await import("../backend/db/database.js");
const { default: datacenterRoutes } = await import("../backend/routes/datacenter.js");

const origFindById = database.users.findById;
const origGetWorkspace = database.datacenter.getWorkspace;
const origSaveWorkspace = database.datacenter.saveWorkspace;
const origGetAuditLogs = database.datacenter.getAuditLogs;

const mockUsers = [
  { id: "dc_staff", email: "staff@crossworld.test", role: "staff", token_version: 2 },
  { id: "dc_admin", email: "admin@crossworld.test", role: "admin", token_version: 0 },
  { id: "dc_viewer", email: "viewer@crossworld.test", role: "viewer", token_version: 0 },
];

let workspaceState = {
  savedIds: [],
  collections: [],
  recordNotes: {},
  version: 0,
  updatedAt: new Date().toISOString(),
};
const auditState = [{ timestamp: new Date().toISOString(), userEmail: "admin@crossworld.test", savedCount: 0 }];

database.users.findById = async (id) => mockUsers.find((u) => String(u.id) === String(id)) || null;
database.datacenter.getWorkspace = async () => workspaceState;
database.datacenter.saveWorkspace = async (payload = {}) => {
  const { expectedVersion, savedIds, collections, recordNotes } = payload;
  if (
    expectedVersion !== undefined &&
    expectedVersion !== null &&
    Number(expectedVersion) !== Number(workspaceState.version || 0)
  ) {
    const err = new Error("Workspace was modified by another team member");
    err.code = "VERSION_CONFLICT";
    err.statusCode = 409;
    err.current = workspaceState;
    throw err;
  }
  workspaceState = {
    ...workspaceState,
    savedIds: savedIds ?? workspaceState.savedIds,
    collections: collections ?? workspaceState.collections,
    recordNotes: recordNotes ?? workspaceState.recordNotes,
    version: Number(workspaceState.version || 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  return workspaceState;
};
database.datacenter.getAuditLogs = async () => auditState;

const app = express();
app.use(express.json());
app.use("/api/v1/datacenter", datacenterRoutes);

const server = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/api/v1/datacenter`;

try {
  // 1. No token -> 401
  const r401 = await fetch(`${baseUrl}/workspace`);
  assert.equal(r401.status, 401, "Expected 401 without JWT");

  // 2. Bad token -> 403
  const r403 = await fetch(`${baseUrl}/workspace`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer invalid.jwt.token" },
    body: JSON.stringify({ savedIds: ["deg_medicina"] }),
  });
  assert.equal(r403.status, 403, "Expected 403 with invalid JWT");

  // 3. Unprivileged viewer role -> 403
  const viewerToken = jwt.sign({ id: "dc_viewer", email: "viewer@crossworld.test", role: "viewer", tokenVersion: 0 }, process.env.JWT_SECRET, { algorithm: "HS256" });
  const rViewer = await fetch(`${baseUrl}/workspace`, { headers: { Authorization: `Bearer ${viewerToken}` } });
  assert.equal(rViewer.status, 403, "Expected 403 for unprivileged viewer role");

  // 4. Stale tokenVersion & deleted user -> 401
  const staleStaffToken = jwt.sign({ id: "dc_staff", email: "staff@crossworld.test", role: "staff", tokenVersion: 1 }, process.env.JWT_SECRET, { algorithm: "HS256" });
  const rStale = await fetch(`${baseUrl}/workspace`, { headers: { Authorization: `Bearer ${staleStaffToken}` } });
  assert.equal(rStale.status, 401, "Expected 401 for stale tokenVersion");

  const deletedToken = jwt.sign({ id: "deleted_user", email: "gone@crossworld.test", role: "admin", tokenVersion: 0 }, process.env.JWT_SECRET, { algorithm: "HS256" });
  const rDeleted = await fetch(`${baseUrl}/workspace`, { headers: { Authorization: `Bearer ${deletedToken}` } });
  assert.equal(rDeleted.status, 401, "Expected 401 for deleted user");

  // 5. Valid Staff JWT -> GET/PUT workspace, optimistic concurrency 409, and 403 on admin-only /audit-logs
  const staffToken = jwt.sign({ id: "dc_staff", email: "staff@crossworld.test", role: "staff", tokenVersion: 2 }, process.env.JWT_SECRET, { algorithm: "HS256" });
  const adminToken = jwt.sign({ id: "dc_admin", email: "admin@crossworld.test", role: "admin", tokenVersion: 0 }, process.env.JWT_SECRET, { algorithm: "HS256" });

  const rOk = await fetch(`${baseUrl}/workspace`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  });
  assert.equal(rOk.status, 200, "Expected 200 with valid staff JWT");

  const rPutOk = await fetch(`${baseUrl}/workspace`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
    body: JSON.stringify({ savedIds: ["deg_medicina"], collections: [], recordNotes: {}, expectedVersion: 0 }),
  });
  assert.equal(rPutOk.status, 200, "Expected 200 on versioned workspace update");

  const rConflict = await fetch(`${baseUrl}/workspace`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
    body: JSON.stringify({ savedIds: [], collections: [], recordNotes: {}, expectedVersion: 0 }),
  });
  assert.equal(rConflict.status, 409, "Expected 409 Conflict on stale expectedVersion");

  const rInvalidPayload = await fetch(`${baseUrl}/workspace`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
    body: JSON.stringify({ savedIds: "not-an-array" }),
  });
  assert.equal(rInvalidPayload.status, 400, "Expected 400 on malformed savedIds");

  const rLogsStaff = await fetch(`${baseUrl}/audit-logs`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  });
  assert.equal(rLogsStaff.status, 403, "Expected 403 on audit-logs for non-admin staff");

  // 6. Admin JWT -> 200 on /audit-logs
  const rLogsAdmin = await fetch(`${baseUrl}/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(rLogsAdmin.status, 200, "Expected 200 on audit-logs with admin JWT");

  // 7. Comprehensive SSRF guard checks (IPv4 loopback, bracketed IPv6 loopback, 0.0.0.0, RFC1918, cloud metadata)
  const ssrfTargets = [
    "http://127.0.0.1:5000/api/v1/team/sync",
    "http://[::1]:5000/api/v1/team/sync",
    "http://0.0.0.0:5000/",
    "http://10.0.0.1/admin",
    "http://169.254.169.254/latest/meta-data/",
  ];
  const rSsrf = await fetch(`${baseUrl}/check-urls`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${staffToken}` },
    body: JSON.stringify({ urls: ssrfTargets }),
  });
  assert.equal(rSsrf.status, 200);
  const ssrfJson = await rSsrf.json();
  ssrfTargets.forEach((target, idx) => {
    assert.equal(ssrfJson.results[idx].status, "BLOCKED_UNSAFE_URL", `Expected BLOCKED_UNSAFE_URL for ${target}`);
  });

  console.log("ALL BACKEND SECURITY TESTS PASSED (RBAC + token_version + 409 concurrency + IPv4/IPv6 SSRF verified).");
} finally {
  database.users.findById = origFindById;
  database.datacenter.getWorkspace = origGetWorkspace;
  database.datacenter.saveWorkspace = origSaveWorkspace;
  database.datacenter.getAuditLogs = origGetAuditLogs;
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
}
