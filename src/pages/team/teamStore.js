import { useState, useEffect } from "react";

// Initial seed data for team members
const INITIAL_TEAM_MEMBERS = [
  { id: "tm_1", name: "Michel Refaat", role: "Legal Director", avatar: "MR", color: "bg-blue-600" },
  { id: "tm_2", name: "Mina Samir", role: "Senior Immigration Lawyer", avatar: "MS", color: "bg-emerald-600" },
  { id: "tm_3", name: "Sara Ahmed", role: "Case Coordinator", avatar: "SA", color: "bg-purple-600" },
  { id: "tm_4", name: "Karim Tarek", role: "Legal Assistant", avatar: "KT", color: "bg-amber-600" },
];

// Initial seed data for opened client files (Expedientes)
const INITIAL_FILES = [
  {
    id: "CW-2026-081",
    client: {
      fullName: "Mina Kamal Aziz",
      phone: "+34612345678",
      email: "mina.kamal@example.com",
      nationality: "Egyptian",
      passportOrNie: "A28194012 / Y9812401M",
    },
    procedure: {
      type: "nomadas_digitales",
      typeName: "Digital Nomad Visa (3 Years)",
      typeNameAr: "إقامة الرحل الرقميين (ديجيتال نوماد 3 سنوات)",
      authority: "UGE_CE",
      authorityName: "UGE Madrid (Grandes Empresas)",
      expedienteNumber: "28/019284/26",
      submissionDate: "2026-10-28",
      targetResolutionDate: "2026-11-20",
    },
    stage: "submitted",
    assignedLawyerId: "tm_2",
    documents: [
      { id: "doc_1", title: "Remote Employment Contract (UK)", category: "contract", date: "2026-10-25", size: "1.4 MB" },
      { id: "doc_2", title: "Social Security Certificate A1", category: "legal", date: "2026-10-26", size: "820 KB" },
      { id: "doc_3", title: "Bank Statements (Last 3 Months)", category: "finance", date: "2026-10-27", size: "2.1 MB" },
      { id: "doc_4", title: "UGE Filing Receipt (Justificante)", category: "receipt", date: "2026-10-28", size: "450 KB" },
    ],
    notes: [
      { id: "n_1", author: "Mina Samir", text: "Expediente submitted to UGE via electronic registry. Awaiting administrative silence or positive resolution.", date: "2026-10-28 11:30" },
      { id: "n_2", author: "Sara Ahmed", text: "Client informed via WhatsApp with the official justificante.", date: "2026-10-28 12:15" },
    ],
    createdAt: "2026-10-20",
    updatedAt: "2026-10-28",
  },
  {
    id: "CW-2026-079",
    client: {
      fullName: "Ahmed Hassan Ibrahim",
      phone: "+34698765432",
      email: "ahmed.hassan@example.com",
      nationality: "Egyptian",
      passportOrNie: "B71829011",
    },
    procedure: {
      type: "arraigo_sociolaboral",
      typeName: "Arraigo Sociolaboral",
      typeNameAr: "تصريح إقامة بالارايجو العمالي",
      authority: "EXTRANJERIA_MADRID",
      authorityName: "Oficina de Extranjería (Calle Silva)",
      expedienteNumber: "28/008471/26",
      submissionDate: "2026-09-14",
      targetResolutionDate: "2026-11-18",
    },
    stage: "requerimiento",
    assignedLawyerId: "tm_1",
    documents: [
      { id: "doc_11", title: "Passport Full Copy", category: "passport", date: "2026-09-10", size: "3.2 MB" },
      { id: "doc_12", title: "Hostelería Employment Contract (40h)", category: "contract", date: "2026-09-12", size: "1.1 MB" },
      { id: "doc_13", title: "Empadronamiento Histórico (2 Years)", category: "padron", date: "2026-09-11", size: "620 KB" },
      { id: "doc_14", title: "Requerimiento Notice - Notificaciones 060", category: "alert", date: "2026-11-10", size: "380 KB" },
    ],
    notes: [
      { id: "n_11", author: "Michel Refaat", text: "URGENT: Extranjería requested updated Vida Laboral from the hiring company. 10 business days deadline.", date: "2026-11-10 16:45" },
    ],
    createdAt: "2026-09-05",
    updatedAt: "2026-11-10",
  },
  {
    id: "CW-2026-083",
    client: {
      fullName: "Maria Clara Dos Santos",
      phone: "+34654321987",
      email: "maria.santos@example.com",
      nationality: "Brazilian",
      passportOrNie: "BR4819201",
    },
    procedure: {
      type: "no_lucrativa",
      typeName: "Non-Lucrative Residency",
      typeNameAr: "الإقامة غير الربحية (إقامة التمويل الذاتي)",
      authority: "CONSULATE",
      authorityName: "Spanish Consulate São Paulo",
      expedienteNumber: "SP/2026/NL-491",
      submissionDate: "2026-11-04",
      targetResolutionDate: "2026-12-05",
    },
    stage: "collecting_docs",
    assignedLawyerId: "tm_2",
    documents: [
      { id: "doc_21", title: "Criminal Record Certificate (Apostilled)", category: "legal", date: "2026-11-01", size: "1.8 MB" },
      { id: "doc_22", title: "Medical Certificate (Format 2026)", category: "medical", date: "2026-11-02", size: "540 KB" },
    ],
    notes: [
      { id: "n_21", author: "Karim Tarek", text: "Waiting for sworn translation of bank investment portfolio (400% IPREM).", date: "2026-11-04 10:00" },
    ],
    createdAt: "2026-11-01",
    updatedAt: "2026-11-04",
  },
  {
    id: "CW-2026-074",
    client: {
      fullName: "Tarek Mohamed El-Sayed",
      phone: "+34623456789",
      email: "tarek.elsayed@example.com",
      nationality: "Egyptian",
      passportOrNie: "A91028471 / Z1092841X",
    },
    procedure: {
      type: "estudio",
      typeName: "Student Stay (FP Grado Superior)",
      typeNameAr: "تصريح دراسة وتدريب مهني (FP)",
      authority: "EXTRANJERIA_MADRID",
      authorityName: "Delegación del Gobierno Madrid",
      expedienteNumber: "28/005912/26",
      submissionDate: "2026-08-20",
      targetResolutionDate: "2026-10-15",
    },
    stage: "favorable",
    assignedLawyerId: "tm_3",
    documents: [
      { id: "doc_31", title: "FP Enrollment Letter & Payment Proof", category: "school", date: "2026-08-15", size: "1.9 MB" },
      { id: "doc_32", title: "Sanitas Student Health Insurance", category: "insurance", date: "2026-08-18", size: "750 KB" },
      { id: "doc_33", title: "RESOLUCIÓN CONCEDIDA (Resolución Favorable)", category: "resolution", date: "2026-10-18", size: "910 KB" },
    ],
    notes: [
      { id: "n_31", author: "Sara Ahmed", text: "Favorable resolution received! Cita for Huellas (fingerprints) booked at Aluche for Nov 24.", date: "2026-10-18 14:20" },
    ],
    createdAt: "2026-08-10",
    updatedAt: "2026-10-18",
  },
];

