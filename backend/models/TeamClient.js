import mongoose from 'mongoose';

const teamClientSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      maxlength: 120,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    nieOrPassport: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    expedienteNumber: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    stage: {
      type: String,
      default: 'En trámite',
      trim: true,
      maxlength: 80,
    },
    program: {
      type: String,
      default: 'General Immigration',
      trim: true,
      maxlength: 200,
    },
    notes: {
      type: String,
      default: '',
      maxlength: 4000,
    },
    status: {
      type: String,
      default: 'Active',
      trim: true,
      maxlength: 60,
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
    collection: 'team_clients',
  }
);

const TeamClient = mongoose.models.TeamClient || mongoose.model('TeamClient', teamClientSchema);

export default TeamClient;
