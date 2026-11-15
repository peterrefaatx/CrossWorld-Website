import mongoose from 'mongoose';

const teamPushSubscriptionSchema = new mongoose.Schema(
  {
    endpoint: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    device: {
      userAgent: { type: String, default: '' },
      ip: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    collection: 'team_push_subscriptions',
  }
);

const TeamPushSubscription =
  mongoose.models.TeamPushSubscription ||
  mongoose.model('TeamPushSubscription', teamPushSubscriptionSchema);

export default TeamPushSubscription;

