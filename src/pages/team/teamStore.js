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
const STORAGE_INITIALIZED_KEY = "cw_team_store_initialized_v3";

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

let isSyncing = false;

export const teamStore = {
  // ================= ASYNC BACKEND SYNCHRONIZATION =================
  syncWithBackend: async () => {
    if (isSyncing) return;
    const apiUrl = getApiUrl();
    if (!apiUrl) return;
    isSyncing = true;
    try {
      const res = await fetch(`${apiUrl}/v1/team/sync`, {
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const data = await res.json();

        // 1. Incorporate server-side tombstones (synchronizes deletions across all accounts/devices)
        if (Array.isArray(data.deletedIds)) {
          const currentDeleted = getDeletedIds();
          let added = false;
          data.deletedIds.forEach((id) => {
            const str = String(id).trim();
            if (str && !currentDeleted.has(str)) {
              currentDeleted.add(str);
              currentDeleted.add(str.toLowerCase());
              added = true;
            }
          });
          if (added) {
            localStorage.setItem(STORAGE_DELETED_IDS_KEY, JSON.stringify(Array.from(currentDeleted)));
          }
        }

        const deleted = getDeletedIds();

        // 2. Canonical server state from MongoDB Atlas
        const serverUsers = Array.isArray(data.users)
          ? cleanUsersList(data.users)
          : [];
        const serverClients = Array.isArray(data.clients)
          ? data.clients.filter((c) => !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id)))
          : [];
        const serverTasks = Array.isArray(data.tasks)
          ? data.tasks.filter((t) => !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id)))
          : [];
        const serverPrograms = Array.isArray(data.programs) ? data.programs : [];

        // 3. Instruct backend of any local deletions it might still hold
        if (Array.isArray(data.clients)) {
          data.clients.forEach((c) => {
            if (deleted.has(String(c.id))) {
              fetch(`${apiUrl}/v1/team/clients/${c.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.tasks)) {
          data.tasks.forEach((t) => {
            if (deleted.has(String(t.id))) {
              fetch(`${apiUrl}/v1/team/tasks/${t.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.users)) {
          data.users.forEach((u) => {
            if (deleted.has(String(u.id)) || (u.email && deleted.has(u.email.toLowerCase().trim()))) {
              fetch(`${apiUrl}/v1/team/users/${u.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }

        // 4. Update local storage with authoritative cloud database state (MongoDB Atlas)
        // No resurrecting deleted items! Deletions are final and synced across all accounts.
        localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(serverClients));
        localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(serverTasks));
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(serverUsers));

        if (serverPrograms.length > 0) {
          localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(serverPrograms));
        }

        localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
        notifyListeners();
      }
    } catch {
      // Offline fallback to local storage
    } finally {
      isSyncing = false;
    }
  },

  // ================= USERS MANAGEMENT (ADMIN) =================
  getUsers: () => {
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
          return cleaned;
        }
      }
      if (isInit) {
        return [];
      }
      // Initialize on very first launch only
      const initial = cleanUsersList(INITIAL_ACCOUNTS);
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(initial));
      localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
      return initial;
    } catch {
      return cleanUsersList(INITIAL_ACCOUNTS);
    }
  },

  saveUsers: (users) => {
    try {
      const cleaned = cleanUsersList(users);
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(cleaned));
      notifyListeners();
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

    // Check duplicate email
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

    // Sync to backend in background
    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }

    return { success: true, user: newUser };
  },

  updateUser: (id, updates) => {
    const users = teamStore.getUsers();
    const userIndex = users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return { success: false, error: "User not found." };
    }

    // Check email uniqueness if email is changed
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

    // If the updated user is the currently logged in user, update active session
    const current = teamStore.getCurrentUser();
    if (current && current.id === id) {
      localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(updatedUser));
      notifyListeners();
    }

    // Sync to backend in background
    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }

    return { success: true, user: updatedUser };
  },

  deleteUser: (id) => {
    const users = teamStore.getUsers();
    const target = users.find((u) => u.id === id);
    if (!target) {
      return { success: false, error: "User not found." };
    }

    // Safety: ensure at least one administrator remains
    if (target.isAdmin) {
      const remainingAdmins = users.filter((u) => u.id !== id && u.isAdmin);
      if (remainingAdmins.length === 0) {
        return {
          success: false,
          error: "Cannot delete the only remaining administrator account.",
        };
      }
    }

    // Record tombstone permanently
    recordDeletedId(id);
    if (target.email) recordDeletedId(target.email);

    const updatedUsers = users.filter((u) => u.id !== id);
    teamStore.saveUsers(updatedUsers);

    // Reassign tasks that were assigned to the deleted user to "reminder" so they don't break
    const tasks = teamStore.getTasks();
    const remappedTasks = tasks.map((t) =>
      t.assignedToId === id ? { ...t, assignedToId: "reminder" } : t
    );
    teamStore.saveTasks(remappedTasks);

    // If the deleted user is the current user, log out
    const current = teamStore.getCurrentUser();
    if (current && current.id === id) {
      teamStore.logout();
    }

    // Sync to backend in background
    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/users/${id}`, {
        method: "DELETE",
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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

    // 1. Authenticate with backend API if available
    const apiUrl = getApiUrl();
    if (apiUrl) {
      try {
        const resp = await fetch(`${apiUrl}/v1/team/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
        });
        const data = await resp.json();
        if (resp.ok && data.success && data.user) {
          localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(data.user));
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

    // 2. Local fallback verification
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
    localStorage.removeItem(STORAGE_AUTH_SESSION);
    notifyListeners();
  },

  getCurrentUser: () => {
    try {
      const data = localStorage.getItem(STORAGE_AUTH_SESSION);
      if (data) {
        const parsed = JSON.parse(data);
        // Verify user still exists in current active users list
        const users = teamStore.getUsers();
        const active = users.find((u) => u.id === parsed.id);
        if (active) return active;
      }
      return null;
    } catch {
      return null;
    }
  },

  // ================= CLIENTS (OPENED FILES - SHARED) =================
  getClients: () => {
    try {
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_CLIENTS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (c) => c && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))
          );
        }
      }
      return [];
    } catch {
      return [];
    }
  },

  saveClients: (clients) => {
    try {
      const deleted = getDeletedIds();
      const clean = (clients || []).filter(
        (c) => c && !deleted.has(String(c.id)) && !LEGACY_MOCK_CLIENT_IDS.has(String(c.id))
      );
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clean));
      notifyListeners();
      broadcastChange();
    } catch (e) {
      console.error("Failed to save clients:", e);
    }
  },

  addClient: (clientData) => {
    const clients = teamStore.getClients();
    const newClient = {
      fullName: clientData.fullName.trim(),
      phone: clientData.phone.trim(),
      email: clientData.email ? clientData.email.trim() : "",
      program: clientData.program || "General Immigration",
      notes: clientData.notes ? clientData.notes.trim() : "",
      id: `cli_${Date.now()}`,
      status: clientData.status || "Active",
      createdAt: new Date().toISOString().split("T")[0],
    };
    const updated = [newClient, ...clients];
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      })
        .then(() => teamStore.syncWithBackend())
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
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedClient) {
      fetch(`${apiUrl}/v1/team/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedClient),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }
  },

  deleteClient: (id) => {
    recordDeletedId(id);
    const clients = teamStore.getClients();
    const updated = clients.filter((c) => c.id !== id && !getDeletedIds().has(String(c.id)));
    teamStore.saveClients(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/clients/${id}`, {
        method: "DELETE",
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }
  },

  // ================= TASKS (VISIBLE ACROSS ALL MEMBERS) =================
  getTasks: () => {
    try {
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_TASKS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (t) => t && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))
          );
        }
      }
      return [];
    } catch {
      return [];
    }
  },

  saveTasks: (tasks) => {
    try {
      const deleted = getDeletedIds();
      const clean = (tasks || []).filter(
        (t) => t && !deleted.has(String(t.id)) && !LEGACY_MOCK_TASK_IDS.has(String(t.id))
      );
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
    const newTask = {
      ...taskData,
      id: taskData.id || `tsk_${Date.now()}`,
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
    const updated = [newTask, ...tasks];
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }

    return newTask;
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
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedTask) {
      fetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }
  },

  deleteChecklistItem: (taskId, checkId) => {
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
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedTask) {
      fetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedTask) {
      fetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl && updatedTask) {
      fetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }

    return updatedTask;
  },

  deleteTask: (taskId) => {
    recordDeletedId(taskId);
    const tasks = teamStore.getTasks();
    const updated = tasks.filter((t) => t.id !== taskId && !getDeletedIds().has(String(t.id)));
    teamStore.saveTasks(updated);

    const apiUrl = getApiUrl();
    if (apiUrl) {
      fetch(`${apiUrl}/v1/team/tasks/${taskId}`, {
        method: "DELETE",
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
    }
  },

  getTeamMembers: () => teamStore.getUsers(),

  // ================= PROGRAMS MANAGEMENT =================
  getPrograms: () => {
    try {
      const data = localStorage.getItem(STORAGE_PROGRAMS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(INITIAL_PROGRAMS));
      return INITIAL_PROGRAMS;
    } catch {
      return INITIAL_PROGRAMS;
    }
  },

  savePrograms: (programs) => {
    try {
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(programs));
      notifyListeners();
      broadcastChange();

      const apiUrl = getApiUrl();
      if (apiUrl) {
        fetch(`${apiUrl}/v1/team/programs`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ programs }),
        })
          .then(() => teamStore.syncWithBackend())
          .catch(() => {});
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
      fetch(`${apiUrl}/v1/team/programs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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

    // Also update existing client records that were linked to oldName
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
      fetch(`${apiUrl}/v1/team/programs`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldName: trimmedOld, newName: trimmedNew }),
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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
      fetch(`${apiUrl}/v1/team/programs/${encodeURIComponent(name)}`, {
        method: "DELETE",
      })
        .then(() => teamStore.syncWithBackend())
        .catch(() => {});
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

  // 2. High-frequency background sync every 2.5 seconds when tab is visible
  setInterval(() => {
    if (document.visibilityState === "visible") {
      teamStore.syncWithBackend();
    }
  }, 2500);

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

// Automatically start real-time sync on launch
if (typeof window !== "undefined") {
  startRealtimeSync();
}
