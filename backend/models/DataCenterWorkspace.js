import mongoose from 'mongoose';

const dataCenterWorkspaceSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'shared_team_workspace', unique: true },
    savedIds: { type: [String], default: [] },
    collections: { type: [mongoose.Schema.Types.Mixed], default: [] },
    recordNotes: { type: mongoose.Schema.Types.Mixed, default: {} },
    auditLogs: { type: [mongoose.Schema.Types.Mixed], default: [] },
    updatedBy: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('DataCenterWorkspace', dataCenterWorkspaceSchema);
