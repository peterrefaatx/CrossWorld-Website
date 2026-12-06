import mongoose from 'mongoose';

const dcCollectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, maxlength: 120 },
    name: { type: String, required: true, maxlength: 180 },
    description: { type: String, default: '', maxlength: 600 },
    tags: { type: [String], default: [] },
    recordIds: { type: [String], default: [] },
    internalNotes: { type: String, default: '', maxlength: 4000 },
    createdAt: { type: String, default: '' },
    updatedAt: { type: String, default: '' },
  },
  { _id: false }
);

const dcAuditLogSchema = new mongoose.Schema(
  {
    timestamp: { type: String, required: true },
    actor: { type: String, required: true, maxlength: 160 },
    version: { type: Number, default: 1 },
    savedCount: { type: Number, default: 0 },
    addedSavedCount: { type: Number, default: 0 },
    removedSavedCount: { type: Number, default: 0 },
    collectionsCount: { type: Number, default: 0 },
    collectionIds: { type: [String], default: [] },
    notesCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const dataCenterWorkspaceSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'shared_team_workspace', unique: true },
    version: { type: Number, default: 0 },
    savedIds: { type: [String], default: [] },
    collections: { type: [dcCollectionSchema], default: [] },
    recordNotes: { type: Map, of: String, default: () => new Map() },
    auditLogs: { type: [dcAuditLogSchema], default: [] },
    updatedBy: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.DataCenterWorkspace ||
  mongoose.model('DataCenterWorkspace', dataCenterWorkspaceSchema);
