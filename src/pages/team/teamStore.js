import { useState, useEffect } from "react";

// Initial seed accounts for CrossWorld
export const INITIAL_ACCOUNTS = [
  {
    id: "tm_1",
    email: "michel@crossworldspain.com",
    name: "Michel Refaat",
    role: "Legal Director",
    isAdmin: true,
    avatar: "MR",
    color: "bg-blue-600",
    password: "123",
  },
  {
    id: "tm_2",
    email: "mina@crossworldspain.com",
    name: "Mina Samir",
    role: "Senior Immigration Lawyer",
    isAdmin: false,
    avatar: "MS",
    color: "bg-emerald-600",
    password: "123",
  },
  {
    id: "tm_3",
    email: "sara@crossworldspain.com",
    name: "Sara Ahmed",
    role: "Case Coordinator",
    isAdmin: false,
    avatar: "SA",
    color: "bg-purple-600",
    password: "123",
  },
  {
    id: "tm_4",
    email: "karim@crossworldspain.com",
    name: "Karim Tarek",
    role: "Legal Assistant",
    isAdmin: false,
    avatar: "KT",
    color: "bg-amber-600",
    password: "123",
  },
];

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

// Initial seed: Team Tasks (Standalone general office tasks + Client-linked tasks + Reminders)
// All tasks appear across all members. Tasks can be assigned to a specific member or set as "reminder".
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
    assignedToId: "tm_4", // Karim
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
    assignedToId: "tm_2", // Mina Samir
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
    assignedToId: "tm_2", // Mina Samir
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
    assignedToId: "tm_3", // Sara
    priority: "normal",
    status: "in_progress",
    checklist: [
      { id: "c8", text: "Fill EX-17 form with NIE", completed: true },
      { id: "c9", text: "Download Tasa 790 012 fee sheet", completed: true },
    ],
    createdAt: "2026-11-10",
  },
];

// Persistent storage keys (v5 fresh store)
const STORAGE_USERS_KEY = "cw_team_users_v5";
const STORAGE_CLIENTS_KEY = "cw_team_clients_v5";
const STORAGE_TASKS_KEY = "cw_team_tasks_v5";
const STORAGE_AUTH_SESSION = "cw_team_auth_session_v5";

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

export const teamStore = {
  // ================= USERS MANAGEMENT (ADMIN) =================
  getUsers: () => {
    try {
      const data = localStorage.getItem(STORAGE_USERS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      // Initialize with default seed accounts
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(INITIAL_ACCOUNTS));
      return INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  },

  saveUsers: (users) => {
    try {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
      notifyListeners();
    } catch (e) {
      console.error("Failed to save users:", e);
    }
  },

  addUser: (userData) => {
    const users = teamStore.getUsers();
    const cleanEmail = userData.email.trim().toLowerCase();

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
    };

    const updated = [...users, newUser];
    teamStore.saveUsers(updated);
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

    return { success: true };
  },

  // ================= AUTHENTICATION =================
  login: (email, password) => {
    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();
    const users = teamStore.getUsers();

    const account = users.find(
      (a) => a.email.toLowerCase() === cleanEmail && a.password === cleanPassword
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
        // Verify user still exists in current users list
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
      const data = localStorage.getItem(STORAGE_CLIENTS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(INITIAL_CLIENTS));
      return INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  },

  saveClients: (clients) => {
    try {
      localStorage.setItem(STORAGE_CLIENTS_KEY, JSON.stringify(clients));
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
    return newClient;
  },

  updateClient: (id, updates) => {
    const clients = teamStore.getClients();
    const updated = clients.map((c) => (c.id === id ? { ...c, ...updates } : c));
    teamStore.saveClients(updated);
  },

  deleteClient: (id) => {
    const clients = teamStore.getClients();
    const updated = clients.filter((c) => c.id !== id);
    teamStore.saveClients(updated);
  },

  // ================= TASKS (VISIBLE ACROSS ALL MEMBERS) =================
  getTasks: () => {
    try {
      const data = localStorage.getItem(STORAGE_TASKS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) return parsed;
      }
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(INITIAL_TASKS));
      return INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  },

  saveTasks: (tasks) => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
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
    return newTask;
  },

  toggleChecklistItem: (taskId, checkId) => {
    const tasks = teamStore.getTasks();
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const newChecklist = (t.checklist || []).map((item) =>
          item.id === checkId ? { ...item, completed: !item.completed } : item
        );
        const allDone = newChecklist.length > 0 && newChecklist.every((i) => i.completed);
        return {
          ...t,
          checklist: newChecklist,
          status: allDone ? "done" : t.status === "done" ? "in_progress" : t.status,
        };
      }
      return t;
    });
    teamStore.saveTasks(updated);
  },

  toggleTaskStatus: (taskId) => {
    const tasks = teamStore.getTasks();
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          status: t.status === "done" ? "todo" : "done",
        };
      }
      return t;
    });
    teamStore.saveTasks(updated);
  },

  deleteTask: (taskId) => {
    const tasks = teamStore.getTasks();
    const updated = tasks.filter((t) => t.id !== taskId);
    teamStore.saveTasks(updated);
  },

  getTeamMembers: () => teamStore.getUsers(),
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
    store: teamStore,
  };
}
