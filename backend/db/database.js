import mongoose from 'mongoose';
import { memoryDatabase } from './memoryDb.js';
import UserModel from '../models/mongoose/User.js';
import ArticleModel from '../models/Article.js';
import TestimonialModel from '../models/Testimonial.js';
import SubmissionModel from '../models/Submission.js';
import TeamClientModel from '../models/TeamClient.js';
import TeamTaskModel from '../models/TeamTask.js';
import TeamUserModel from '../models/TeamUser.js';
import TeamProgramModel from '../models/TeamProgram.js';
import TeamTombstoneModel from '../models/TeamTombstone.js';
import DataCenterWorkspaceModel from '../models/DataCenterWorkspace.js';
import InvoiceModel from '../models/Invoice.js';
import SiteSettingModel from '../models/SiteSetting.js';

let useMongoDB = false;

// Check if MongoDB is connected and synchronize models
export const setMongoDBStatus = async (status) => {
  useMongoDB = status;
  console.log(`📊 Database mode: ${useMongoDB ? 'MongoDB Atlas' : 'JSON file'}`);

  if (useMongoDB) {
    try {
      // Sync/migrate existing data.json team users to MongoDB if empty (strip any legacy password)
      const userCount = await TeamUserModel.countDocuments();
      if (userCount === 0) {
        const jsonUsers = await memoryDatabase.teamUsers.findAll();
        for (const u of jsonUsers) {
          const { password: _pwd, ...safeUser } = u || {};
          await TeamUserModel.findOneAndUpdate({ id: safeUser.id }, { $set: safeUser }, { upsert: true });
        }
      }
      // Purge any legacy plaintext passwords previously stored on team_users documents
      await TeamUserModel.updateMany(
        { password: { $exists: true } },
        { $unset: { password: '' } }
      ).catch(() => {});

      // Sync programs if empty
      const progCount = await TeamProgramModel.countDocuments();
      if (progCount === 0) {
        const jsonProgs = await memoryDatabase.teamPrograms.findAll();
        for (const name of jsonProgs) {
          await TeamProgramModel.findOneAndUpdate({ name }, { $set: { name } }, { upsert: true });
        }
      }

      // Migrate existing data.json settings & invoices into MongoDB once if collections are empty
      const existingSetting = await SiteSettingModel.findOne({ key: 'global_site_settings' });
      if (!existingSetting) {
        const memSettings = memoryDatabase.settings.get();
        const memSerial = memoryDatabase.invoices.getNextSerial()?.serial || 190;
        const memInvoices = memoryDatabase.invoices.findAll();
        await SiteSettingModel.create({
          key: 'global_site_settings',
          hero: memSettings?.hero || memSettings,
          invoiceSerial: memSerial,
          invoiceSeqId: memInvoices.length,
        });
      }

      const invCount = await InvoiceModel.countDocuments();
      if (invCount === 0) {
        const jsonInvoices = memoryDatabase.invoices.findAll();
        for (const inv of jsonInvoices) {
          if (inv?.invoiceNumber) {
            await InvoiceModel.findOneAndUpdate(
              { invoiceNumber: inv.invoiceNumber },
              { $setOnInsert: inv },
              { upsert: true }
            ).catch(() => {});
          }
        }
      }
    } catch (e) {
      console.warn('⚠️ Team Mongo sync error:', e.message);
    }
  }
};

// Helper to convert Mongoose doc to plain object with id
const toPlainObject = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (!obj.id && obj._id) {
    obj.id = obj._id.toString();
  }
  if (obj._id) delete obj._id;
  if (obj.__v !== undefined) delete obj.__v;
  return obj;
};

