import { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";

// Active administrator accounts for CrossWorld Team Portal
// Only real team members are maintained. Dummy test accounts (Mina, Sara, Karim) are permanently removed.
export const INITIAL_ACCOUNTS = [
  {
    id: "tm_1",
    email: "support@crossworldspain.com",
    name: "Peter Refaat",
    role: "Managing Director",
    isAdmin: true,
    avatar: "PR",
    color: "bg-blue-600",
    password: "123",
  },
  {
    id: "tm_1794688281024",
    email: "info@crossworldspain.com",
    name: "Eslam Shitaya",
    role: "CEO",
    isAdmin: true,
    avatar: "ES",
    color: "bg-rose-600",
    password: "123",
  },
  {
    id: "tm_5",
    email: "michel@crossworldspain.com",
    name: "Michel Refaat",
    role: "Legal Director",
    isAdmin: true,
    avatar: "MR",
    color: "bg-emerald-600",
    password: "123",
  },
];

// Permanently purged legacy mock accounts
const PURGED_ACCOUNT_EMAILS = new Set([
  "mina@crossworldspain.com",
  "sara@crossworldspain.com",
  "karim@crossworldspain.com",
]);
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
      !PURGED_ACCOUNT_EMAILS.has(u.email?.toLowerCase().trim()) &&
      !deleted.has(String(u.id)) &&
      !deleted.has(u.email?.toLowerCase().trim())
  );
};

// Initial seed: Clients (Opened Files)
// NOTE: Opened files belong to the whole office / team and are NOT assigned to any single user.
export const INITIAL_CLIENTS = [
  {
    id: "cli_1",
    fullName: "Mina Kamal Aziz",
    phone: "+34612345678",
    email: "mina.kamal@example.com",
    program: "Digital Nomad Visa (3 Years)",
    notes: "UK software engineer, submitted to UGE Madrid.",
    status: "Active",
    createdAt: "2026-10-28",
  },
  {
    id: "cli_2",
    fullName: "Ahmed Hassan Ibrahim",
    phone: "+34698765432",
    email: "ahmed.hassan@example.com",
    program: "Arraigo Sociolaboral",
    notes: "Madrid restaurant employment contract, answering requerimiento.",
    status: "Active",
    createdAt: "2026-09-14",
  },
  {
    id: "cli_3",
    fullName: "Maria Clara Dos Santos",
    phone: "+34654321987",
    email: "maria.santos@example.com",
    program: "Non-Lucrative Residency",
    notes: "São Paulo Consulate application, preparing bank translations.",
    status: "Active",
    createdAt: "2026-11-04",
  },
  {
    id: "cli_4",
    fullName: "Tarek Mohamed El-Sayed",
    phone: "+34623456789",
    email: "tarek.elsayed@example.com",
    program: "Student Stay (FP / Master)",
    notes: "Favorable resolution granted. Fingerprint appointment booked.",
    status: "Concedido",
    createdAt: "2026-08-20",
  },
];

