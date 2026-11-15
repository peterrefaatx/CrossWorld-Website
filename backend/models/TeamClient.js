import mongoose from 'mongoose';

const teamClientSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    program: {
      type: String,
      default: 'General Immigration',
      trim: true,
    },
    notes: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      default: 'Active',
      trim: true,
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
  },
  {
    strict: false,
    timestamps: true,
    collection: 'team_clients',
  }
);

const TeamClient = mongoose.models.TeamClient || mongoose.model('TeamClient', teamClientSchema);

export default TeamClient;
