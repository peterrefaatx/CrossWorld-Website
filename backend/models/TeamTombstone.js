import mongoose from 'mongoose';

const teamTombstoneSchema = new mongoose.Schema(
  {
    deletedId: {
      type: String,
      required: true,
      unique: true,
    },
    deletedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'team_tombstones',
  }
);

const TeamTombstone = mongoose.models.TeamTombstone || mongoose.model('TeamTombstone', teamTombstoneSchema);

export default TeamTombstone;
