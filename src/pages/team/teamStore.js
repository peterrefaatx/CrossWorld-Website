import { useState, useEffect } from "react";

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

const getSsoToken = () => {
  try {
    return localStorage.getItem("auth_token") || localStorage.getItem("cw_team_jwt") || null;
  } catch {
    return null;
  }
};

const teamFetch = (url, options = {}) => {
  const token = getSsoToken();
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return window.fetch(url, { ...options, headers });
};

// Cross-tab real-time event broadcaster (0ms synchronization between open tabs)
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
const MUTATION_GRACE_PERIOD_MS = 25000; // 25 seconds grace period for server write propagation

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
      console.error("Listener error:", e);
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

/**
 * Debounces and serializes task PUT updates to prevent race conditions during rapid typing/toggling
 */
function scheduleTaskBackendSave(taskId, taskPayload) {
  if (taskSaveTimers.has(taskId)) {
    clearTimeout(taskSaveTimers.get(taskId));
  }

  const timer = setTimeout(async () => {
    taskSaveTimers.delete(taskId);
    const apiUrl = getApiUrl();
    if (!apiUrl) return;
    try {
      await teamFetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskPayload),
      });
      setTimeout(() => {
        if (!taskSaveTimers.has(taskId)) {
          pendingTaskMutations.delete(taskId);
        }
      }, 5000);
    } catch (e) {
      console.warn("Failed to persist task to backend:", e);
    }
  }, 150);

  taskSaveTimers.set(taskId, timer);
}

let isSyncing = false;

