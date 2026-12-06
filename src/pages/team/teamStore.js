import { useState, useEffect } from "react";
import { toast } from "sonner";
import { logger } from "@/lib/logger";
import { clearWorkspaceClientStorage } from "@/api/apiClient";

/**
 * Dynamically resolves backend API base URL across local and production environments
 */
export const getApiUrl = () => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Local development
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
    }
    // Deployed production environment
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
      return envUrl.replace(/\/$/, "");
    }
    return "https://crossworld-backend.onrender.com/api";
  }
  return (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
};

export const getTeamAuthToken = () => {
  try {
    return localStorage.getItem("auth_token") || localStorage.getItem("cw_team_jwt") || null;
  } catch {
    return null;
  }
};

const teamFetch = (url, options = {}) => {
  const token = getTeamAuthToken();
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return window.fetch(url, { ...options, headers });
};

// Cross-tab real-time event broadcaster
const syncChannel =
  typeof window !== "undefined" && typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("cw_team_sync_channel")
    : null;

if (syncChannel) {
  syncChannel.onmessage = (event) => {
    if (event?.data?.type === "SYNC") {
      teamStore.syncWithBackend();
    }
  };
}

export const broadcastChange = () => {
  try {
    if (syncChannel) {
      syncChannel.postMessage({ type: "SYNC", ts: Date.now() });
    }
  } catch {}
};

// Active administrator accounts for CrossWorld Team Portal (loaded dynamically from server/local store)
export const INITIAL_ACCOUNTS = [];

// Permanently purged legacy mock accounts
const PURGED_ACCOUNT_IDS = new Set(["tm_2", "tm_3", "tm_4"]);

// Persistent storage keys (v6 fresh store)
const STORAGE_USERS_KEY = "cw_team_users_v6";
const STORAGE_CLIENTS_KEY = "cw_team_clients_v6";
const STORAGE_TASKS_KEY = "cw_team_tasks_v6";
const STORAGE_PROGRAMS_KEY = "cw_team_programs_v6";
const STORAGE_AUTH_SESSION = "cw_team_auth_session_v6";
const STORAGE_DELETED_IDS_KEY = "cw_team_deleted_ids_v1";
const STORAGE_DELETED_CHECKLIST_KEY = "cw_team_deleted_checklist_ids_v1";
const STORAGE_INITIALIZED_KEY = "cw_team_store_initialized_v3";
const STORAGE_OUTBOX_KEY = "cw_team_outbox_v1";

// In-memory module cache for referential stability (prevents React re-render cascades and JSON.parse churn)
let cachedUsers = null;
let cachedClients = null;
let cachedTasks = null;
let cachedPrograms = null;
let cachedCurrentUser = null;

// Local mutation tracking to prevent stale server sync responses from overwriting fresh local actions
const pendingTaskMutations = new Map(); // taskId -> { timestamp: number, task: object }
const pendingClientMutations = new Map(); // clientId -> { timestamp: number, client: object }
const taskSaveTimers = new Map(); // taskId -> timerId (debounced backend PUT dispatch)
const inFlightMutationAborts = new Map(); // dedupKey -> AbortController
const MUTATION_GRACE_PERIOD_MS = 25000;
const MAX_OUTBOX_RETRIES = 4;

function readOutbox() {
  try {
    const raw = localStorage.getItem(STORAGE_OUTBOX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let outboxQueue = typeof window !== "undefined" ? readOutbox() : [];
let syncStatusState = {
  state:
    typeof window === "undefined"
      ? "idle"
      : !getTeamAuthToken()
      ? "local_only"
      : !navigator.onLine
      ? "offline"
      : outboxQueue.length > 0
      ? "pending"
      : "idle",
  pendingCount: outboxQueue.length,
  lastError: null,
  httpStatus: null,
  lastSyncedAt: null,
};
let outboxRetryTimer = null;
let isFlushingOutbox = false;

function persistOutbox(nextQueue) {
  outboxQueue = nextQueue;
  try {
    if (nextQueue.length === 0) {
      localStorage.removeItem(STORAGE_OUTBOX_KEY);
    } else {
      localStorage.setItem(STORAGE_OUTBOX_KEY, JSON.stringify(nextQueue));
    }
  } catch (e) {
    logger.warn("Team outbox storage warning:", e?.message);
  }
}

function setSyncStatus(patch) {
  const next = {
    ...syncStatusState,
    ...patch,
    pendingCount: outboxQueue.length,
  };
  if (
    next.state === syncStatusState.state &&
    next.pendingCount === syncStatusState.pendingCount &&
    next.lastError === syncStatusState.lastError &&
    next.httpStatus === syncStatusState.httpStatus &&
    next.lastSyncedAt === syncStatusState.lastSyncedAt
  ) {
    return;
  }
  syncStatusState = next;
  notifyListeners();
}

export const getDeletedIds = () => {
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_IDS_KEY);
    return raw ? new Set(JSON.parse(raw).map(String)) : new Set();
  } catch {
    return new Set();
  }
};

export const recordDeletedId = (id) => {
  if (!id) return;
  try {
    const set = getDeletedIds();
    const str = String(id).trim();
    set.add(str);
    set.add(str.toLowerCase());
    localStorage.setItem(STORAGE_DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
  } catch {}
};

const unrecordDeletedId = (id) => {
  if (!id) return;
  try {
    const set = getDeletedIds();
    const str = String(id).trim();
    set.delete(str);
    set.delete(str.toLowerCase());
    localStorage.setItem(STORAGE_DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
  } catch {}
};

export const getDeletedChecklistIds = () => {
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_CHECKLIST_KEY);
    return raw ? new Set(JSON.parse(raw).map(String)) : new Set();
  } catch {
    return new Set();
  }
};

export const recordDeletedChecklistItem = (id) => {
  if (!id) return;
  try {
    const set = getDeletedChecklistIds();
    set.add(String(id));
    localStorage.setItem(STORAGE_DELETED_CHECKLIST_KEY, JSON.stringify(Array.from(set)));
  } catch {}
};

const cleanUsersList = (list) => {
  if (!Array.isArray(list)) return [];
  const deleted = getDeletedIds();
  return list.filter(
    (u) =>
      u &&
      !PURGED_ACCOUNT_IDS.has(u.id) &&
      !deleted.has(String(u.id)) &&
      !deleted.has(String(u.email || "").toLowerCase().trim())
  );
};

// Hardcoded sample tasks and client files are removed; collections start clean and grow dynamically
export const INITIAL_CLIENTS = [];
export const INITIAL_TASKS = [];

// Legacy mock sample IDs purged so old browser cache does not restore them
const LEGACY_MOCK_CLIENT_IDS = new Set(["cli_1", "cli_2", "cli_3", "cli_4"]);
const LEGACY_MOCK_TASK_IDS = new Set([
  "tsk_rem_1",
  "tsk_stand_1",
  "tsk_stand_2",
  "tsk_stand_3",
  "tsk_cli_1",
  "tsk_cli_2",
  "tsk_cli_3",
]);

// Initial immigration programs (Open files / services)
export const INITIAL_PROGRAMS = [
  "Digital Nomad Visa (3 Years)",
  "Arraigo Sociolaboral",
  "Arraigo Socioformativo",
  "Non-Lucrative Residency",
  "Student Stay (FP / Master)",
  "Pareja de Hecho",
  "Schengen Visa",
  "Golden Visa (Investor)",
  "Other Legal Service",
];

const listeners = new Set();
export const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (e) {
      logger.error("Listener error:", e);
    }
  });
};

