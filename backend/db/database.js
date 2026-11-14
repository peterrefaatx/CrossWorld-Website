import mongoose from 'mongoose';
import { memoryDatabase } from './memoryDb.js';
import UserModel from '../models/mongoose/User.js';
import ArticleModel from '../models/Article.js';
import TestimonialModel from '../models/Testimonial.js';
import SubmissionModel from '../models/Submission.js';

let useMongoDB = false;

// Check if MongoDB is connected
export const setMongoDBStatus = (status) => {
  useMongoDB = status;
  console.log(`📊 Database mode: ${useMongoDB ? 'MongoDB' : 'JSON file'}`);
};

// Helper to convert Mongoose doc to plain object with id
const toPlainObject = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  if (obj._id) {
    obj.id = obj._id.toString();
    delete obj._id;
    delete obj.__v;
  }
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

  // Team Portal operations (synced across devices & incognito)
  team: {
    getUsers: async () => memoryDatabase.teamUsers.findAll(),
    getUserById: async (id) => memoryDatabase.teamUsers.findById(id),
    getUserByEmail: async (email) => memoryDatabase.teamUsers.findByEmail(email),
    saveUser: async (user) => memoryDatabase.teamUsers.save(user),
    deleteUser: async (id) => memoryDatabase.teamUsers.delete(id),

    getClients: async () => memoryDatabase.teamClients.findAll(),
    saveClient: async (client) => memoryDatabase.teamClients.save(client),
    deleteClient: async (id) => memoryDatabase.teamClients.delete(id),

    getTasks: async () => memoryDatabase.teamTasks.findAll(),
    saveTask: async (task) => memoryDatabase.teamTasks.save(task),
    deleteTask: async (id) => memoryDatabase.teamTasks.delete(id),

    getPrograms: async () => memoryDatabase.teamPrograms.findAll(),
    savePrograms: async (programs) => memoryDatabase.teamPrograms.saveAll(programs),
    addProgram: async (name) => memoryDatabase.teamPrograms.add(name),
    updateProgram: async (oldName, newName) => memoryDatabase.teamPrograms.update(oldName, newName),
    deleteProgram: async (name) => memoryDatabase.teamPrograms.delete(name),
  }
};
