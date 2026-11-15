import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, default: '' },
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
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    clientId: {
      type: String,
      default: null,
    },
    clientName: {
      type: String,
      default: null,
    },
    assignedToId: {
      type: String,
      default: 'reminder',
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
    },
    remindTargetName: {
      type: String,
      default: 'Whole Team',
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
    },
    createdByName: {
      type: String,
      default: null,
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
  },
  {
    strict: false,
    timestamps: true,
    collection: 'team_tasks',
  }
);

const TeamTask = mongoose.models.TeamTask || mongoose.model('TeamTask', teamTaskSchema);

export default TeamTask;
