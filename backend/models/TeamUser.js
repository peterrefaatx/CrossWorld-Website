import mongoose from 'mongoose';

const teamUserSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      default: 'Immigration Specialist',
      trim: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    color: {
      type: String,
      default: 'bg-blue-600',
    },
    password: {
      type: String,
      default: '',
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  {
    strict: false,
    timestamps: true,
    collection: 'team_users',
  }
);

const TeamUser = mongoose.models.TeamUser || mongoose.model('TeamUser', teamUserSchema);

export default TeamUser;