function getInitials(name) {
  if (!name) return "CW";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Intelligent task reconciliation algorithm:
 * Merges server response with active local mutations so newly created tasks and subtasks
 * NEVER disappear due to in-flight network propagation latency.
 */
function reconcileTasks(serverTasks, localTasks) {
  const deleted = getDeletedIds();
  const deletedChecklist = getDeletedChecklistIds();
  const now = Date.now();

  const serverTaskMap = new Map();
  serverTasks.forEach((t) => {
    if (t && t.id && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))) {
      serverTaskMap.set(t.id, t);
    }
  });

  const localTaskMap = new Map();
  localTasks.forEach((t) => {
    if (t && t.id && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))) {
      localTaskMap.set(t.id, t);
    }
  });

  const result = [];
  const processedIds = new Set();

  // 1. Process server tasks
  serverTaskMap.forEach((sTask, id) => {
    processedIds.add(id);
    const lTask = localTaskMap.get(id);
    const pendingMutation = pendingTaskMutations.get(id);
    const isRecentlyMutated = pendingMutation && now - pendingMutation.timestamp < MUTATION_GRACE_PERIOD_MS;

    if (!lTask || !isRecentlyMutated) {
      const cleanChecklist = (sTask.checklist || []).filter(
        (item) => item && item.id && !deletedChecklist.has(String(item.id))
      );
      result.push({ ...sTask, checklist: cleanChecklist });
      return;
    }

    // Task was recently mutated locally: merge checklist items so rapid entries are preserved!
    const checklistMap = new Map();

    (sTask.checklist || []).forEach((item) => {
      if (item && item.id && !deletedChecklist.has(String(item.id))) {
        checklistMap.set(item.id, item);
      }
    });

    (lTask.checklist || []).forEach((item) => {
      if (item && item.id && !deletedChecklist.has(String(item.id))) {
        checklistMap.set(item.id, item);
      }
    });

    result.push({
      ...sTask,
      ...lTask,
      checklist: Array.from(checklistMap.values()),
    });
  });

  // 2. CRITICAL: Preserve any locally created tasks not yet received from server
  localTaskMap.forEach((lTask, id) => {
    if (!processedIds.has(id)) {
      const pendingMutation = pendingTaskMutations.get(id);
      const isRecentlyCreated = pendingMutation && now - pendingMutation.timestamp < MUTATION_GRACE_PERIOD_MS;
      if (isRecentlyCreated || lTask._isLocalOptimistic) {
        result.unshift(lTask);
      }
    }
  });

  return result;
}

/**
 * Intelligent client reconciliation algorithm
 */
function reconcileClients(serverClients, localClients) {
  const deleted = getDeletedIds();
  const now = Date.now();

  const serverClientMap = new Map();
  serverClients.forEach((c) => {
    if (c && c.id && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))) {
      serverClientMap.set(c.id, c);
    }
  });

  const localClientMap = new Map();
  localClients.forEach((c) => {
    if (c && c.id && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))) {
      localClientMap.set(c.id, c);
    }
  });

  const result = [];
  const processedIds = new Set();

  serverClientMap.forEach((sClient, id) => {
    processedIds.add(id);
    const lClient = localClientMap.get(id);
    const pendingMutation = pendingClientMutations.get(id);
    const isRecentlyMutated = pendingMutation && now - pendingMutation.timestamp < MUTATION_GRACE_PERIOD_MS;

    if (lClient && isRecentlyMutated) {
      result.push({ ...sClient, ...lClient });
    } else {
      result.push(sClient);
    }
  });

  localClientMap.forEach((lClient, id) => {
    if (!processedIds.has(id)) {
      const pendingMutation = pendingClientMutations.get(id);
      const isRecentlyCreated = pendingMutation && now - pendingMutation.timestamp < MUTATION_GRACE_PERIOD_MS;
      if (isRecentlyCreated || lClient._isLocalOptimistic) {
        result.unshift(lClient);
      }
    }
  });

  return result;
}

function enqueueOutbox(entry) {
  // Deduplicate by dedupKey so rapid updates supersede older queued payloads instead of duplicating calls
  const filtered = outboxQueue.filter((item) => item.dedupKey !== entry.dedupKey);
  filtered.push({
    ...entry,
    retryCount: entry.retryCount || 0,
    queuedAt: Date.now(),
  });
  persistOutbox(filtered);
}

function removeFromOutbox(dedupKey) {
  const next = outboxQueue.filter((item) => item.dedupKey !== dedupKey);
  if (next.length !== outboxQueue.length) {
    persistOutbox(next);
  }
}

function scheduleOutboxFlush(delayMs) {
  clearTimeout(outboxRetryTimer);
  outboxRetryTimer = setTimeout(() => {
    flushOutbox();
  }, delayMs);
}

async function sendMutationRequest({ dedupKey, url, method, body }) {
  const prevAbort = inFlightMutationAborts.get(dedupKey);
  if (prevAbort && method !== "POST") {
    prevAbort.abort();
  }
  // Prevent duplicate concurrent identical non-idempotent/redundant dispatches while previous is still active
  if (prevAbort && method === "POST") {
    return { skippedDuplicate: true, ok: true };
  }

  const controller = new AbortController();
  inFlightMutationAborts.set(dedupKey, controller);
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await teamFetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err?.name === "AbortError" && inFlightMutationAborts.get(dedupKey) !== controller) {
      return { abortedSuperseded: true, ok: false };
    }
    return { ok: false, status: 0, networkError: true, error: err?.message || "Network error" };
  } finally {
    if (inFlightMutationAborts.get(dedupKey) === controller) {
      inFlightMutationAborts.delete(dedupKey);
    }
  }
}

