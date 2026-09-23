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

// Save data
const save = () => {
  try {
    writeFileSync(dbPath, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error.message);
  }
};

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
        status: submission.status || 'new',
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
  }
};

console.log('✅ JSON database initialized');
