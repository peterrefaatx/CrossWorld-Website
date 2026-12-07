import mongoose from 'mongoose';

const pendingTwoFactorSchema = new mongoose.Schema(
  {
    tempToken: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.Mixed, required: true },
    userEmail: { type: String, required: true },
    userRole: { type: String, required: true },
    userFullName: { type: String, default: '' },
    code: { type: String, required: true },
    attemptsLeft: { type: Number, default: 5 },
    expiresAt: { type: Date, required: true },
    resendAvailableAt: { type: Date, required: true },
    deviceId: { type: String, default: '' },
    deviceName: { type: String, default: 'Web Browser' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    codesSent: { type: Number, default: 1 },
  },
  { timestamps: true, strict: true }
);

pendingTwoFactorSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.PendingTwoFactor ||
  mongoose.model('PendingTwoFactor', pendingTwoFactorSchema);