async function flushOutbox() {
  if (isFlushingOutbox || outboxQueue.length === 0) return;
  const token = getTeamAuthToken();
  if (!token) {
    setSyncStatus({ state: "local_only" });
    return;
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    setSyncStatus({ state: "offline" });
    return;
  }

  isFlushingOutbox = true;
  setSyncStatus({ state: "syncing" });
  try {
    const queueCopy = [...outboxQueue];
    for (const item of queueCopy) {
      const result = await sendMutationRequest(item);
      if (result.abortedSuperseded || result.ok) {
        removeFromOutbox(item.dedupKey);
        continue;
      }

      const msgLower = String(result.data?.error || result.data?.message || "").toLowerCase();
      const isTokenRejected =
        result.status === 401 ||
        (result.status === 403 && (msgLower.includes("token") || msgLower.includes("expired")));

      if (isTokenRejected) {
        setSyncStatus({ state: "auth_expired", httpStatus: result.status, lastError: "Session expired" });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("cw:auth-expired", { detail: { status: result.status } }));
        }
        return;
      }

      if (result.status === 403) {
        removeFromOutbox(item.dedupKey);
        setSyncStatus({ state: "permission_denied", httpStatus: 403, lastError: result.data?.message || "Permission denied" });
        continue;
      }

      if (result.status >= 400 && result.status < 500 && result.status !== 429) {
        removeFromOutbox(item.dedupKey);
        setSyncStatus({ state: "error", httpStatus: result.status, lastError: result.data?.error || result.data?.message || "Request rejected" });
        continue;
      }

      // Transient 429 / 5xx / network error: increment retry count with exponential backoff
      const nextRetry = (item.retryCount || 0) + 1;
      if (nextRetry > MAX_OUTBOX_RETRIES) {
        setSyncStatus({
          state: typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error",
          httpStatus: result.status || null,
          lastError: result.data?.error || result.data?.message || result.error || "Sync retry limit reached",
        });
        return;
      }
      const updatedQueue = outboxQueue.map((q) =>
        q.dedupKey === item.dedupKey ? { ...q, retryCount: nextRetry } : q
      );
      persistOutbox(updatedQueue);
      setSyncStatus({
        state: typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error",
        httpStatus: result.status || null,
        lastError: result.data?.error || result.data?.message || result.error || "Temporary sync issue",
      });
      scheduleOutboxFlush(Math.min(30000, 2000 * 2 ** (nextRetry - 1)));
      return;
    }

    if (outboxQueue.length === 0) {
      setSyncStatus({
        state: "synced",
        httpStatus: 200,
        lastError: null,
        lastSyncedAt: new Date().toISOString(),
      });
    }
  } finally {
    isFlushingOutbox = false;
  }
}

async function dispatchTeamMutation({
  dedupKey,
  url,
  method,
  body,
  rollback,
  onConfirmed,
  silentError = false,
}) {
  const token = getTeamAuthToken();
  if (!token) {
    setSyncStatus({ state: "local_only" });
    return { ok: true, localOnly: true };
  }

  enqueueOutbox({ dedupKey, url, method, body });

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    setSyncStatus({ state: "offline", lastError: "Offline — change queued for sync" });
    return { ok: false, offline: true, queued: true };
  }

  setSyncStatus({ state: "syncing" });
  const result = await sendMutationRequest({ dedupKey, url, method, body });

  if (result.abortedSuperseded || result.skippedDuplicate) {
    return { ok: true, superseded: true };
  }

  if (result.ok) {
    removeFromOutbox(dedupKey);
    if (onConfirmed) onConfirmed(result.data);
    setSyncStatus({
      state: outboxQueue.length > 0 ? "pending" : "synced",
      httpStatus: result.status,
      lastError: null,
      lastSyncedAt: new Date().toISOString(),
    });
    return { ok: true, data: result.data };
  }

  const serverMsg = result.data?.error || result.data?.message || result.error || "Sync failed";
  const msgLower = String(serverMsg).toLowerCase();
  const isTokenRejected =
    result.status === 401 ||
    (result.status === 403 && (msgLower.includes("token") || msgLower.includes("expired")));

  if (isTokenRejected) {
    setSyncStatus({ state: "auth_expired", httpStatus: result.status, lastError: "Session expired" });
    if (!silentError) {
      toast.error("Session expired — please sign in again to sync changes.");
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cw:auth-expired", { detail: { status: result.status } }));
    }
    return { ok: false, authExpired: true, status: result.status };
  }

  if (result.status === 403) {
    removeFromOutbox(dedupKey);
    if (rollback) rollback();
    setSyncStatus({ state: "permission_denied", httpStatus: 403, lastError: serverMsg });
    if (!silentError) {
      toast.error(serverMsg || "Permission denied: you do not have access for this action.");
    }
    return { ok: false, permissionDenied: true, status: 403 };
  }

  // Non-recoverable validation / not found (400 / 404 / 422): roll back optimistic state, do not retry
  if (result.status >= 400 && result.status < 500 && result.status !== 429) {
    removeFromOutbox(dedupKey);
    if (rollback) rollback();
    setSyncStatus({ state: "error", httpStatus: result.status, lastError: serverMsg });
    if (!silentError) {
      toast.error(serverMsg);
    }
    return { ok: false, status: result.status, error: serverMsg };
  }

  // Transient error (429 / 5xx / network failure): retain in outbox and retry with exponential backoff
  const isOff = typeof navigator !== "undefined" && !navigator.onLine;
  setSyncStatus({
    state: isOff ? "offline" : "error",
    httpStatus: result.status || null,
    lastError: serverMsg,
  });
  if (!isOff) {
    scheduleOutboxFlush(2500);
  }
  if (!silentError && !isOff) {
    toast.error(`Cloud sync paused (${serverMsg}). Saved locally and will retry automatically.`);
  }
  return { ok: false, queued: true, status: result.status, error: serverMsg };
}

/**
 * Debounces and serializes task PUT updates to prevent race conditions during rapid typing/toggling
 */
function scheduleTaskBackendSave(taskId, taskPayload, previousTaskSnapshot = null) {
  if (taskSaveTimers.has(taskId)) {
    clearTimeout(taskSaveTimers.get(taskId));
  }

  const timer = setTimeout(() => {
    taskSaveTimers.delete(taskId);
    const apiUrl = getApiUrl();
    if (!apiUrl) return;

    dispatchTeamMutation({
      dedupKey: `task_put_${taskId}`,
      url: `${apiUrl}/v1/team/tasks/${taskId}`,
      method: "PUT",
      body: taskPayload,
      onConfirmed: () => {
        if (!taskSaveTimers.has(taskId)) {
          pendingTaskMutations.delete(taskId);
        }
      },
      rollback: previousTaskSnapshot
        ? () => {
            pendingTaskMutations.delete(taskId);
            const cur = teamStore.getTasks();
            teamStore.saveTasks(
              cur.map((t) => (t.id === taskId ? previousTaskSnapshot : t)),
              false
            );
          }
        : null,
    });
  }, 150);

  taskSaveTimers.set(taskId, timer);
}

let inFlightSyncPromise = null;
let syncSequenceCounter = 0;
let lastSyncCompletedAt = 0;