// Initial seed data for Team Tasks
const INITIAL_TASKS = [
  {
    id: "tsk_1",
    title: "Answer Requerimiento for Ahmed Hassan (Vida Laboral)",
    description: "Submit updated company vida laboral and tax clearance before deadline to Extranjería.",
    fileId: "CW-2026-079",
    clientName: "Ahmed Hassan Ibrahim",
    assignedToId: "tm_1",
    priority: "urgent",
    dueDate: "2026-11-18",
    status: "in_progress",
    checklist: [
      { id: "c1", text: "Contact hiring manager for updated TC2", completed: true },
      { id: "c2", text: "Draft legal response escrito de alegaciones", completed: true },
      { id: "c3", text: "Sign with digital certificate and submit via Mercurio", completed: false },
    ],
    createdAt: "2026-11-10",
  },
  {
    id: "tsk_2",
    title: "Check UGE portal for Mina Kamal Digital Nomad resolution",
    description: "Check if 20 business days administrative silence is reached or if resolution is uploaded.",
    fileId: "CW-2026-081",
    clientName: "Mina Kamal Aziz",
    assignedToId: "tm_2",
    priority: "high",
    dueDate: "2026-11-17",
    status: "todo",
    checklist: [
      { id: "c4", text: "Log into UGE Mercurio portal", completed: false },
      { id: "c5", text: "Download resolution or verify positive silence", completed: false },
    ],
    createdAt: "2026-11-12",
  },
  {
    id: "tsk_3",
    title: "Review sworn translations for Maria Santos Non-Lucrativa",
    description: "Verify bank balance conversion and apostille stamps on Brazilian documents.",
    fileId: "CW-2026-083",
    clientName: "Maria Clara Dos Santos",
    assignedToId: "tm_4",
    priority: "normal",
    dueDate: "2026-11-19",
    status: "todo",
    checklist: [
      { id: "c6", text: "Check IPREM annual amount (min €28,800)", completed: true },
      { id: "c7", text: "Verify sworn translator stamp & registry number", completed: false },
    ],
    createdAt: "2026-11-13",
  },
  {
    id: "tsk_4",
    title: "Prepare TIE Fingerprint file for Tarek El-Sayed",
    description: "Prepare EX-17 form, Modelo 790 012 fee payment sheet, and resolution printout for appointment at Aluche.",
    fileId: "CW-2026-074",
    clientName: "Tarek Mohamed El-Sayed",
    assignedToId: "tm_3",
    priority: "normal",
    dueDate: "2026-11-23",
    status: "in_progress",
    checklist: [
      { id: "c8", text: "Fill EX-17 form with NIE Z1092841X", completed: true },
      { id: "c9", text: "Generate Tasa 790 012 (16.08€)", completed: true },
      { id: "c10", text: "Send package to client with instructions", completed: false },
    ],
    createdAt: "2026-11-10",
  },
];

