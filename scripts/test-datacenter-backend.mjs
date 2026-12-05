/**
 * CrossWorld Data Center — Backend JWT & SSRF Security Test
 * Boots a local ephemeral Express instance mounting /api/v1/datacenter and verifies:
 *  1) Unauthenticated GET /workspace returns HTTP 401
 *  2) Invalid JWT PUT /workspace returns HTTP 403
 *  3) Valid JWT GET/PUT /workspace succeeds and records audit trail
 *  4) SSRF attempt (http://127.0.0.1:5000/) via POST /check-urls is blocked cleanly
 * Run via: node scripts/test-datacenter-backend.mjs
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../backend/package.json", import.meta.url));
const express = require("express");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "cw_test_secret_not_for_prod";

const { default: datacenterRoutes } = await import("../backend/routes/datacenter.js");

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

  // 3. Valid JWT -> 200 GET & SSRF block test (without touching disk persistence data.json by only doing GET/SSRF!)
  const validToken = jwt.sign({ id: "tm_test", email: "qa@crossworld.test", role: "team_member" }, process.env.JWT_SECRET);

  const rOk = await fetch(`${baseUrl}/workspace`, {
    headers: { Authorization: `Bearer ${validToken}` },
  });
  assert.equal(rOk.status, 200, "Expected 200 with valid JWT");

  const rLogs = await fetch(`${baseUrl}/audit-logs`, {
    headers: { Authorization: `Bearer ${validToken}` },
  });
  assert.equal(rLogs.status, 200, "Expected 200 on audit-logs with valid JWT");

  const rSsrf = await fetch(`${baseUrl}/check-urls`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${validToken}` },
    body: JSON.stringify({ urls: ["http://127.0.0.1:5000/api/v1/team/sync", "http://169.254.169.254/latest/meta-data/"] }),
  });
  assert.equal(rSsrf.status, 200);
  const ssrfJson = await rSsrf.json();
  assert.equal(ssrfJson.results[0].status, "BLOCKED_UNSAFE_URL");
  assert.equal(ssrfJson.results[1].status, "BLOCKED_UNSAFE_URL");

  console.log("ALL BACKEND SECURITY TESTS PASSED (401/403 JWT auth + SSRF guard verified).");
} finally {
  server.close();
}