export const teamStore = {
  getSyncStatus: () => syncStatusState,

  // ================= ASYNC BACKEND SYNCHRONIZATION =================
  syncWithBackend: async ({ force = false } = {}) => {
    const token = getTeamAuthToken();
    if (!token) {
      setSyncStatus({ state: "local_only" });
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSyncStatus({ state: "offline" });
      return;
    }
    if (syncStatusState.state === "auth_expired" && !force) {
      return;
    }
    if (inFlightSyncPromise) return inFlightSyncPromise;

    const apiUrl = getApiUrl();
    if (!apiUrl) return;

    const mySeq = ++syncSequenceCounter;

    inFlightSyncPromise = (async () => {
      try {
        // Flush any queued pending offline mutations BEFORE pulling remote state so newer local edits win
        if (outboxQueue.length > 0) {
          await flushOutbox();
        }

        const res = await teamFetch(`${apiUrl}/v1/team/sync`, {
          headers: { "Content-Type": "application/json" },
        });

        if (mySeq !== syncSequenceCounter) {
          // A newer sync started; skip stale state application
          return;
        }

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            const errBody = await res.json().catch(() => ({}));
            const msg = String(errBody?.message || errBody?.error || "").toLowerCase();
            if (res.status === 401 || msg.includes("token") || msg.includes("expired")) {
              setSyncStatus({ state: "auth_expired", httpStatus: res.status, lastError: "Session expired" });
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("cw:auth-expired", { detail: { status: res.status } }));
              }
            } else {
              setSyncStatus({ state: "permission_denied", httpStatus: 403, lastError: errBody?.message || "Access denied" });
            }
          } else {
            setSyncStatus({ state: "error", httpStatus: res.status, lastError: `Sync HTTP ${res.status}` });
          }
          return;
        }

        const data = await res.json();

        // 1. Incorporate server-side tombstones
        let tombstonesChanged = false;
        if (Array.isArray(data.deletedIds)) {
          const currentDeleted = getDeletedIds();
          data.deletedIds.forEach((id) => {
            const str = String(id).trim();
            if (str && !currentDeleted.has(str)) {
              currentDeleted.add(str);
              currentDeleted.add(str.toLowerCase());
              tombstonesChanged = true;
            }
          });
          if (tombstonesChanged) {
            localStorage.setItem(STORAGE_DELETED_IDS_KEY, JSON.stringify(Array.from(currentDeleted)));
          }
        }

        const deleted = getDeletedIds();

        // 2. Canonical server state reconciled with pending local mutations
        const rawServerClients = Array.isArray(data.clients)
          ? data.clients.filter((c) => !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id)))
          : [];
        const rawServerTasks = Array.isArray(data.tasks)
          ? data.tasks.filter((t) => !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id)))
          : [];
        const serverUsers = Array.isArray(data.users)
          ? cleanUsersList(data.users)
          : [];
        const serverPrograms =
          Array.isArray(data.programs) && data.programs.length > 0 ? data.programs : null;

        const currentTasks = teamStore.getTasks();
        const currentClients = teamStore.getClients();

        const serverClients = reconcileClients(rawServerClients, currentClients);
        const serverTasks = reconcileTasks(rawServerTasks, currentTasks);

        // 3. Reconcile any offline local tombstones with server
        if (Array.isArray(data.clients)) {
          data.clients.forEach((c) => {
            if (deleted.has(String(c.id))) {
              dispatchTeamMutation({
                dedupKey: `client_del_${c.id}`,
                url: `${apiUrl}/v1/team/clients/${c.id}`,
                method: "DELETE",
                silentError: true,
              });
            }
          });
        }
        if (Array.isArray(data.tasks)) {
          data.tasks.forEach((t) => {
            if (deleted.has(String(t.id))) {
              dispatchTeamMutation({
                dedupKey: `task_del_${t.id}`,
                url: `${apiUrl}/v1/team/tasks/${t.id}`,
                method: "DELETE",
                silentError: true,
              });
            }
          });
        }

        // 4. Change detection: compare reconciled payload with current in-memory cache
        const currentUsers = teamStore.getUsers();
        const currentPrograms = teamStore.getPrograms();

        const tasksChanged = JSON.stringify(serverTasks) !== JSON.stringify(currentTasks);
        const clientsChanged = JSON.stringify(serverClients) !== JSON.stringify(currentClients);
        const usersChanged = JSON.stringify(serverUsers) !== JSON.stringify(currentUsers);
        const programsChanged =
          serverPrograms && JSON.stringify(serverPrograms) !== JSON.stringify(currentPrograms);

        const hasAnyChange = tasksChanged || clientsChanged || usersChanged || programsChanged;

        if (hasAnyChange) {
          if (tasksChanged) {
            cachedTasks = serverTasks;
            localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(serverTasks));
          }
          if (clientsChanged) {
            cachedClients = serverClients;
            localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(serverClients));
          }
          if (usersChanged) {
            cachedUsers = serverUsers;
            localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(serverUsers));
          }
          if (programsChanged && serverPrograms) {
            cachedPrograms = serverPrograms;
            localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(serverPrograms));
          }

          localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
          notifyListeners();
        } else if (localStorage.getItem(STORAGE_INITIALIZED_KEY) !== "true") {
          localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
        }

        lastSyncCompletedAt = Date.now();
        setSyncStatus({
          state: outboxQueue.length > 0 ? "pending" : "synced",
          httpStatus: 200,
          lastError: null,
          lastSyncedAt: new Date().toISOString(),
        });
      } catch (err) {
        const isOff = typeof navigator !== "undefined" && !navigator.onLine;
        setSyncStatus({
          state: isOff ? "offline" : "error",
          httpStatus: null,
          lastError: isOff ? "Offline mode" : err?.message || "Connection failed",
        });
      } finally {
        inFlightSyncPromise = null;
      }
    })();

    return inFlightSyncPromise;
  },

  // ================= USERS MANAGEMENT (ADMIN) =================
  getUsers: () => {
    if (cachedUsers !== null) {
      return cachedUsers;
    }
    try {
      const isInit = localStorage.getItem(STORAGE_INITIALIZED_KEY) === "true";
      const data = localStorage.getItem(STORAGE_USERS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          const cleaned = cleanUsersList(parsed);
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(cleaned));
          }
          cachedUsers = cleaned;
          return cleaned;
        }
      }
      if (isInit) {
        cachedUsers = [];
        return [];
      }
      const initial = cleanUsersList(INITIAL_ACCOUNTS);
      cachedUsers = initial;
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(initial));
      localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
      return initial;
    } catch {
      const fallback = cleanUsersList(INITIAL_ACCOUNTS);
      cachedUsers = fallback;
      return fallback;
    }
  },

  saveUsers: (users, shouldBroadcast = true) => {
    try {
      const cleaned = cleanUsersList(users);
      cachedUsers = cleaned;
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(cleaned));
      notifyListeners();
      if (shouldBroadcast) broadcastChange();
    } catch (e) {
      logger.error("Failed to save users:", e);
    }
  },

  addUser: (userData) => {
    const users = teamStore.getUsers();
    const cleanEmail = (userData.email || "").trim().toLowerCase();

    if (!cleanEmail) {
      return { success: false, error: "Email is required." };
    }

    if (users.some((u) => (u.email || "").toLowerCase() === cleanEmail)) {
      return { success: false, error: "An account with this email already exists." };
    }

    const newUser = {
      id: `tm_${Date.now()}`,
      email: cleanEmail,
      name: userData.name.trim(),
      role: userData.role?.trim() || "Legal Assistant",
      isAdmin: Boolean(userData.isAdmin),
      avatar: userData.avatar || getInitials(userData.name),
      color: userData.color || "bg-blue-600",
      password: userData.password ? userData.password.trim() : "",
      createdAt: new Date().toISOString(),
    };

    const prevUsersSnapshot = [...users];
    const updated = [...users, newUser];
    teamStore.saveUsers(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `user_post_${newUser.id}`,
        url: `${apiUrl}/v1/team/users`,
        method: "POST",
        body: newUser,
        rollback: () => teamStore.saveUsers(prevUsersSnapshot, false),
      });
    }

    return { success: true, user: newUser };
  },

  updateUser: (id, updates) => {
    const users = teamStore.getUsers();
    const userIndex = users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return { success: false, error: "User not found." };
    }

    if (updates.email) {
      const cleanEmail = updates.email.trim().toLowerCase();
      const duplicate = users.find((u) => u.id !== id && (u.email || "").toLowerCase() === cleanEmail);
      if (duplicate) {
        return { success: false, error: "Another account already uses this email." };
      }
      updates.email = cleanEmail;
    }

    if (updates.name && !updates.avatar) {
      updates.avatar = getInitials(updates.name);
    }

    const prevUserSnapshot = users[userIndex];
    const prevUsersSnapshot = [...users];
    const updatedUser = { ...prevUserSnapshot, ...updates };
    const updatedUsers = [...users];
    updatedUsers[userIndex] = updatedUser;

    teamStore.saveUsers(updatedUsers);

    const current = teamStore.getCurrentUser();
    if (current && current.id === id) {
      cachedCurrentUser = updatedUser;
      localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(updatedUser));
      notifyListeners();
    }

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `user_put_${id}`,
        url: `${apiUrl}/v1/team/users/${id}`,
        method: "PUT",
        body: updatedUser,
        rollback: () => {
          teamStore.saveUsers(prevUsersSnapshot, false);
          const cur = teamStore.getCurrentUser();
          if (cur && cur.id === id) {
            cachedCurrentUser = prevUserSnapshot;
            localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(prevUserSnapshot));
            notifyListeners();
          }
        },
      });
    }

    return { success: true, user: updatedUser };
  },

  deleteUser: (id) => {
    const users = teamStore.getUsers();
    const target = users.find((u) => u.id === id);
    if (!target) {
      return { success: false, error: "User not found." };
    }

    if (target.isAdmin) {
      const remainingAdmins = users.filter((u) => u.id !== id && u.isAdmin);
      if (remainingAdmins.length === 0) {
        return {
          success: false,
          error: "Cannot delete the only remaining administrator account.",
        };
      }
    }

    const prevUsersSnapshot = [...users];
    const prevTasksSnapshot = [...teamStore.getTasks()];

    recordDeletedId(id);
    if (target.email) recordDeletedId(target.email);

    const updatedUsers = users.filter((u) => u.id !== id);
    teamStore.saveUsers(updatedUsers);

    const tasks = teamStore.getTasks();
    const remappedTasks = tasks.map((t) =>
      t.assignedToId === id ? { ...t, assignedToId: "reminder" } : t
    );
    teamStore.saveTasks(remappedTasks);

    const current = teamStore.getCurrentUser();
    if (current && current.id === id) {
      teamStore.logout();
    }

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `user_del_${id}`,
        url: `${apiUrl}/v1/team/users/${id}`,
        method: "DELETE",
        rollback: () => {
          unrecordDeletedId(id);
          if (target.email) unrecordDeletedId(target.email);
          teamStore.saveUsers(prevUsersSnapshot, false);
          teamStore.saveTasks(prevTasksSnapshot, false);
        },
      });
    }

    return { success: true };
  },

  // ================= AUTHENTICATION =================
  login: async (email, password) => {
    const cleanEmail = (email || "").toLowerCase().trim();
    const cleanPassword = (password || "").trim();

    if (!cleanEmail || !cleanPassword) {
      return {
        success: false,
        error: "Please enter both your email address and password.",
      };
    }

    const apiUrl = getApiUrl();
    if (apiUrl) {
      try {
        const resp = await teamFetch(`${apiUrl}/v1/team/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
        });
        const data = await resp.json();
        if (resp.ok && data.success && data.user) {
          cachedCurrentUser = data.user;
          localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(data.user));
          if (data.token) {
            localStorage.setItem("cw_team_jwt", data.token);
          }
          teamStore.syncWithBackend();
          notifyListeners();
          broadcastChange();
          return { success: true, user: data.user };
        } else if (resp.status === 401 || (data && data.error)) {
          return {
            success: false,
            error: data.error || "Wrong email or password. Please verify your credentials.",
          };
        }
      } catch {
        // Fallback to local user verification if backend unavailable
      }
    }

    const users = teamStore.getUsers();
    const account = users.find(
      (a) =>
        a.email &&
        a.email.toLowerCase().trim() === cleanEmail &&
        a.password &&
        a.password === cleanPassword
    );

    if (account) {
      const { password: _, ...safeUser } = account;
      cachedCurrentUser = safeUser;
      localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(safeUser));
      notifyListeners();
      return { success: true, user: safeUser };
    }

    return {
      success: false,
      error: "Wrong email or password. Please verify your credentials.",
    };
  },

  logout: ({ silent = false } = {}) => {
    if (teamStore._isLoggingOut) return;
    teamStore._isLoggingOut = true;
    try {
      cachedCurrentUser = null;
      cachedUsers = null;
      cachedClients = null;
      cachedTasks = null;
      cachedPrograms = null;
      pendingTaskMutations.clear();
      pendingClientMutations.clear();
      taskSaveTimers.forEach((timer) => clearTimeout(timer));
      taskSaveTimers.clear();
      clearTimeout(outboxRetryTimer);
      persistOutbox([]);
      localStorage.removeItem(STORAGE_AUTH_SESSION);
      localStorage.removeItem(STORAGE_CLIENTS_KEY);
      localStorage.removeItem(STORAGE_TASKS_KEY);
      localStorage.removeItem(STORAGE_USERS_KEY);
      localStorage.removeItem(STORAGE_PROGRAMS_KEY);
      localStorage.removeItem(STORAGE_DELETED_IDS_KEY);
      localStorage.removeItem(STORAGE_DELETED_CHECKLIST_KEY);
      localStorage.removeItem(STORAGE_INITIALIZED_KEY);
      localStorage.removeItem("auth_token");
      localStorage.removeItem("token_expiry");
      localStorage.removeItem("cw_admin_user_session");
      localStorage.removeItem("cw_team_jwt");
      clearWorkspaceClientStorage();
      if (!silent) {
        try {
          window.dispatchEvent(new CustomEvent("cw:auth-cleared"));
        } catch {}
      }
      setSyncStatus({ state: "local_only", lastError: null, httpStatus: null });
      notifyListeners();
    } finally {
      teamStore._isLoggingOut = false;
    }
  },

  getCurrentUser: () => {
    try {
      const token = localStorage.getItem("auth_token");
      const ssoRaw = localStorage.getItem("cw_admin_user_session");
      if (token && ssoRaw) {
        const u = JSON.parse(ssoRaw);
        if (u && u.id) {
          const display = u.full_name || u.name || u.email || "Member";
          return {
            id: String(u.id),
            email: u.email,
            name: display,
            fullName: display,
            role: u.role === "admin" ? "Administrator" : u.role === "editor" ? "Editor" : "Staff Member",
            accessRole: u.role || "staff",
            isAdmin: u.role === "admin",
            avatar: getInitials(display),
            color: u.role === "admin" ? "bg-blue-600" : "bg-emerald-600",
          };
        }
      }
      if (!token) return null;
      const data = localStorage.getItem(STORAGE_AUTH_SESSION);
      if (data) {
        const parsed = JSON.parse(data);
        const users = teamStore.getUsers();
        const active = users.find((u) => u.id === parsed.id);
        if (active) {
          cachedCurrentUser = active;
          return active;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  // ================= CLIENTS (OPENED FILES - SHARED) =================
  getClients: () => {
    if (cachedClients !== null) {
      return cachedClients;
    }
    try {
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_CLIENTS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (c) => c && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))
          );
          cachedClients = filtered;
          return filtered;
        }
      }
      cachedClients = [];
      return [];
    } catch {
      cachedClients = [];
      return [];
    }
  },

  saveClients: (clients, shouldBroadcast = true) => {
    try {
      const deleted = getDeletedIds();
      const clean = (clients || []).filter(
        (c) => c && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))
      );
      cachedClients = clean;
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clean));
      notifyListeners();
      if (shouldBroadcast) broadcastChange();
    } catch (e) {
      logger.error("Failed to save clients:", e);
    }
  },

  addClient: (clientData) => {
    const clients = teamStore.getClients();
    const clientId = `cli_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newClient = {
      ...clientData,
      fullName: clientData.fullName.trim(),
      phone: clientData.phone ? clientData.phone.trim() : "",
      email: clientData.email ? clientData.email.trim() : "",
      program: clientData.program || "General Immigration",
      notes: clientData.notes ? clientData.notes.trim() : "",
      nieOrPassport: clientData.nieOrPassport ? clientData.nieOrPassport.trim() : "",
      expedienteNumber: clientData.expedienteNumber ? clientData.expedienteNumber.trim() : "",
      stage: clientData.stage || "En trámite",
      id: clientId,
      _isLocalOptimistic: true,
      status: clientData.status || "Active",
      createdAt: new Date().toISOString().split("T")[0],
    };

    pendingClientMutations.set(clientId, { timestamp: Date.now(), client: newClient });

    const updated = [newClient, ...clients];
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `client_post_${clientId}`,
        url: `${apiUrl}/v1/team/clients`,
        method: "POST",
        body: newClient,
        onConfirmed: () => {
          pendingClientMutations.delete(clientId);
          teamStore.saveClients(
            teamStore.getClients().map((c) =>
              c.id === clientId ? { ...c, _isLocalOptimistic: false } : c
            ),
            false
          );
        },
        rollback: () => {
          pendingClientMutations.delete(clientId);
          teamStore.saveClients(
            teamStore.getClients().filter((c) => c.id !== clientId),
            false
          );
        },
      });
    }

    return newClient;
  },

  updateClient: (id, updates) => {
    const clients = teamStore.getClients();
    let prevClientSnapshot = null;
    let updatedClient = null;
    const updated = clients.map((c) => {
      if (c.id === id) {
        prevClientSnapshot = c;
        updatedClient = { ...c, ...updates };
        return updatedClient;
      }
      return c;
    });

    if (updatedClient) {
      pendingClientMutations.set(id, { timestamp: Date.now(), client: updatedClient });
    }

    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedClient) {
      dispatchTeamMutation({
        dedupKey: `client_put_${id}`,
        url: `${apiUrl}/v1/team/clients/${id}`,
        method: "PUT",
        body: updatedClient,
        onConfirmed: () => {
          pendingClientMutations.delete(id);
        },
        rollback: prevClientSnapshot
          ? () => {
              pendingClientMutations.delete(id);
              teamStore.saveClients(
                teamStore.getClients().map((c) => (c.id === id ? prevClientSnapshot : c)),
                false
              );
            }
          : null,
      });
    }
  },

  deleteClient: (id) => {
    const clients = teamStore.getClients();
    const prevSnapshot = [...clients];
    recordDeletedId(id);
    pendingClientMutations.delete(id);
    const updated = clients.filter((c) => c.id !== id && !getDeletedIds().has(String(c.id)));
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `client_del_${id}`,
        url: `${apiUrl}/v1/team/clients/${id}`,
        method: "DELETE",
        rollback: () => {
          unrecordDeletedId(id);
          teamStore.saveClients(prevSnapshot, false);
        },
      });
    }
  },

  // ================= TASKS (VISIBLE ACROSS ALL MEMBERS) =================
  getTasks: () => {
    if (cachedTasks !== null) {
      return cachedTasks;
    }
    try {
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_TASKS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (t) => t && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))
          );
          cachedTasks = filtered;
          return filtered;
        }
      }
      cachedTasks = [];
      return [];
    } catch {
      cachedTasks = [];
      return [];
    }
  },

  saveTasks: (tasks, shouldBroadcast = true) => {
    try {
      const deleted = getDeletedIds();
      const clean = (tasks || []).filter(
        (t) => t && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))
      );
      cachedTasks = clean;
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(clean));
      notifyListeners();
      if (shouldBroadcast) broadcastChange();
    } catch (e) {
      logger.error("Failed to save tasks:", e);
    }
  },

  addTask: (taskData) => {
    const tasks = teamStore.getTasks();
    const isReminder = Boolean(taskData.isReminder || taskData.assignedToId === "reminder");
    const taskId = taskData.id || `tsk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newTask = {
      ...taskData,
      id: taskId,
      _isLocalOptimistic: true,
      clientId: taskData.clientId || null,
      clientName: taskData.clientName || null,
      assignedToId: taskData.assignedToId || (isReminder ? "reminder" : ""),
      isReminder,
      remindTarget: isReminder ? (taskData.remindTarget || taskData.assignedToId || "all") : null,
      remindTargetName: isReminder ? (taskData.remindTargetName || "Whole Team") : null,
      reminderIntervalHours: isReminder ? (Number(taskData.reminderIntervalHours) || 12) : null,
      lastRemindedAt: isReminder ? (taskData.lastRemindedAt || new Date().toISOString()) : null,
      createdById: taskData.createdById || null,
      createdByName: taskData.createdByName || null,
      status: taskData.status || "todo",
      checklist: taskData.checklist || [],
      createdAt: taskData.createdAt || new Date().toISOString().split("T")[0],
    };

    // Stamped into active pending mutations: protects task from being overwritten by stale sync responses
    pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: newTask });

    const updated = [newTask, ...tasks];
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `task_post_${taskId}`,
        url: `${apiUrl}/v1/team/tasks`,
        method: "POST",
        body: newTask,
        onConfirmed: () => {
          pendingTaskMutations.delete(taskId);
          teamStore.saveTasks(
            teamStore.getTasks().map((t) =>
              t.id === taskId ? { ...t, _isLocalOptimistic: false } : t
            ),
            false
          );
        },
        rollback: () => {
          pendingTaskMutations.delete(taskId);
          teamStore.saveTasks(
            teamStore.getTasks().filter((t) => t.id !== taskId),
            false
          );
        },
      });
    }

    return newTask;
  },

  // Add subtask step directly with instant local optimistic update & persistent cloud backend write
  addChecklistItem: (taskId, text) => {
    const trimmed = (text || "").trim();
    if (!trimmed) return null;

    const tasks = teamStore.getTasks();
    let prevTaskSnapshot = null;
    let updatedTask = null;
    const newItem = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      completed: false,
    };

    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        prevTaskSnapshot = t;
        const checklist = [...(t.checklist || []), newItem];
        updatedTask = {
          ...t,
          checklist,
          status: t.status === "done" ? "in_progress" : t.status,
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: updatedTask });
    }

    teamStore.saveTasks(updated);

    if (updatedTask) {
      scheduleTaskBackendSave(
        taskId,
        { ...updatedTask, suppressNotification: true },
        prevTaskSnapshot
      );
    }

    return newItem;
  },

  toggleChecklistItem: (taskId, checkId) => {
    const tasks = teamStore.getTasks();
    let prevTaskSnapshot = null;
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        prevTaskSnapshot = t;
        const newChecklist = (t.checklist || []).map((item) =>
          item.id === checkId ? { ...item, completed: !item.completed } : item
        );
        const allDone = newChecklist.length > 0 && newChecklist.every((i) => i.completed);
        updatedTask = {
          ...t,
          checklist: newChecklist,
          status: allDone ? "done" : t.status === "done" ? "in_progress" : t.status,
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: updatedTask });
    }

    teamStore.saveTasks(updated);

    if (updatedTask) {
      scheduleTaskBackendSave(
        taskId,
        { ...updatedTask, suppressNotification: true },
        prevTaskSnapshot
      );
    }
  },

  deleteChecklistItem: (taskId, checkId) => {
    recordDeletedChecklistItem(checkId);
    const tasks = teamStore.getTasks();
    let prevTaskSnapshot = null;
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        prevTaskSnapshot = t;
        const newChecklist = (t.checklist || []).filter((item) => item.id !== checkId);
        const allDone = newChecklist.length > 0 && newChecklist.every((i) => i.completed);
        updatedTask = {
          ...t,
          checklist: newChecklist,
          status: allDone ? "done" : t.status === "done" && newChecklist.length > 0 ? "in_progress" : t.status,
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: updatedTask });
    }

    teamStore.saveTasks(updated);

    if (updatedTask) {
      scheduleTaskBackendSave(
        taskId,
        { ...updatedTask, suppressNotification: true },
        prevTaskSnapshot
      );
    }
  },

  toggleTaskStatus: (taskId, completerUser) => {
    const tasks = teamStore.getTasks();
    const user = completerUser || teamStore.getCurrentUser();
    let prevTaskSnapshot = null;
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        prevTaskSnapshot = t;
        const isNowDone = t.status !== "done";
        updatedTask = {
          ...t,
          status: isNowDone ? "done" : "todo",
          completedById: isNowDone ? user?.id : null,
          completedByName: isNowDone ? user?.name : null,
          completedAt: isNowDone ? new Date().toISOString() : null,
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: updatedTask });
    }

    teamStore.saveTasks(updated);

    if (updatedTask) {
      scheduleTaskBackendSave(taskId, updatedTask, prevTaskSnapshot);
    }
  },

  updateTask: (taskId, updates) => {
    const tasks = teamStore.getTasks();
    let prevTaskSnapshot = null;
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        prevTaskSnapshot = t;
        updatedTask = {
          ...t,
          ...updates,
          id: taskId,
        };
        return updatedTask;
      }
      return t;
    });

    if (updatedTask) {
      pendingTaskMutations.set(taskId, { timestamp: Date.now(), task: updatedTask });
    }

    teamStore.saveTasks(updated);

    if (updatedTask) {
      scheduleTaskBackendSave(taskId, updatedTask, prevTaskSnapshot);
    }

    return updatedTask;
  },

  deleteTask: (taskId) => {
    const tasks = teamStore.getTasks();
    const prevSnapshot = [...tasks];
    recordDeletedId(taskId);
    pendingTaskMutations.delete(taskId);
    if (taskSaveTimers.has(taskId)) {
      clearTimeout(taskSaveTimers.get(taskId));
      taskSaveTimers.delete(taskId);
    }
    const updated = tasks.filter((t) => t.id !== taskId && !getDeletedIds().has(String(t.id)));
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `task_del_${taskId}`,
        url: `${apiUrl}/v1/team/tasks/${taskId}`,
        method: "DELETE",
        rollback: () => {
          unrecordDeletedId(taskId);
          teamStore.saveTasks(prevSnapshot, false);
        },
      });
    }
  },

  getTeamMembers: () => teamStore.getUsers(),

  // ================= PROGRAMS MANAGEMENT =================
  getPrograms: () => {
    if (cachedPrograms !== null) {
      return cachedPrograms;
    }
    try {
      const data = localStorage.getItem(STORAGE_PROGRAMS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedPrograms = parsed;
          return parsed;
        }
      }
      cachedPrograms = INITIAL_PROGRAMS;
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(INITIAL_PROGRAMS));
      return INITIAL_PROGRAMS;
    } catch {
      cachedPrograms = INITIAL_PROGRAMS;
      return INITIAL_PROGRAMS;
    }
  },

  savePrograms: (programs, shouldBroadcast = true, skipRemote = false) => {
    try {
      const prevPrograms = [...teamStore.getPrograms()];
      cachedPrograms = programs;
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(programs));
      notifyListeners();
      if (shouldBroadcast) broadcastChange();

      const apiUrl = getApiUrl();
      if (apiUrl && !skipRemote) {
        dispatchTeamMutation({
          dedupKey: "programs_put",
          url: `${apiUrl}/v1/team/programs`,
          method: "PUT",
          body: { programs },
          rollback: () => teamStore.savePrograms(prevPrograms, false, true),
        });
      }
    } catch (e) {
      logger.error("Failed to save programs:", e);
    }
  },

  addProgram: (name) => {
    const trimmed = (name || "").trim();
    if (!trimmed) {
      return { success: false, error: "Program name cannot be empty." };
    }
    const programs = teamStore.getPrograms();
    const exists = programs.some((p) => p.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      return { success: false, error: "A program with this name already exists." };
    }

    const updated = [...programs, trimmed];
    teamStore.savePrograms(updated, true, true);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `program_post_${trimmed.toLowerCase()}`,
        url: `${apiUrl}/v1/team/programs`,
        method: "POST",
        body: { name: trimmed },
        rollback: () => teamStore.savePrograms(programs, false, true),
      });
    }

    return { success: true, program: trimmed };
  },

  updateProgram: (oldName, newName) => {
    const trimmedOld = (oldName || "").trim();
    const trimmedNew = (newName || "").trim();
    if (!trimmedNew) {
      return { success: false, error: "New program name cannot be empty." };
    }
    const programs = teamStore.getPrograms();
    const idx = programs.findIndex((p) => p.toLowerCase() === trimmedOld.toLowerCase());
    if (idx === -1) {
      return { success: false, error: "Program not found." };
    }

    const duplicate = programs.some(
      (p, i) => i !== idx && p.toLowerCase() === trimmedNew.toLowerCase()
    );
    if (duplicate) {
      return { success: false, error: "A program with this name already exists." };
    }

    const updated = [...programs];
    updated[idx] = trimmedNew;
    teamStore.savePrograms(updated, true, true);

    const clients = teamStore.getClients();
    const prevClients = [...clients];
    let clientsModified = false;
    const updatedClients = clients.map((c) => {
      if (c.program === trimmedOld) {
        clientsModified = true;
        return { ...c, program: trimmedNew };
      }
      return c;
    });

    if (clientsModified) {
      teamStore.saveClients(updatedClients);
    }

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `program_rename_${trimmedOld.toLowerCase()}`,
        url: `${apiUrl}/v1/team/programs`,
        method: "PUT",
        body: { oldName: trimmedOld, newName: trimmedNew },
        rollback: () => {
          teamStore.savePrograms(programs, false, true);
          if (clientsModified) {
            teamStore.saveClients(prevClients, false);
          }
        },
      });
    }

    return { success: true };
  },

  deleteProgram: (name) => {
    const target = (name || "").trim().toLowerCase();
    const programs = teamStore.getPrograms();
    const updated = programs.filter((p) => p.trim().toLowerCase() !== target);
    teamStore.savePrograms(updated, true, true);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      dispatchTeamMutation({
        dedupKey: `program_del_${target}`,
        url: `${apiUrl}/v1/team/programs/${encodeURIComponent(name)}`,
        method: "DELETE",
        rollback: () => teamStore.savePrograms(programs, false, true),
      });
    }

    return { success: true };
  },
};

let isRealtimeStarted = false;
let realtimePollInterval = null;
let realtimeHandlers = null;
const BACKGROUND_SYNC_INTERVAL_MS = 45000;
const MIN_FOCUS_SYNC_GAP_MS = 5000;

export const stopRealtimeSync = () => {
  if (!isRealtimeStarted || typeof window === "undefined") return;
  isRealtimeStarted = false;
  if (realtimePollInterval) {
    clearInterval(realtimePollInterval);
    realtimePollInterval = null;
  }
  if (realtimeHandlers) {
    window.removeEventListener("focus", realtimeHandlers.onFocus);
    document.removeEventListener("visibilitychange", realtimeHandlers.onVisibility);
    window.removeEventListener("online", realtimeHandlers.onOnline);
    window.removeEventListener("offline", realtimeHandlers.onOffline);
    window.removeEventListener("cw:auth-cleared", realtimeHandlers.onAuthCleared);
    window.removeEventListener("cw:auth-switched", realtimeHandlers.onAuthSwitched);
    realtimeHandlers = null;
  }
};

/**
 * Initializes adaptive background syncing and instant focus/visibility/reconnect syncing
 */
export const startRealtimeSync = () => {
  if (typeof window === "undefined" || isRealtimeStarted) return;
  isRealtimeStarted = true;

  teamStore.syncWithBackend();

  realtimePollInterval = setInterval(() => {
    if (
      document.visibilityState === "visible" &&
      navigator.onLine &&
      getTeamAuthToken() &&
      syncStatusState.state !== "auth_expired"
    ) {
      teamStore.syncWithBackend();
    }
  }, BACKGROUND_SYNC_INTERVAL_MS);

  const onFocus = () => {
    if (Date.now() - lastSyncCompletedAt > MIN_FOCUS_SYNC_GAP_MS) {
      teamStore.syncWithBackend();
    }
  };
  const onVisibility = () => {
    if (
      document.visibilityState === "visible" &&
      Date.now() - lastSyncCompletedAt > MIN_FOCUS_SYNC_GAP_MS
    ) {
      teamStore.syncWithBackend();
    }
  };
  const onOnline = () => {
    flushOutbox().then(() => teamStore.syncWithBackend({ force: true }));
  };
  const onOffline = () => {
    setSyncStatus({ state: "offline" });
  };
  const onAuthCleared = () => {
    teamStore.logout({ silent: true });
  };
  const onAuthSwitched = () => {
    cachedCurrentUser = null;
    teamStore.syncWithBackend({ force: true });
  };

  realtimeHandlers = {
    onFocus,
    onVisibility,
    onOnline,
    onOffline,
    onAuthCleared,
    onAuthSwitched,
  };

  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
  window.addEventListener("cw:auth-cleared", onAuthCleared);
  window.addEventListener("cw:auth-switched", onAuthSwitched);
};

// React hook
export function useTeamData() {
  const [, setTick] = useState(0);

  useEffect(() => {
    startRealtimeSync();
    const handler = () => setTick((prev) => prev + 1);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
      if (listeners.size === 0) {
        stopRealtimeSync();
      }
    };
  }, []);

  return {
    currentUser: teamStore.getCurrentUser(),
    clients: teamStore.getClients(),
    tasks: teamStore.getTasks(),
    teamMembers: teamStore.getTeamMembers(),
    programs: teamStore.getPrograms(),
    syncStatus: teamStore.getSyncStatus(),
    store: teamStore,
  };
}

// Flush pending saves cleanly when user closes the window or navigates away
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    taskSaveTimers.forEach((timer, taskId) => {
      clearTimeout(timer);
      const current = teamStore.getTasks().find((t) => t.id === taskId);
      if (current) {
        const apiUrl = getApiUrl();
        if (apiUrl && getTeamAuthToken()) {
          teamFetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(current),
            keepalive: true,
          }).catch(() => {});
        }
      }
    });
    taskSaveTimers.clear();
  });

  if (getTeamAuthToken()) {
    startRealtimeSync();
  }
}
