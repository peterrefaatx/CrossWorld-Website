import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, 'data.json');

// Initialize database
let db = {
  users: [],
  articles: [],
  testimonials: [],
  submissions: [],
  settings: {
    hero: {
      title_line1: "شريكك القانوني",
      title_line2: "للإقامة في إسبانيا",
      description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني — من إقامة الرحل الرقميين إلى الإقامة الدائمة.",
      accent_word: "إسبانيا"
    }
  },
  _counters: { users: 1, articles: 1, testimonials: 1, submissions: 1 }
};

// Load existing data
if (existsSync(dbPath)) {
  try {
    db = JSON.parse(readFileSync(dbPath, 'utf8'));
  } catch (error) {
    console.error('Error loading database:', error.message);
  }
}

// Ensure invoices and counters are present
if (!db.invoices) db.invoices = [];
if (!db._counters) db._counters = {};
if (!db._counters.invoiceSerial || db._counters.invoiceSerial < 190) {
  db._counters.invoiceSerial = 190;
}

// Ensure team deleted IDs tracking is present
if (!db.teamDeletedIds || !Array.isArray(db.teamDeletedIds)) {
  db.teamDeletedIds = [];
}

// Save data
function save() {
  try {
    writeFileSync(dbPath, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error.message);
  }
}