// Storage keys
const STORAGE_FILES_KEY = "cw_team_files_v1";
const STORAGE_TASKS_KEY = "cw_team_tasks_v1";
const STORAGE_USER_KEY = "cw_team_current_user_v1";

// Simple PubSub event dispatcher so all components stay reactive
const listeners = new Set();
const notifyListeners = () => {
  listeners.forEach((listener) => listener());
};

// Store APIs
export const teamStore = {
  // Get all files
  getFiles: () => {
    try {
      const data = localStorage.getItem(STORAGE_FILES_KEY);
      return data ? JSON.parse(data) : INITIAL_FILES;
    } catch {
      return INITIAL_FILES;
    }
  },

  // Save files
  saveFiles: (files) => {
    try {
      localStorage.setItem(STORAGE_FILES_KEY, JSON.stringify(files));
      notifyListeners();
    } catch (e) {
      console.error("Failed to save files:", e);
    }
  },

  // Add new file
  addFile: (fileData) => {
    const files = teamStore.getFiles();
    const newId = `CW-2026-${String(files.length + 85).padStart(3, "0")}`;
    const newFile = {
      ...fileData,
      id: newId,
      documents: fileData.documents || [],
      notes: fileData.notes || [],
      createdAt: new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };
    const updated = [newFile, ...files];
    teamStore.saveFiles(updated);
    return newFile;
  },

  // Update file stage or properties
  updateFile: (id, updates) => {
    const files = teamStore.getFiles();
    const updated = files.map((f) => {
      if (f.id === id) {
        return {
          ...f,
          ...updates,
          updatedAt: new Date().toISOString().split("T")[0],
        };
      }
      return f;
    });
    teamStore.saveFiles(updated);
  },

  // Add document to file
  addDocument: (fileId, doc) => {
    const files = teamStore.getFiles();
    const updated = files.map((f) => {
      if (f.id === fileId) {
        return {
          ...f,
          documents: [
            ...(f.documents || []),
            {
              id: `doc_${Date.now()}`,
              date: new Date().toISOString().split("T")[0],
              ...doc,
            },
          ],
          updatedAt: new Date().toISOString().split("T")[0],
        };
      }
      return f;
    });
    teamStore.saveFiles(updated);
  },

  // Add note to file
  addNote: (fileId, noteText, authorName = "Team Member") => {
    const files = teamStore.getFiles();
    const updated = files.map((f) => {
      if (f.id === fileId) {
        return {
          ...f,
          notes: [
            {
              id: `n_${Date.now()}`,
              author: authorName,
              text: noteText,
              date: new Date().toISOString().replace("T", " ").slice(0, 16),
            },
            ...(f.notes || []),
          ],
          updatedAt: new Date().toISOString().split("T")[0],
        };
      }
      return f;
    });
    teamStore.saveFiles(updated);
  },

  // Delete file
  deleteFile: (id) => {
    const files = teamStore.getFiles();
    const updated = files.filter((f) => f.id !== id);
    teamStore.saveFiles(updated);
  },

  // Get all tasks
  getTasks: () => {
    try {
      const data = localStorage.getItem(STORAGE_TASKS_KEY);
      return data ? JSON.parse(data) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  },

  // Save tasks
  saveTasks: (tasks) => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
      notifyListeners();
    } catch (e) {
      console.error("Failed to save tasks:", e);
    }
  },

  // Add new task
  addTask: (taskData) => {
    const tasks = teamStore.getTasks();
    const newTask = {
      ...taskData,
      id: `tsk_${Date.now()}`,
      status: taskData.status || "todo",
      checklist: taskData.checklist || [],
      createdAt: new Date().toISOString().split("T")[0],
    };
    const updated = [newTask, ...tasks];
    teamStore.saveTasks(updated);
    return newTask;
  },

  // Toggle task checklist item
  toggleChecklistItem: (taskId, checkId) => {
    const tasks = teamStore.getTasks();
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        const newChecklist = t.checklist.map((item) =>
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

  // Toggle task done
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

  // Delete task
  deleteTask: (taskId) => {
    const tasks = teamStore.getTasks();
    const updated = tasks.filter((t) => t.id !== taskId);
    teamStore.saveTasks(updated);
  },

  // Team members list
  getTeamMembers: () => INITIAL_TEAM_MEMBERS,

  // Current active user
  getCurrentUser: () => {
    try {
      const data = localStorage.getItem(STORAGE_USER_KEY);
      return data ? JSON.parse(data) : INITIAL_TEAM_MEMBERS[0];
    } catch {
      return INITIAL_TEAM_MEMBERS[0];
    }
  },

  // Set active user
  setCurrentUser: (user) => {
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
      notifyListeners();
    } catch (e) {
      console.error("Failed to set user:", e);
    }
  },
};

// React hook to access and subscribe to store updates
export function useTeamData() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const handler = () => setTick((prev) => prev + 1);
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  return {
    files: teamStore.getFiles(),
    tasks: teamStore.getTasks(),
    teamMembers: teamStore.getTeamMembers(),
    currentUser: teamStore.getCurrentUser(),
    store: teamStore,
  };
}