export const teamStore = {
  // ================= ASYNC BACKEND SYNCHRONIZATION =================
  syncWithBackend: async () => {
    if (isSyncing) return;
    const apiUrl = getApiUrl();
    if (!apiUrl) return;
    isSyncing = true;
    try {
      const res = await teamFetch(`${apiUrl}/v1/team/sync`, {
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const data = await res.json();

        // 1. Incorporate server-side tombstones (synchronizes deletions across all accounts/devices)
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
        const serverPrograms = Array.isArray(data.programs) && data.programs.length > 0
          ? data.programs
          : null;

        const currentTasks = teamStore.getTasks();
        const currentClients = teamStore.getClients();

        const serverClients = reconcileClients(rawServerClients, currentClients);
        const serverTasks = reconcileTasks(rawServerTasks, currentTasks);

        // 3. Instruct backend of any local deletions it might still hold
        if (Array.isArray(data.clients)) {
          data.clients.forEach((c) => {
            if (deleted.has(String(c.id))) {
              teamFetch(`${apiUrl}/v1/team/clients/${c.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.tasks)) {
          data.tasks.forEach((t) => {
            if (deleted.has(String(t.id))) {
              teamFetch(`${apiUrl}/v1/team/tasks/${t.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.users)) {
          data.users.forEach((u) => {
            if (deleted.has(String(u.id)) || (u.email && deleted.has(u.email.toLowerCase().trim()))) {
              teamFetch(`${apiUrl}/v1/team/users/${u.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }

        // 4. Change detection: compare reconciled payload with current in-memory cache
        const currentUsers = teamStore.getUsers();
        const currentPrograms = teamStore.getPrograms();

        const tasksChanged = JSON.stringify(serverTasks) !== JSON.stringify(currentTasks);
        const clientsChanged = JSON.stringify(serverClients) !== JSON.stringify(currentClients);
        const usersChanged = JSON.stringify(serverUsers) !== JSON.stringify(currentUsers);
        const programsChanged = serverPrograms && JSON.stringify(serverPrograms) !== JSON.stringify(currentPrograms);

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
      }
    } catch {
      // Offline fallback to local storage
    } finally {
      isSyncing = false;
    }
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

  saveUsers: (users) => {
    try {
      const cleaned = cleanUsersList(users);
      cachedUsers = cleaned;
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(cleaned));
      notifyListeners();
      broadcastChange();
    } catch (e) {
      console.error("Failed to save users:", e);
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

    const updated = [...users, newUser];
    teamStore.saveUsers(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      teamFetch(`${apiUrl}/v1/team/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      }).catch(() => {});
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

    const updatedUser = { ...users[userIndex], ...updates };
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
      teamFetch(`${apiUrl}/v1/team/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser),
      }).catch(() => {});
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
      teamFetch(`${apiUrl}/v1/team/users/${id}`, {
        method: "DELETE",
      }).catch(() => {});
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

  logout: () => {
    cachedCurrentUser = null;
    localStorage.removeItem(STORAGE_AUTH_SESSION);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("token_expiry");
    localStorage.removeItem("cw_admin_user_session");
    localStorage.removeItem("cw_team_jwt");
    notifyListeners();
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

  saveClients: (clients) => {
    try {
      const deleted = getDeletedIds();
      const clean = (clients || []).filter(
        (c) => c && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))
      );
      cachedClients = clean;
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clean));
      notifyListeners();
      broadcastChange();
    } catch (e) {
      console.error("Failed to save clients:", e);
    }
  },

  addClient: (clientData) => {
    const clients = teamStore.getClients();
    const clientId = `cli_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newClient = {
      ...clientData,
      fullName: clientData.fullName.trim(),
      phone: clientData.phone.trim(),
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
      teamFetch(`${apiUrl}/v1/team/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      })
        .then(() => {
          setTimeout(() => {
            pendingClientMutations.delete(clientId);
          }, 5000);
        })
        .catch(() => {});
    }

    return newClient;
  },

  updateClient: (id, updates) => {
    const clients = teamStore.getClients();
    let updatedClient = null;
    const updated = clients.map((c) => {
      if (c.id === id) {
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
      teamFetch(`${apiUrl}/v1/team/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedClient),
      })
        .then(() => {
          setTimeout(() => {
            pendingClientMutations.delete(id);
          }, 5000);
        })
        .catch(() => {});
    }
  },

  deleteClient: (id) => {
    recordDeletedId(id);
    pendingClientMutations.delete(id);
    const clients = teamStore.getClients();
    const updated = clients.filter((c) => c.id !== id && !getDeletedIds().has(String(c.id)));
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      teamFetch(`${apiUrl}/v1/team/clients/${id}`, {
        method: "DELETE",
      }).catch(() => {});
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

  saveTasks: (tasks) => {
    try {
      const deleted = getDeletedIds();
      const clean = (tasks || []).filter(
        (t) => t && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))
      );
      cachedTasks = clean;
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(clean));
      notifyListeners();
      broadcastChange();
    } catch (e) {
      console.error("Failed to save tasks:", e);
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
      teamFetch(`${apiUrl}/v1/team/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      })
        .then(() => {
          setTimeout(() => {
            pendingTaskMutations.delete(taskId);
          }, 5000);
        })
        .catch(() => {});
    }

    return newTask;
  },

  // Add subtask step directly with instant local optimistic update & persistent cloud backend write
  addChecklistItem: (taskId, text) => {
    const trimmed = (text || "").trim();
    if (!trimmed) return null;

    const tasks = teamStore.getTasks();
    let updatedTask = null;
    const newItem = {
      id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      completed: false,
    };

    const updated = tasks.map((t) => {
      if (t.id === taskId) {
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
      scheduleTaskBackendSave(taskId, { ...updatedTask, suppressNotification: true });
    }

    return newItem;
  },

  toggleChecklistItem: (taskId, checkId) => {
    const tasks = teamStore.getTasks();
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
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
      scheduleTaskBackendSave(taskId, { ...updatedTask, suppressNotification: true });
    }
  },

  deleteChecklistItem: (taskId, checkId) => {
    recordDeletedChecklistItem(checkId);
    const tasks = teamStore.getTasks();
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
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
      scheduleTaskBackendSave(taskId, { ...updatedTask, suppressNotification: true });
    }
  },

  toggleTaskStatus: (taskId, completerUser) => {
    const tasks = teamStore.getTasks();
    const user = completerUser || teamStore.getCurrentUser();
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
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
      scheduleTaskBackendSave(taskId, updatedTask);
    }
  },

  updateTask: (taskId, updates) => {
    const tasks = teamStore.getTasks();
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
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
      scheduleTaskBackendSave(taskId, updatedTask);
    }

    return updatedTask;
  },

  deleteTask: (taskId) => {
    recordDeletedId(taskId);
    pendingTaskMutations.delete(taskId);
    if (taskSaveTimers.has(taskId)) {
      clearTimeout(taskSaveTimers.get(taskId));
      taskSaveTimers.delete(taskId);
    }
    const tasks = teamStore.getTasks();
    const updated = tasks.filter((t) => t.id !== taskId && !getDeletedIds().has(String(t.id)));
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      teamFetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "DELETE",
      }).catch(() => {});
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

  savePrograms: (programs) => {
    try {
      cachedPrograms = programs;
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(programs));
      notifyListeners();
      broadcastChange();

      const apiUrl = getApiUrl();
      if (apiUrl) {
        teamFetch(`${apiUrl}/v1/team/programs`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ programs }),
        }).catch(() => {});
      }
    } catch (e) {
      console.error("Failed to save programs:", e);
    }
  },

  addProgram: (name) => {
    const trimmed = (name || "").trim();
    if (!trimmed) {
      return { success: false, error: "Program name cannot be empty." };
    }
    const programs = teamStore.getPrograms();
    const exists = programs.some(
      (p) => p.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      return { success: false, error: "A program with this name already exists." };
    }

    const updated = [...programs, trimmed];
    teamStore.savePrograms(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      teamFetch(`${apiUrl}/v1/team/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      }).catch(() => {});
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
    const idx = programs.findIndex(
      (p) => p.toLowerCase() === trimmedOld.toLowerCase()
    );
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
    teamStore.savePrograms(updated);

    const clients = teamStore.getClients();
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
      teamFetch(`${apiUrl}/v1/team/programs`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName: trimmedOld, newName: trimmedNew }),
      }).catch(() => {});
    }

    return { success: true };
  },

  deleteProgram: (name) => {
    const target = (name || "").trim().toLowerCase();
    const programs = teamStore.getPrograms();
    const updated = programs.filter((p) => p.trim().toLowerCase() !== target);
    teamStore.savePrograms(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      teamFetch(`${apiUrl}/v1/team/programs/${encodeURIComponent(name)}`, {
        method: "DELETE",
      }).catch(() => {});
    }

    return { success: true };
  },
};

let isRealtimeStarted = false;

/**
 * Initializes continuous background polling and instant focus/visibility syncing
 */
export const startRealtimeSync = () => {
  if (typeof window === "undefined" || isRealtimeStarted) return;
  isRealtimeStarted = true;

  // 1. Immediate sync upon initialization
  teamStore.syncWithBackend();

  // 2. High-performance background sync every 8 seconds when tab is visible
  setInterval(() => {
    if (document.visibilityState === "visible") {
      teamStore.syncWithBackend();
    }
  }, 8000);

  // 3. Instant sync on tab focus or visibility change
  window.addEventListener("focus", () => teamStore.syncWithBackend());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      teamStore.syncWithBackend();
    }
  });

  // 4. Instant sync when network connection recovers
  window.addEventListener("online", () => teamStore.syncWithBackend());
};

// React hook
export function useTeamData() {
  const [, setTick] = useState(0);

  useEffect(() => {
    startRealtimeSync();
    const handler = () => setTick((prev) => prev + 1);
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  return {
    currentUser: teamStore.getCurrentUser(),
    clients: teamStore.getClients(),
    tasks: teamStore.getTasks(),
    teamMembers: teamStore.getTeamMembers(),
    programs: teamStore.getPrograms(),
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
        if (apiUrl) {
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

  startRealtimeSync();
}