// Database operations with MongoDB/JSON fallback
export const database = {
  // Check MongoDB connection status
  isMongoConnected: () => useMongoDB,
  
  // Users
  users: {
    findByEmail: async (email) => {
      if (useMongoDB) {
        const user = await UserModel.findOne({ email });
        return toPlainObject(user);
      }
      return memoryDatabase.users.findByEmail(email);
    },
    findById: async (id) => {
      if (useMongoDB) {
        const user = await UserModel.findById(id);
        return toPlainObject(user);
      }
      return memoryDatabase.users.findById(id);
    },
    findAll: async () => {
      if (useMongoDB) {
        const users = await UserModel.find();
        return users.map(toPlainObject);
      }
      return memoryDatabase.users.findAll();
    },
    create: async (user) => {
      if (useMongoDB) {
        const newUser = await UserModel.create(user);
        return toPlainObject(newUser);
      }
      return memoryDatabase.users.create(user);
    },
    update: async (id, data) => {
      if (useMongoDB) {
        const user = await UserModel.findByIdAndUpdate(id, data, { new: true });
        return toPlainObject(user);
      }
      return memoryDatabase.users.update(id, data);
    },
    delete: async (id) => {
      if (useMongoDB) {
        const result = await UserModel.findByIdAndDelete(id);
        return !!result;
      }
      return memoryDatabase.users.delete(id);
    }
  },

  // Articles
  articles: {
    findAll: async () => {
      if (useMongoDB) {
        const articles = await ArticleModel.find().sort({ created_at: -1 });
        return articles.map(toPlainObject);
      }
      return memoryDatabase.articles.findAll();
    },
    findPublished: async () => {
      if (useMongoDB) {
        const articles = await ArticleModel.find({ published: true }).sort({ created_at: -1 });
        return articles.map(toPlainObject);
      }
      return memoryDatabase.articles.findPublished();
    },
    findById: async (id) => {
      if (useMongoDB) {
        const article = await ArticleModel.findById(id);
        return toPlainObject(article);
      }
      return memoryDatabase.articles.findById(id);
    },
    create: async (article) => {
      if (useMongoDB) {
        const newArticle = await ArticleModel.create(article);
        return toPlainObject(newArticle);
      }
      return memoryDatabase.articles.create(article);
    },
    update: async (id, data) => {
      if (useMongoDB) {
        const article = await ArticleModel.findByIdAndUpdate(id, data, { new: true });
        return toPlainObject(article);
      }
      return memoryDatabase.articles.update(id, data);
    },
    delete: async (id) => {
      if (useMongoDB) {
        const result = await ArticleModel.findByIdAndDelete(id);
        return !!result;
      }
      return memoryDatabase.articles.delete(id);
    }
  },

  // Testimonials
  testimonials: {
    findAll: async () => {
      if (useMongoDB) {
        const testimonials = await TestimonialModel.find().sort({ created_at: -1 });
        return testimonials.map(toPlainObject);
      }
      return memoryDatabase.testimonials.findAll();
    },
    findPublished: async () => {
      if (useMongoDB) {
        const testimonials = await TestimonialModel.find({ published: true, status: 'approved' }).sort({ created_at: -1 });
        return testimonials.map(toPlainObject);
      }
      return memoryDatabase.testimonials.findPublished();
    },
    findByStatus: async (status) => {
      if (useMongoDB) {
        const testimonials = await TestimonialModel.find({ status }).sort({ created_at: -1 });
        return testimonials.map(toPlainObject);
      }
      return memoryDatabase.testimonials.findByStatus(status);
    },
    findById: async (id) => {
      if (useMongoDB) {
        const testimonial = await TestimonialModel.findById(id);
        return toPlainObject(testimonial);
      }
      return memoryDatabase.testimonials.findById(id);
    },
    create: async (testimonial) => {
      if (useMongoDB) {
        const newTestimonial = await TestimonialModel.create(testimonial);
        return toPlainObject(newTestimonial);
      }
      return memoryDatabase.testimonials.create(testimonial);
    },
    update: async (id, data) => {
      if (useMongoDB) {
        const testimonial = await TestimonialModel.findByIdAndUpdate(id, data, { new: true });
        return toPlainObject(testimonial);
      }
      return memoryDatabase.testimonials.update(id, data);
    },
    delete: async (id) => {
      if (useMongoDB) {
        const result = await TestimonialModel.findByIdAndDelete(id);
        return !!result;
      }
      return memoryDatabase.testimonials.delete(id);
    }
  },

  // Submissions
  submissions: {
    findAll: async () => {
      if (useMongoDB) {
        const submissions = await SubmissionModel.find().sort({ created_at: -1 });
        return submissions.map(toPlainObject);
      }
      return memoryDatabase.submissions.findAll();
    },
    findById: async (id) => {
      if (useMongoDB) {
        const submission = await SubmissionModel.findById(id);
        return toPlainObject(submission);
      }
      return memoryDatabase.submissions.findById(id);
    },
    create: async (submission) => {
      if (useMongoDB) {
        const newSubmission = await SubmissionModel.create(submission);
        return toPlainObject(newSubmission);
      }
      return memoryDatabase.submissions.create(submission);
    },
    update: async (id, data) => {
      if (useMongoDB) {
        const submission = await SubmissionModel.findByIdAndUpdate(id, data, { new: true });
        return toPlainObject(submission);
      }
      return memoryDatabase.submissions.update(id, data);
    },
    delete: async (id) => {
      if (useMongoDB) {
        const result = await SubmissionModel.findByIdAndDelete(id);
        return !!result;
      }
      return memoryDatabase.submissions.delete(id);
    }
  },

  // Settings (MongoDB with JSON fallback)
  settings: {
    get: async () => {
      if (useMongoDB) {
        const doc = await SiteSettingModel.findOne({ key: 'global_site_settings' }).lean();
        if (doc?.hero) {
          return { hero: doc.hero };
        }
      }
      return memoryDatabase.settings.get();
    },
    update: async (data) => {
      const heroInput = data?.hero && typeof data.hero === 'object' ? data.hero : data || {};
      const cleanHero = {
        ...(typeof heroInput.title_line1 === 'string' ? { title_line1: heroInput.title_line1.slice(0, 200) } : {}),
        ...(typeof heroInput.title_line2 === 'string' ? { title_line2: heroInput.title_line2.slice(0, 200) } : {}),
        ...(typeof heroInput.description === 'string' ? { description: heroInput.description.slice(0, 1000) } : {}),
        ...(typeof heroInput.accent_word === 'string' ? { accent_word: heroInput.accent_word.slice(0, 100) } : {}),
      };
      const updatedMem = memoryDatabase.settings.update({ hero: { ...memoryDatabase.settings.get()?.hero, ...cleanHero } });
      if (useMongoDB) {
        const currentDoc = await SiteSettingModel.findOne({ key: 'global_site_settings' }).lean();
        const mergedHero = { ...(currentDoc?.hero || {}), ...cleanHero };
        await SiteSettingModel.findOneAndUpdate(
          { key: 'global_site_settings' },
          { $set: { hero: mergedHero } },
          { upsert: true, new: true }
        );
        return { hero: mergedHero };
      }
      return updatedMem;
    },
  },

  // Invoices (MongoDB with atomic serial counters & JSON fallback)
  invoices: {
    getNextSerial: async (year = new Date().getFullYear()) => {
      if (useMongoDB) {
        const doc = await SiteSettingModel.findOne({ key: 'global_site_settings' }).lean();
        const serial = Math.max(190, Number(doc?.invoiceSerial || 190));
        return { serial, invoiceNumber: `CW${year}INV${serial}` };
      }
      return memoryDatabase.invoices.getNextSerial(year);
    },
    findAll: async () => {
      if (useMongoDB) {
        const list = await InvoiceModel.find().sort({ created_at: -1, createdAt: -1 }).lean();
        return list.map(toPlainObject);
      }
      return memoryDatabase.invoices.findAll();
    },
    findById: async (id) => {
      if (useMongoDB) {
        const numId = parseInt(id, 10);
        const query = !Number.isNaN(numId)
          ? { $or: [{ id: numId }, { invoiceNumber: String(id) }] }
          : { invoiceNumber: String(id) };
        const doc = await InvoiceModel.findOne(query).lean();
        return toPlainObject(doc);
      }
      return memoryDatabase.invoices.findById(id);
    },
    findByNumber: async (num) => {
      if (useMongoDB) {
        const doc = await InvoiceModel.findOne({ invoiceNumber: String(num) }).lean();
        return toPlainObject(doc);
      }
      return memoryDatabase.invoices.findByNumber(num);
    },
    save: async (invoiceData) => {
      if (useMongoDB) {
        const settingDoc = await SiteSettingModel.findOneAndUpdate(
          { key: 'global_site_settings' },
          { $setOnInsert: { key: 'global_site_settings', invoiceSerial: 190, invoiceSeqId: 0 } },
          { upsert: true, new: true }
        );
        const currentSerial = Math.max(190, Number(settingDoc?.invoiceSerial || 190));

        let issueYear = new Date().getFullYear();
        if (invoiceData.issueDate) {
          const yearMatch = String(invoiceData.issueDate).match(/^(\d{4})/);
          if (yearMatch) issueYear = parseInt(yearMatch[1], 10);
        }

        let invoiceNumber = String(invoiceData.invoiceNumber || '');
        const serialMatch = invoiceNumber.match(/\d+$/);
        const serialNum = serialMatch ? parseInt(serialMatch[0], 10) : currentSerial;
        if (!invoiceNumber || !invoiceNumber.startsWith(`CW${issueYear}INV`)) {
          invoiceNumber = `CW${issueYear}INV${serialNum}`;
        }

        const existing = await InvoiceModel.findOne({
          $or: [
            ...(invoiceData.id && !Number.isNaN(parseInt(invoiceData.id, 10))
              ? [{ id: parseInt(invoiceData.id, 10) }]
              : []),
            { invoiceNumber },
          ],
        }).lean();

        const cleanPayload = {
          invoiceNumber,
          issueDate: String(invoiceData.issueDate || '').slice(0, 40),
          dueDate: String(invoiceData.dueDate || '').slice(0, 40),
          currency: String(invoiceData.currency || 'EUR').slice(0, 16),
          currencySymbol: String(invoiceData.currencySymbol || '€').slice(0, 8),
          clientName: String(invoiceData.clientName || '').slice(0, 240),
          passportNumber: String(invoiceData.passportNumber || '').slice(0, 80),
          clientEmail: String(invoiceData.clientEmail || '').slice(0, 200),
          clientPhone: String(invoiceData.clientPhone || '').slice(0, 60),
          clientAddress: String(invoiceData.clientAddress || '').slice(0, 500),
          destination: String(invoiceData.destination || '').slice(0, 200),
          referenceCode: String(invoiceData.referenceCode || '').slice(0, 120),
          items: Array.isArray(invoiceData.items)
            ? invoiceData.items.slice(0, 50).map((it) => ({
                id: String(it?.id || '').slice(0, 80),
                title: String(it?.title || '').slice(0, 300),
                description: String(it?.description || '').slice(0, 2000),
                quantity: Number(it?.quantity) || 1,
                rate: Number(it?.rate) || 0,
                amount: Number(it?.amount) || 0,
              }))
            : [],
          subtotal: Number(invoiceData.subtotal) || 0,
          taxRate: Number(invoiceData.taxRate) || 0,
          taxAmount: Number(invoiceData.taxAmount) || 0,
          totalAmount: Number(invoiceData.totalAmount) || 0,
          paymentMethod: String(invoiceData.paymentMethod || 'Bank Wire Transfer').slice(0, 120),
          paymentStatus: String(invoiceData.paymentStatus || 'PAID').slice(0, 40),
          commercialRegistry: String(invoiceData.commercialRegistry || '').slice(0, 80),
          notes: String(invoiceData.notes || '').slice(0, 2000),
          showStamp: invoiceData.showStamp !== false,
          updated_at: new Date().toISOString(),
        };

        let savedRecord;
        let nextSerial = currentSerial;
        if (existing) {
          savedRecord = await InvoiceModel.findOneAndUpdate(
            { invoiceNumber: existing.invoiceNumber },
            { $set: cleanPayload },
            { new: true }
          ).lean();
        } else {
          const seqUpdate = await SiteSettingModel.findOneAndUpdate(
            { key: 'global_site_settings' },
            {
              $inc: { invoiceSeqId: 1 },
              ...(serialNum >= currentSerial ? { $set: { invoiceSerial: serialNum + 1 } } : {}),
            },
            { new: true }
          ).lean();
          nextSerial = Number(seqUpdate?.invoiceSerial || currentSerial + 1);
          savedRecord = await InvoiceModel.create({
            ...cleanPayload,
            id: Number(seqUpdate?.invoiceSeqId || Date.now()),
            created_at: new Date().toISOString(),
          });
        }

        return {
          invoice: toPlainObject(savedRecord),
          nextSerial,
          nextInvoiceNumber: `CW${issueYear}INV${nextSerial}`,
        };
      }
      return memoryDatabase.invoices.save(invoiceData);
    },
    delete: async (id) => {
      if (useMongoDB) {
        const numId = parseInt(id, 10);
        const query = !Number.isNaN(numId)
          ? { $or: [{ id: numId }, { invoiceNumber: String(id) }] }
          : { invoiceNumber: String(id) };
        const res = await InvoiceModel.findOneAndDelete(query);
        return Boolean(res);
      }
      return memoryDatabase.invoices.delete(id);
    },
  },

  // Team Portal operations (synced across devices, localhost and domain via MongoDB Atlas)
  team: {
    // ── USERS ──
    getUsers: async () => {
      if (useMongoDB) {
        const tombstones = await TeamTombstoneModel.find().lean();
        const deletedSet = new Set(tombstones.map((t) => String(t.deletedId)));
        const users = await TeamUserModel.find().lean();
        return users
          .filter(
            (u) =>
              !deletedSet.has(String(u.id)) &&
              !deletedSet.has(String(u.email || '').toLowerCase().trim())
          )
          .map(toPlainObject);
      }
      return memoryDatabase.teamUsers.findAll();
    },
    getUserById: async (id) => {
      if (useMongoDB) {
        const user = await TeamUserModel.findOne({ id }).lean();
        return toPlainObject(user);
      }
      return memoryDatabase.teamUsers.findById(id);
    },
    getUserByEmail: async (email) => {
      if (useMongoDB) {
        const clean = String(email || '').trim().toLowerCase();
        const user = await TeamUserModel.findOne({ email: clean }).lean();
        return toPlainObject(user);
      }
      return memoryDatabase.teamUsers.findByEmail(email);
    },
    saveUser: async (user) => {
      const { password: _pwd, ...safeUser } = user || {};
      if (useMongoDB) {
        const id = safeUser.id || `tm_${Date.now()}`;
        const cleanEmail = String(safeUser.email || '').trim().toLowerCase();
        const payload = { ...safeUser, id, email: cleanEmail };
        const saved = await TeamUserModel.findOneAndUpdate(
          { id },
          { $set: payload, $unset: { password: '' } },
          { upsert: true, new: true }
        ).lean();
        await memoryDatabase.teamUsers.save(payload);
        return toPlainObject(saved);
      }
      return memoryDatabase.teamUsers.save(safeUser);
    },
    deleteUser: async (id) => {
      if (useMongoDB) {
        await TeamUserModel.deleteOne({ id });
        await TeamTombstoneModel.findOneAndUpdate(
          { deletedId: String(id) },
          { deletedId: String(id), deletedAt: new Date() },
          { upsert: true }
        );
        await memoryDatabase.teamUsers.delete(id);
        return true;
      }
      return memoryDatabase.teamUsers.delete(id);
    },

    // ── CLIENTS (OPENED FILES) ──
    getClients: async () => {
      if (useMongoDB) {
        const tombstones = await TeamTombstoneModel.find().lean();
        const deletedSet = new Set(tombstones.map((t) => String(t.deletedId)));
        const clients = await TeamClientModel.find().sort({ createdAt: -1 }).lean();
        return clients.filter((c) => !deletedSet.has(String(c.id))).map(toPlainObject);
      }
      return memoryDatabase.teamClients.findAll();
    },
    saveClient: async (client) => {
      if (useMongoDB) {
        const id = client.id || `cli_${Date.now()}`;
        const payload = { ...client, id };
        const saved = await TeamClientModel.findOneAndUpdate(
          { id },
          { $set: payload },
          { upsert: true, new: true }
        ).lean();
        await memoryDatabase.teamClients.save(payload);
        return toPlainObject(saved);
      }
      return memoryDatabase.teamClients.save(client);
    },
    deleteClient: async (id) => {
      if (useMongoDB) {
        await TeamClientModel.deleteOne({ id });
        await TeamTombstoneModel.findOneAndUpdate(
          { deletedId: String(id) },
          { deletedId: String(id), deletedAt: new Date() },
          { upsert: true }
        );
        await memoryDatabase.teamClients.delete(id);
        return true;
      }
      return memoryDatabase.teamClients.delete(id);
    },

    // ── TASKS ──
    getTasks: async () => {
      if (useMongoDB) {
        const tombstones = await TeamTombstoneModel.find().lean();
        const deletedSet = new Set(tombstones.map((t) => String(t.deletedId)));
        const tasks = await TeamTaskModel.find().sort({ createdAt: -1 }).lean();
        return tasks.filter((t) => !deletedSet.has(String(t.id))).map(toPlainObject);
      }
      return memoryDatabase.teamTasks.findAll();
    },
    saveTask: async (task) => {
      if (useMongoDB) {
        const id = task.id || `tsk_${Date.now()}`;
        const payload = { ...task, id };
        const saved = await TeamTaskModel.findOneAndUpdate(
          { id },
          { $set: payload },
          { upsert: true, new: true }
        ).lean();
        await memoryDatabase.teamTasks.save(payload);
        return toPlainObject(saved);
      }
      return memoryDatabase.teamTasks.save(task);
    },
    deleteTask: async (id) => {
      if (useMongoDB) {
        await TeamTaskModel.deleteOne({ id });
        await TeamTombstoneModel.findOneAndUpdate(
          { deletedId: String(id) },
          { deletedId: String(id), deletedAt: new Date() },
          { upsert: true }
        );
        await memoryDatabase.teamTasks.delete(id);
        return true;
      }
      return memoryDatabase.teamTasks.delete(id);
    },

    // ── PROGRAMS ──
    getPrograms: async () => {
      if (useMongoDB) {
        const programs = await TeamProgramModel.find().lean();
        if (programs && programs.length > 0) {
          return programs.map((p) => p.name);
        }
        const initial = await memoryDatabase.teamPrograms.findAll();
        for (const name of initial) {
          await TeamProgramModel.findOneAndUpdate({ name }, { name }, { upsert: true });
        }
        return initial;
      }
      return memoryDatabase.teamPrograms.findAll();
    },
    savePrograms: async (programs) => {
      if (useMongoDB) {
        await TeamProgramModel.deleteMany({});
        for (const name of programs) {
          await TeamProgramModel.create({ name });
        }
        await memoryDatabase.teamPrograms.saveAll(programs);
        return programs;
      }
      return memoryDatabase.teamPrograms.saveAll(programs);
    },
    addProgram: async (name) => {
      if (useMongoDB) {
        const clean = String(name || '').trim();
        if (!clean) return { success: false, error: 'Program name cannot be empty' };
        await TeamProgramModel.findOneAndUpdate({ name: clean }, { name: clean }, { upsert: true });
        await memoryDatabase.teamPrograms.add(clean);
        return { success: true, name: clean };
      }
      return memoryDatabase.teamPrograms.add(name);
    },
    updateProgram: async (oldName, newName) => {
      if (useMongoDB) {
        const cleanOld = String(oldName || '').trim();
        const cleanNew = String(newName || '').trim();
        await TeamProgramModel.updateOne({ name: cleanOld }, { name: cleanNew });
        await TeamClientModel.updateMany({ program: cleanOld }, { program: cleanNew });
        await memoryDatabase.teamPrograms.update(cleanOld, cleanNew);
        return { success: true, program: cleanNew };
      }
      return memoryDatabase.teamPrograms.update(oldName, newName);
    },
    deleteProgram: async (name) => {
      if (useMongoDB) {
        const clean = String(name || '').trim();
        await TeamProgramModel.deleteOne({ name: clean });
        await memoryDatabase.teamPrograms.delete(clean);
        return true;
      }
      return memoryDatabase.teamPrograms.delete(name);
    },

    // ── TOMBSTONES ──
    getTombstones: async () => {
      if (useMongoDB) {
        const tombstones = await TeamTombstoneModel.find().lean();
        return tombstones.map((t) => String(t.deletedId));
      }
      return (memoryDatabase.teamDeletedIds || []).map(String);
    },
  },

  // ── DATA CENTER WORKSPACE ──
  datacenter: {
    getWorkspace: async () => {
      if (useMongoDB) {
        const doc = await DataCenterWorkspaceModel.findOne({ key: 'shared_team_workspace' }).lean();
        if (doc) {
          const plain = toPlainObject(doc);
          return {
            ...plain,
            version: Number(plain.version || 0),
            recordNotes:
              plain.recordNotes instanceof Map
                ? Object.fromEntries(plain.recordNotes)
                : plain.recordNotes || {},
          };
        }
      }
      return memoryDatabase.datacenter.getWorkspace();
    },
    saveWorkspace: async ({
      savedIds = [],
      collections = [],
      recordNotes = {},
      actor = 'team',
      expectedVersion = null,
    }) => {
      if (useMongoDB) {
        const existing = await DataCenterWorkspaceModel.findOne({ key: 'shared_team_workspace' }).lean();
        const currentVersion = Number(existing?.version || 0);
        if (
          expectedVersion !== null &&
          expectedVersion !== undefined &&
          Number(expectedVersion) !== currentVersion
        ) {
          const err = new Error('Workspace version conflict');
          err.code = 'VERSION_CONFLICT';
          const plainExisting = existing ? toPlainObject(existing) : memoryDatabase.datacenter.getWorkspace();
          err.current = {
            ...plainExisting,
            version: currentVersion,
          };
          throw err;
        }

        const prevSavedSet = new Set(Array.isArray(existing?.savedIds) ? existing.savedIds : []);
        const nextSavedSet = new Set(Array.isArray(savedIds) ? savedIds : []);
        const addedSavedCount = [...nextSavedSet].filter((id) => !prevSavedSet.has(id)).length;
        const removedSavedCount = [...prevSavedSet].filter((id) => !nextSavedSet.has(id)).length;
        const nextVersion = currentVersion + 1;

        const filter = existing
          ? { key: 'shared_team_workspace', version: currentVersion }
          : { key: 'shared_team_workspace' };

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

        const doc = await DataCenterWorkspaceModel.findOneAndUpdate(
          filter,
          {
            $set: {
              version: nextVersion,
              savedIds,
              collections,
              recordNotes,
              updatedBy: actor,
              updatedAt: new Date(),
            },
            $push: {
              auditLogs: {
                $each: [logEntry],
                $position: 0,
                $slice: 100,
              },
            },
          },
          { upsert: !existing, new: true }
        );
        if (!doc) {
          const err = new Error('Workspace version conflict');
          err.code = 'VERSION_CONFLICT';
          throw err;
        }
        const plain = toPlainObject(doc);
        await memoryDatabase.datacenter.saveWorkspace({
          savedIds,
          collections,
          recordNotes,
          actor,
        });
        return {
          ...plain,
          version: nextVersion,
          recordNotes:
            plain.recordNotes instanceof Map
              ? Object.fromEntries(plain.recordNotes)
              : plain.recordNotes || {},
        };
      }
      return memoryDatabase.datacenter.saveWorkspace({
        savedIds,
        collections,
        recordNotes,
        actor,
        expectedVersion,
      });
    },
    getAuditLogs: async () => {
      if (useMongoDB) {
        const doc = await DataCenterWorkspaceModel.findOne({ key: 'shared_team_workspace' }).lean();
        return doc?.auditLogs || [];
      }
      return memoryDatabase.datacenter.getAuditLogs();
    },
  },
};
