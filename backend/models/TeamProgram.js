import mongoose from 'mongoose';

const teamProgramSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  {
    strict: false,
    timestamps: true,
    collection: 'team_programs',
  }
);

const TeamProgram = mongoose.models.TeamProgram || mongoose.model('TeamProgram', teamProgramSchema);

export default TeamProgram;

