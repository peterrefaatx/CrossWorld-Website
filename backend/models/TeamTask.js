import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, maxlength: 120 },
    text: { type: String, default: '', maxlength: 500 },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const teamTaskSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      maxlength: 120,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      default: '',
      maxlength: 4000,
    },
    clientId: {
      type: String,
      default: null,
      maxlength: 120,
    },
    clientName: {
      type: String,
      default: null,
      maxlength: 200,
    },
    assignedToId: {
      type: String,
      default: 'reminder',
      maxlength: 120,
    },
    dueDate: {
      type: String,
      default: null,
      maxlength: 60,
    },
    priority: {
      type: String,
      enum: ['urgent', 'high', 'normal', 'low'],
      default: 'normal',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done'],
      default: 'todo',
    },
    checklist: {
      type: [checklistItemSchema],
      default: [],
    },
    isReminder: {
      type: Boolean,
      default: false,
    },
    remindTarget: {
      type: String,
      default: 'all',
      maxlength: 120,
    },
    remindTargetName: {
      type: String,
      default: 'Whole Team',
      maxlength: 200,
    },
    reminderIntervalHours: {
      type: Number,
      default: 12,
    },
    lastRemindedAt: {
      type: String,
      default: null,
    },
    createdById: {
      type: String,
      default: null,
      maxlength: 120,
    },
    createdByName: {
      type: String,
      default: null,
      maxlength: 200,
    },
    completedById: {
      type: String,
      default: null,
      maxlength: 120,
    },
    completedByName: {
      type: String,
      default: null,
      maxlength: 200,
    },
    completedAt: {
      type: String,
      default: null,
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
    updatedAt: {
      type: String,
      default: '',
    },
  },
  {
    strict: true,
    timestamps: true,
    collection: 'team_tasks',
  }
);

const TeamTask = mongoose.models.TeamTask || mongoose.model('TeamTask', teamTaskSchema);

export default TeamTask;