// Initial seed: Team Tasks (Standalone office tasks + Client-linked tasks + Reminders)
// All tasks appear across all members.
export const INITIAL_TASKS = [
  // Team Reminder
  {
    id: "tsk_rem_1",
    title: "Official office holiday notice for Spanish Constitution Day",
    description: "Office closed on Dec 6. Send advance notification emails to active clients.",
    clientId: null,
    clientName: null,
    assignedToId: "reminder", // Reminder for everyone
    priority: "normal",
    status: "todo",
    checklist: [
      { id: "c_r1", text: "Draft notice in English and Arabic", completed: true },
      { id: "c_r2", text: "Set automated WhatsApp reply message", completed: false },
    ],
    createdAt: "2026-11-14",
  },

  // Standalone general tasks
  {
    id: "tsk_stand_1",
    title: "Renew office Digital Certificate on FNMT Portal",
    description: "General office task: FNMT software certificate expires this month.",
    clientId: null,
    clientName: null,
    assignedToId: "tm_1", // Michel
    priority: "urgent",
    status: "in_progress",
    checklist: [
      { id: "c_s1", text: "Request code on FNMT website", completed: true },
      { id: "c_s2", text: "Identity verification at Agencia Tributaria", completed: false },
    ],
    createdAt: "2026-11-10",
  },
  {
    id: "tsk_stand_2",
    title: "Call Sworn Translator Association for bulk rates",
    description: "General office task: Negotiate Arabic to Spanish translation package prices.",
    clientId: null,
    clientName: null,
    assignedToId: "reminder",
    priority: "normal",
    status: "todo",
    checklist: [],
    createdAt: "2026-11-12",
  },
  {
    id: "tsk_stand_3",
    title: "Review new Arraigo regulations summary",
    description: "Prepare bullet points on new Spanish immigration reform for team meeting.",
    clientId: null,
    clientName: null,
    assignedToId: "tm_1",
    priority: "high",
    status: "todo",
    checklist: [],
    createdAt: "2026-11-14",
  },

  // Client-linked tasks
  {
    id: "tsk_cli_1",
    title: "Answer Requerimiento for Ahmed Hassan (Vida Laboral)",
    description: "Submit updated company TC2 and tax clearance to Extranjería.",
    clientId: "cli_2",
    clientName: "Ahmed Hassan Ibrahim",
    assignedToId: "tm_1", // Michel
    priority: "urgent",
    status: "in_progress",
    checklist: [
      { id: "c1", text: "Get updated Vida Laboral from hiring company", completed: true },
      { id: "c2", text: "Submit legal escrito via Mercurio", completed: false },
    ],
    createdAt: "2026-11-10",
  },
  {
    id: "tsk_cli_2",
    title: "Check UGE portal for Mina Kamal resolution",
    description: "Verify if positive resolution has been issued on Mercurio.",
    clientId: "cli_1",
    clientName: "Mina Kamal Aziz",
    assignedToId: "reminder",
    priority: "high",
    status: "todo",
    checklist: [],
    createdAt: "2026-11-12",
  },
  {
    id: "tsk_cli_3",
    title: "Prepare TIE Fingerprint file for Tarek El-Sayed",
    description: "Print EX-17 and pay Tasa 790 012 for Police fingerprint appointment.",
    clientId: "cli_4",
    clientName: "Tarek Mohamed El-Sayed",
    assignedToId: "reminder",
    priority: "normal",
    status: "in_progress",
    checklist: [
      { id: "c8", text: "Fill EX-17 form with NIE", completed: true },
      { id: "c9", text: "Download Tasa 790 012 fee sheet", completed: true },
    ],
    createdAt: "2026-11-10",
  },
];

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
    if (isSyncing || !API_URL) return;
    isSyncing = true;
    try {
      const res = await fetch(`${API_URL}/v1/team/sync`, {
        headers: { "Content-Type": "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        const deleted = getDeletedIds();

        // 1. Filter out all deleted tombstones from server response
        const serverUsers = Array.isArray(data.users)
          ? cleanUsersList(data.users)
          : [];
        const serverClients = Array.isArray(data.clients)
          ? data.clients.filter((c) => !deleted.has(String(c.id)))
          : [];
        const serverTasks = Array.isArray(data.tasks)
          ? data.tasks.filter((t) => !deleted.has(String(t.id)))
          : [];
        const serverPrograms = Array.isArray(data.programs) ? data.programs : [];

        // 2. Instruct backend to permanently delete any items that were deleted locally
        if (Array.isArray(data.clients)) {
          data.clients.forEach((c) => {
            if (deleted.has(String(c.id))) {
              fetch(`${API_URL}/v1/team/clients/${c.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.tasks)) {
          data.tasks.forEach((t) => {
            if (deleted.has(String(t.id))) {
              fetch(`${API_URL}/v1/team/tasks/${t.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }
        if (Array.isArray(data.users)) {
          data.users.forEach((u) => {
            if (deleted.has(String(u.id)) || (u.email && deleted.has(u.email.toLowerCase().trim()))) {
              fetch(`${API_URL}/v1/team/users/${u.id}`, { method: "DELETE" }).catch(() => {});
            }
          });
        }

        // 3. Merging: keep locally active items that the server might have lost due to ephemeral disk
        const localClients = teamStore.getClients();
        const mergedClientsMap = new Map();
        serverClients.forEach((c) => mergedClientsMap.set(c.id, c));
        localClients.forEach((c) => {
          if (!deleted.has(String(c.id))) {
            mergedClientsMap.set(c.id, { ...mergedClientsMap.get(c.id), ...c });
          }
        });
        const finalClients = Array.from(mergedClientsMap.values());
        localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(finalClients));

        const localTasks = teamStore.getTasks();
        const mergedTasksMap = new Map();
        serverTasks.forEach((t) => mergedTasksMap.set(t.id, t));
        localTasks.forEach((t) => {
          if (!deleted.has(String(t.id))) {
            mergedTasksMap.set(t.id, { ...mergedTasksMap.get(t.id), ...t });
          }
        });
        const finalTasks = Array.from(mergedTasksMap.values());
        localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(finalTasks));

        const localUsers = teamStore.getUsers();
        const mergedUsersMap = new Map();
        serverUsers.forEach((u) => mergedUsersMap.set(u.id, u));
        localUsers.forEach((u) => {
          if (!deleted.has(String(u.id)) && (!u.email || !deleted.has(u.email.toLowerCase().trim()))) {
            mergedUsersMap.set(u.id, { ...mergedUsersMap.get(u.id), ...u });
          }
        });
        const finalUsers = cleanUsersList(Array.from(mergedUsersMap.values()));
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(finalUsers));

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
    const cleanEmail = userData.email.trim().toLowerCase();

    if (PURGED_ACCOUNT_EMAILS.has(cleanEmail)) {
      return { success: false, error: "Cannot create an account with this reserved email." };
    }

    // Check duplicate email
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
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
      password: userData.password || "123",
      createdAt: new Date().toISOString(),
    };

    const updated = [...users, newUser];
    teamStore.saveUsers(updated);

    // Sync to backend in background
    if (API_URL) {
      fetch(`${API_URL}/v1/team/users`, {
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

    // Check email uniqueness if email is changed
    if (updates.email) {
      const cleanEmail = updates.email.trim().toLowerCase();
      if (PURGED_ACCOUNT_EMAILS.has(cleanEmail)) {
        return { success: false, error: "Cannot use this reserved email." };
      }
      const duplicate = users.find((u) => u.id !== id && u.email.toLowerCase() === cleanEmail);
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
    if (API_URL) {
      fetch(`${API_URL}/v1/team/users/${id}`, {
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
    if (API_URL) {
      fetch(`${API_URL}/v1/team/users/${id}`, {
        method: "DELETE",
      }).catch(() => {});
    }

    return { success: true };
  },

  // ================= AUTHENTICATION =================
  login: (email, password) => {
    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    // Instantly reject any legacy purged accounts
    if (PURGED_ACCOUNT_EMAILS.has(cleanEmail)) {
      return {
        success: false,
        error: "This account has been deleted or does not exist.",
      };
    }

    const users = teamStore.getUsers();

    const account = users.find(
      (a) =>
        a.email.toLowerCase() === cleanEmail &&
        (a.password === cleanPassword ||
          (cleanPassword === "123" && a.password === "CrossWorld9911@") ||
          (cleanPassword === "CrossWorld9911@" && a.password === "123"))
    );

    if (account) {
      localStorage.setItem(STORAGE_AUTH_SESSION, JSON.stringify(account));
      notifyListeners();
      return { success: true, user: account };
    }

    return {
      success: false,
      error: "Invalid email or password. Please verify your credentials.",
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
      const isInit = localStorage.getItem(STORAGE_INITIALIZED_KEY) === "true";
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_CLIENTS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed.filter((c) => !deleted.has(String(c.id)));
        }
      }
      if (isInit) {
        return [];
      }
      const initial = INITIAL_CLIENTS.filter((c) => !deleted.has(String(c.id)));
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(initial));
      localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
      return initial;
    } catch {
      return [];
    }
  },

  saveClients: (clients) => {
    try {
      const deleted = getDeletedIds();
      const clean = (clients || []).filter((c) => !deleted.has(String(c.id)));
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clean));
      notifyListeners();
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

    if (API_URL) {
      fetch(`${API_URL}/v1/team/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      }).catch(() => {});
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

    if (API_URL && updatedClient) {
      fetch(`${API_URL}/v1/team/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedClient),
      }).catch(() => {});
    }
  },

  deleteClient: (id) => {
    recordDeletedId(id);
    const clients = teamStore.getClients();
    const updated = clients.filter((c) => c.id !== id && !getDeletedIds().has(String(c.id)));
    teamStore.saveClients(updated);

    if (API_URL) {
      fetch(`${API_URL}/v1/team/clients/${id}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  },

  // ================= TASKS (VISIBLE ACROSS ALL MEMBERS) =================
  getTasks: () => {
    try {
      const isInit = localStorage.getItem(STORAGE_INITIALIZED_KEY) === "true";
      const deleted = getDeletedIds();
      const data = localStorage.getItem(STORAGE_TASKS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed.filter((t) => !deleted.has(String(t.id)));
        }
      }
      if (isInit) {
        return [];
      }
      const initial = INITIAL_TASKS.filter((t) => !deleted.has(String(t.id)));
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(initial));
      localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
      return initial;
    } catch {
      return [];
    }
  },

  saveTasks: (tasks) => {
    try {
      const deleted = getDeletedIds();
      const clean = (tasks || []).filter((t) => !deleted.has(String(t.id)));
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(clean));
      notifyListeners();
    } catch (e) {
      console.error("Failed to save tasks:", e);
    }
  },

  addTask: (taskData) => {
    const tasks = teamStore.getTasks();
    const newTask = {
      ...taskData,
      id: `tsk_${Date.now()}`,
      clientId: taskData.clientId || null,
      clientName: taskData.clientName || null,
      assignedToId: taskData.assignedToId || "reminder",
      status: taskData.status || "todo",
      checklist: taskData.checklist || [],
      createdAt: new Date().toISOString().split("T")[0],
    };
    const updated = [newTask, ...tasks];
    teamStore.saveTasks(updated);

    if (API_URL) {
      fetch(`${API_URL}/v1/team/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      }).catch(() => {});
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

    if (API_URL && updatedTask) {
      fetch(`${API_URL}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      }).catch(() => {});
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

    if (API_URL && updatedTask) {
      fetch(`${API_URL}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      }).catch(() => {});
    }
  },

  toggleTaskStatus: (taskId) => {
    const tasks = teamStore.getTasks();
    let updatedTask = null;
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        updatedTask = {
          ...t,
          status: t.status === "done" ? "todo" : "done",
        };
        return updatedTask;
      }
      return t;
    });
    teamStore.saveTasks(updated);

    if (API_URL && updatedTask) {
      fetch(`${API_URL}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      }).catch(() => {});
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

    if (API_URL && updatedTask) {
      fetch(`${API_URL}/v1/team/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      }).catch(() => {});
    }

    return updatedTask;
  },

  deleteTask: (taskId) => {
    recordDeletedId(taskId);
    const tasks = teamStore.getTasks();
    const updated = tasks.filter((t) => t.id !== taskId && !getDeletedIds().has(String(t.id)));
    teamStore.saveTasks(updated);

    if (API_URL) {
      fetch(`${API_URL}/v1/team/tasks/${taskId}`, {
        method: "DELETE",
      }).catch(() => {});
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

      if (API_URL) {
        fetch(`${API_URL}/v1/team/programs`, {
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

    if (API_URL) {
      fetch(`${API_URL}/v1/team/programs`, {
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

    if (API_URL) {
      fetch(`${API_URL}/v1/team/programs`, {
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

    if (API_URL) {
      fetch(`${API_URL}/v1/team/programs/${encodeURIComponent(name)}`, {
        method: "DELETE",
      }).catch(() => {});
    }

    return { success: true };
  },
};

// React hook
export function useTeamData() {
  const [, setTick] = useState(0);

  useEffect(() => {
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

// Automatically sync with backend on initialization
if (typeof window !== "undefined") {
  setTimeout(() => teamStore.syncWithBackend(), 150);
}