// Ensure team portal collections are initialized once only (never reseeds after deliberate user deletions)
if (!db.teamInitialized) {
  if (!db.teamUsers || !Array.isArray(db.teamUsers)) {
    db.teamUsers = [];
  }

  if (!db.teamClients || !Array.isArray(db.teamClients)) {
    db.teamClients = [];
  }

  if (!db.teamPrograms || !Array.isArray(db.teamPrograms) || db.teamPrograms.length === 0) {
    db.teamPrograms = [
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
  }

  if (!db.teamTasks || !Array.isArray(db.teamTasks)) {
    db.teamTasks = [];
  }
  db.teamInitialized = true;
  save();
}

// Always filter out any deleted accounts or tombstones
const deletedSet = new Set((db.teamDeletedIds || []).map(String));
deletedSet.add("tm_2");
deletedSet.add("tm_3");
deletedSet.add("tm_4");

if (Array.isArray(db.teamUsers)) {
  let scrubbedLegacyPwd = false;
  db.teamUsers = db.teamUsers
    .filter(
      (u) =>
        u &&
        !deletedSet.has(String(u.id)) &&
        (!u.email || !deletedSet.has(u.email.toLowerCase().trim()))
    )
    .map((u) => {
      if ('password' in u) {
        scrubbedLegacyPwd = true;
        const { password: _pwd, ...safeUser } = u;
        return safeUser;
      }
      return u;
    });
  if (scrubbedLegacyPwd) {
    save();
  }
}
if (Array.isArray(db.teamClients)) {
  db.teamClients = db.teamClients.filter((c) => c && !deletedSet.has(String(c.id)));
}
if (Array.isArray(db.teamTasks)) {
  db.teamTasks = db.teamTasks.filter((t) => t && !deletedSet.has(String(t.id)));
}

// Database operations for JSON file
export const memoryDatabase = {
  // Users
  users: {
    findByEmail: (email) => db.users.find(u => u.email === email),
    findById: (id) => db.users.find(u => u.id === parseInt(id) || u.id?.toString() === id?.toString()),
    findAll: () => db.users,
    create: (user) => {
      const newUser = { ...user, id: db._counters.users++, created_at: new Date().toISOString() };
      db.users.push(newUser);
      save();
      return newUser;
    },
    update: (id, data) => {
      const index = db.users.findIndex(u => u.id === parseInt(id) || u.id?.toString() === id?.toString());
      if (index === -1) return null;
      db.users[index] = { ...db.users[index], ...data };
      save();
      return db.users[index];
    },
    delete: (id) => {
      const index = db.users.findIndex(u => u.id === parseInt(id) || u.id?.toString() === id?.toString());
      if (index === -1) return false;
      db.users.splice(index, 1);
      save();
      return true;
    }
  },

  // Articles
  articles: {
    findAll: () => db.articles.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findPublished: () => db.articles.filter(a => a.published).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findById: (id) => db.articles.find(a => a.id === parseInt(id)),
    create: (article) => {
      const newArticle = {
        ...article,
        id: db._counters.articles++,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.articles.push(newArticle);
      save();
      return newArticle;
    },
    update: (id, data) => {
      const index = db.articles.findIndex(a => a.id === parseInt(id));
      if (index === -1) return null;
      db.articles[index] = { ...db.articles[index], ...data, updated_at: new Date().toISOString() };
      save();
      return db.articles[index];
    },
    delete: (id) => {
      const index = db.articles.findIndex(a => a.id === parseInt(id));
      if (index === -1) return false;
      db.articles.splice(index, 1);
      save();
      return true;
    }
  },

  // Testimonials
  testimonials: {
    findAll: () => db.testimonials.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findPublished: () => db.testimonials.filter(t => t.published && t.status === 'approved').sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findByStatus: (status) => db.testimonials.filter(t => t.status === status).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findById: (id) => db.testimonials.find(t => t.id === parseInt(id)),
    create: (testimonial) => {
      const newTestimonial = {
        ...testimonial,
        id: db._counters.testimonials++,
        created_at: new Date().toISOString()
      };
      db.testimonials.push(newTestimonial);
      save();
      return newTestimonial;
    },
    update: (id, data) => {
      const index = db.testimonials.findIndex(t => t.id === parseInt(id));
      if (index === -1) return null;
      db.testimonials[index] = { ...db.testimonials[index], ...data };
      save();
      return db.testimonials[index];
    },
    delete: (id) => {
      const index = db.testimonials.findIndex(t => t.id === parseInt(id));
      if (index === -1) return false;
      db.testimonials.splice(index, 1);
      save();
      return true;
    }
  },

  // Submissions
  submissions: {
    findAll: () => db.submissions.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    findById: (id) => db.submissions.find(s => s.id === parseInt(id)),
    create: (submission) => {
      const now = new Date().toISOString();
      const newSubmission = {
        ...submission,
        status: 'new',
        id: db._counters.submissions++,
        created_at: now,
        created_date: now
      };
      db.submissions.push(newSubmission);
      save();
      return newSubmission;
    },
    update: (id, data) => {
      const index = db.submissions.findIndex(s => s.id === parseInt(id));
      if (index === -1) return null;
      db.submissions[index] = { ...db.submissions[index], ...data };
      save();
      return db.submissions[index];
    },
    delete: (id) => {
      const index = db.submissions.findIndex(s => s.id === parseInt(id));
      if (index === -1) return false;
      db.submissions.splice(index, 1);
      save();
      return true;
    }
  },

  // Settings
  settings: {
    get: () => db.settings || {
      hero: {
        title_line1: "شريكك القانوني",
        title_line2: "للإقامة في إسبانيا",
        description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني — من إقامة الرحل الرقميين إلى الإقامة الدائمة.",
        accent_word: "إسبانيا"
      }
    },
    update: (data) => {
      db.settings = { ...db.settings, ...data };
      save();
      return db.settings;
    }
  },

  // Invoices
  invoices: {
    getNextSerial: (year = 2026) => {
      const serial = db._counters?.invoiceSerial || 190;
      return {
        serial,
        invoiceNumber: `CW${year}INV${serial}`
      };
    },
    findAll: () => [...(db.invoices || [])].reverse(),
    findById: (id) => (db.invoices || []).find(inv => inv.id === parseInt(id) || inv.id?.toString() === id?.toString()),
    findByNumber: (invoiceNumber) => (db.invoices || []).find(inv => inv.invoiceNumber === invoiceNumber),
    save: (invoiceData) => {
      if (!db.invoices) db.invoices = [];
      if (!db._counters) db._counters = {};
      if (!db._counters.invoiceSerial || db._counters.invoiceSerial < 190) {
        db._counters.invoiceSerial = 190;
      }

      let issueYear = 2026;
      if (invoiceData.issueDate) {
        const yearMatch = String(invoiceData.issueDate).match(/^(\d{4})/);
        if (yearMatch) {
          issueYear = parseInt(yearMatch[1], 10);
        } else {
          const d = new Date(invoiceData.issueDate);
          issueYear = !isNaN(d.getFullYear()) ? d.getFullYear() : 2026;
        }
      }
      let invoiceNumber = invoiceData.invoiceNumber;

      const serialMatch = String(invoiceNumber || '').match(/\d+$/);
      let serialNum = serialMatch ? parseInt(serialMatch[0], 10) : db._counters.invoiceSerial;

      if (!invoiceNumber || !invoiceNumber.startsWith(`CW${issueYear}INV`)) {
        invoiceNumber = `CW${issueYear}INV${serialNum}`;
      }

      // Check if existing invoice by invoiceNumber or id
      const existingIdx = db.invoices.findIndex(inv => 
        (invoiceData.id && (inv.id === parseInt(invoiceData.id) || inv.id?.toString() === invoiceData.id?.toString())) ||
        (invoiceNumber && inv.invoiceNumber === invoiceNumber)
      );

      let savedRecord;
      if (existingIdx !== -1) {
        savedRecord = {
          ...db.invoices[existingIdx],
          ...invoiceData,
          invoiceNumber,
          updated_at: new Date().toISOString()
        };
        db.invoices[existingIdx] = savedRecord;
      } else {
        const newId = (db._counters.invoices = (db._counters.invoices || 0) + 1);
        savedRecord = {
          ...invoiceData,
          id: newId,
          invoiceNumber,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        db.invoices.push(savedRecord);
        
        // Advance global serial counter if this invoice used or exceeded current serial
        if (serialNum >= db._counters.invoiceSerial) {
          db._counters.invoiceSerial = serialNum + 1;
        }
      }

      save();
      const nextSerial = db._counters.invoiceSerial;
      return {
        invoice: savedRecord,
        nextSerial,
        nextInvoiceNumber: `CW${issueYear}INV${nextSerial}`
      };
    },
    delete: (id) => {
      const index = (db.invoices || []).findIndex(inv => inv.id === parseInt(id) || inv.id?.toString() === id?.toString());
      if (index === -1) return false;
      db.invoices.splice(index, 1);
      save();
      return true;
    }
  },

  // Team Users
  teamUsers: {
    findAll: () => {
      const deleted = new Set((db.teamDeletedIds || []).map(String));
      return (db.teamUsers || []).filter(
        (u) =>
          u &&
          !deleted.has(String(u.id)) &&
          (!u.email || !deleted.has(u.email.toLowerCase().trim()))
      );
    },
    findById: (id) => (db.teamUsers || []).find((u) => u.id === id),
    findByEmail: (email) =>
      (db.teamUsers || []).find(
        (u) => u.email.toLowerCase() === email.toLowerCase().trim()
      ),
    save: (user) => {
      if (!db.teamUsers) db.teamUsers = [];
      const { password: _pwd, ...safeUser } = user || {};
      const cleanEmail = safeUser.email.toLowerCase().trim();
      const existingIdx = db.teamUsers.findIndex(
        (u) => u.id === safeUser.id || u.email.toLowerCase() === cleanEmail
      );
      if (existingIdx !== -1) {
        const { password: _prevPwd, ...existingSafe } = db.teamUsers[existingIdx] || {};
        db.teamUsers[existingIdx] = {
          ...existingSafe,
          ...safeUser,
          email: cleanEmail,
          updatedAt: new Date().toISOString(),
        };
        save();
        return db.teamUsers[existingIdx];
      }
      const newUser = {
        ...safeUser,
        id: safeUser.id || `tm_${Date.now()}`,
        email: cleanEmail,
        createdAt: new Date().toISOString(),
      };
      db.teamUsers.push(newUser);
      save();
      return newUser;
    },
    delete: (id) => {
      if (!db.teamDeletedIds) db.teamDeletedIds = [];
      if (!db.teamDeletedIds.includes(String(id))) {
        db.teamDeletedIds.push(String(id));
      }
      const idx = (db.teamUsers || []).findIndex((u) => u.id === id);
      if (idx !== -1) {
        const u = db.teamUsers[idx];
        if (u && u.email && !db.teamDeletedIds.includes(u.email.toLowerCase())) {
          db.teamDeletedIds.push(u.email.toLowerCase());
        }
        db.teamUsers.splice(idx, 1);
      }
      save();
      return true;
    },
  },

  // Team Clients (Opened Files)
  teamClients: {
    findAll: () => {
      const deleted = new Set((db.teamDeletedIds || []).map(String));
      return (db.teamClients || []).filter((c) => c && !deleted.has(String(c.id)));
    },
    findById: (id) => (db.teamClients || []).find((c) => c.id === id),
    save: (client) => {
      if (!db.teamClients) db.teamClients = [];
      const idx = db.teamClients.findIndex((c) => c.id === client.id);
      if (idx !== -1) {
        db.teamClients[idx] = {
          ...db.teamClients[idx],
          ...client,
          updatedAt: new Date().toISOString(),
        };
        save();
        return db.teamClients[idx];
      }
      const newClient = {
        ...client,
        id: client.id || `cli_${Date.now()}`,
        createdAt: client.createdAt || new Date().toISOString().split("T")[0],
      };
      db.teamClients.unshift(newClient);
      save();
      return newClient;
    },
    delete: (id) => {
      if (!db.teamDeletedIds) db.teamDeletedIds = [];
      if (!db.teamDeletedIds.includes(String(id))) {
        db.teamDeletedIds.push(String(id));
      }
      const idx = (db.teamClients || []).findIndex((c) => c.id === id);
      if (idx !== -1) {
        db.teamClients.splice(idx, 1);
      }
      save();
      return true;
    },
  },

  // Team Tasks
  teamTasks: {
    findAll: () => {
      const deleted = new Set((db.teamDeletedIds || []).map(String));
      return (db.teamTasks || []).filter((t) => t && !deleted.has(String(t.id)));
    },
    findById: (id) => (db.teamTasks || []).find((t) => t.id === id),
    save: (task) => {
      if (!db.teamTasks) db.teamTasks = [];
      const idx = db.teamTasks.findIndex((t) => t.id === task.id);
      if (idx !== -1) {
        db.teamTasks[idx] = {
          ...db.teamTasks[idx],
          ...task,
          updatedAt: new Date().toISOString(),
        };
        save();
        return db.teamTasks[idx];
      }
      const newTask = {
        ...task,
        id: task.id || `tsk_${Date.now()}`,
        createdAt: task.createdAt || new Date().toISOString().split("T")[0],
      };
      db.teamTasks.unshift(newTask);
      save();
      return newTask;
    },
    delete: (id) => {
      if (!db.teamDeletedIds) db.teamDeletedIds = [];
      if (!db.teamDeletedIds.includes(String(id))) {
        db.teamDeletedIds.push(String(id));
      }
      const idx = (db.teamTasks || []).findIndex((t) => t.id === id);
      if (idx !== -1) {
        db.teamTasks.splice(idx, 1);
      }
      save();
      return true;
    },
  },

  // Team Programs
  teamPrograms: {
    findAll: () => db.teamPrograms || [],
    saveAll: (programs) => {
      if (Array.isArray(programs)) {
        db.teamPrograms = programs;
        save();
      }
      return db.teamPrograms || [];
    },
    add: (name) => {
      if (!db.teamPrograms) db.teamPrograms = [];
      const trimmed = (name || "").trim();
      if (!trimmed) return { success: false, error: "Program name is required" };
      const exists = db.teamPrograms.some(
        (p) => p.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) return { success: false, error: "Program already exists" };
      db.teamPrograms.push(trimmed);
      save();
      return { success: true, program: trimmed, programs: db.teamPrograms };
    },
    update: (oldName, newName) => {
      if (!db.teamPrograms) db.teamPrograms = [];
      const trimmedNew = (newName || "").trim();
      if (!trimmedNew) return { success: false, error: "New program name is required" };
      const idx = db.teamPrograms.findIndex(
        (p) => p.toLowerCase() === (oldName || "").trim().toLowerCase()
      );
      if (idx === -1) return { success: false, error: "Program not found" };

      const duplicate = db.teamPrograms.some(
        (p, i) => i !== idx && p.toLowerCase() === trimmedNew.toLowerCase()
      );
      if (duplicate) return { success: false, error: "A program with this name already exists" };

      db.teamPrograms[idx] = trimmedNew;

      // Update associated client files
      if (Array.isArray(db.teamClients)) {
        db.teamClients.forEach((client) => {
          if (client.program === oldName) {
            client.program = trimmedNew;
          }
        });
      }

      save();
      return { success: true, programs: db.teamPrograms };
    },
    delete: (name) => {
      if (!db.teamPrograms) return false;
      const target = (name || "").trim().toLowerCase();
      const initialLen = db.teamPrograms.length;
      db.teamPrograms = db.teamPrograms.filter(
        (p) => p.trim().toLowerCase() !== target
      );
      if (db.teamPrograms.length !== initialLen) {
        save();
        return true;
      }
      return false;
    },
  },

  // Data Center Research Workspace (Shared collections, internal notes, audit logs)
  datacenter: {
    getWorkspace: () => {
      if (!db.datacenterWorkspace) {
        db.datacenterWorkspace = {
          version: 0,
          savedIds: [],
          collections: [],
          recordNotes: {},
          auditLogs: [],
          updatedAt: null,
          updatedBy: '',
        };
      }
      return {
        ...db.datacenterWorkspace,
        version: Number(db.datacenterWorkspace.version || 0),
      };
    },
    saveWorkspace: ({
      savedIds = [],
      collections = [],
      recordNotes = {},
      actor = 'team',
      expectedVersion = null,
    }) => {
      const prev = db.datacenterWorkspace || { version: 0, savedIds: [], auditLogs: [] };
      const currentVersion = Number(prev.version || 0);
      if (
        expectedVersion !== null &&
        expectedVersion !== undefined &&
        Number(expectedVersion) !== currentVersion
      ) {
        const err = new Error('Workspace version conflict');
        err.code = 'VERSION_CONFLICT';
        err.current = {
          ...prev,
          version: currentVersion,
        };
        throw err;
      }

      const prevSavedSet = new Set(Array.isArray(prev.savedIds) ? prev.savedIds : []);
      const nextSavedSet = new Set(Array.isArray(savedIds) ? savedIds : []);
      const addedSavedCount = [...nextSavedSet].filter((id) => !prevSavedSet.has(id)).length;
      const removedSavedCount = [...prevSavedSet].filter((id) => !nextSavedSet.has(id)).length;
      const nextVersion = currentVersion + 1;

      const logEntry = {
        timestamp: new Date().toISOString(),
        actor: String(actor || 'team').slice(0, 160),
        version: nextVersion,
        savedCount: nextSavedSet.size,
        addedSavedCount,
        removedSavedCount,
        collectionsCount: Array.isArray(collections) ? collections.length : 0,
        collectionIds: Array.isArray(collections)
          ? collections.map((c) => String(c?.id || '')).filter(Boolean).slice(0, 50)
          : [],
        notesCount: recordNotes ? Object.keys(recordNotes).length : 0,
      };
      db.datacenterWorkspace = {
        version: nextVersion,
        savedIds,
        collections,
        recordNotes,
        updatedBy: actor,
        updatedAt: new Date().toISOString(),
        auditLogs: [logEntry, ...(prev.auditLogs || [])].slice(0, 100),
      };
      save();
      return db.datacenterWorkspace;
    },
    getAuditLogs: () => {
      return (db.datacenterWorkspace?.auditLogs || []).slice(0, 100);
    },
  },
};

console.log('✅ JSON database initialized');
