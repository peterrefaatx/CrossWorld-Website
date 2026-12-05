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

let useMongoDB = false;

// Check if MongoDB is connected and synchronize models
export const setMongoDBStatus = async (status) => {
  useMongoDB = status;
  console.log(`📊 Database mode: ${useMongoDB ? 'MongoDB Atlas' : 'JSON file'}`);

  if (useMongoDB) {
    try {
      // Sync/migrate existing data.json team users to MongoDB if empty
      const userCount = await TeamUserModel.countDocuments();
      if (userCount === 0) {
        const jsonUsers = await memoryDatabase.teamUsers.findAll();
        for (const u of jsonUsers) {
          await TeamUserModel.findOneAndUpdate({ id: u.id }, { $set: u }, { upsert: true });
        }
      }

      // Sync programs if empty
      const progCount = await TeamProgramModel.countDocuments();
      if (progCount === 0) {
        const jsonProgs = await memoryDatabase.teamPrograms.findAll();
        for (const name of jsonProgs) {
          await TeamProgramModel.findOneAndUpdate({ name }, { $set: { name } }, { upsert: true });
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

  // Settings (JSON only for now)
  settings: {
    get: () => memoryDatabase.settings.get(),
    update: (data) => memoryDatabase.settings.update(data)
  },

  // Invoices (JSON database with synchronized serials)
  invoices: {
    getNextSerial: async (year) => memoryDatabase.invoices.getNextSerial(year),
    findAll: async () => memoryDatabase.invoices.findAll(),
    findById: async (id) => memoryDatabase.invoices.findById(id),
    findByNumber: async (num) => memoryDatabase.invoices.findByNumber(num),
    save: async (data) => memoryDatabase.invoices.save(data),
    delete: async (id) => memoryDatabase.invoices.delete(id),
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
      if (useMongoDB) {
        const id = user.id || `tm_${Date.now()}`;
        const cleanEmail = String(user.email || '').trim().toLowerCase();
        const payload = { ...user, id, email: cleanEmail };
        const saved = await TeamUserModel.findOneAndUpdate(
          { id },
          { $set: payload },
          { upsert: true, new: true }
        ).lean();
        await memoryDatabase.teamUsers.save(payload);
        return toPlainObject(saved);
      }
      return memoryDatabase.teamUsers.save(user);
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
        if (doc) return toPlainObject(doc);
      }
      return memoryDatabase.datacenter.getWorkspace();
    },
    saveWorkspace: async ({ savedIds = [], collections = [], recordNotes = {}, actor = 'team' }) => {
      const memSaved = memoryDatabase.datacenter.saveWorkspace({ savedIds, collections, recordNotes, actor });
      if (useMongoDB) {
        const doc = await DataCenterWorkspaceModel.findOneAndUpdate(
          { key: 'shared_team_workspace' },
          {
            $set: {
              savedIds,
              collections,
              recordNotes,
              updatedBy: actor,
              updatedAt: new Date(),
            },
            $push: {
              auditLogs: {
                $each: [
                  {
                    timestamp: new Date().toISOString(),
                    actor,
                    collectionsCount: Array.isArray(collections) ? collections.length : 0,
                    notesCount: recordNotes ? Object.keys(recordNotes).length : 0,
                  },
                ],
                $position: 0,
                $slice: 100,
              },
            },
          },
          { upsert: true, new: true }
        );
        return toPlainObject(doc);
      }
      return memSaved;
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
