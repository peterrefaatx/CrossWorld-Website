import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  full_name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'editor', 'staff'],
    default: 'editor',
  },
  token_version: {
    type: Number,
    default: 0,
  },
  trusted_devices: [
    {
      device_id: { type: String, required: true },
      device_name: { type: String, default: 'Web Browser' },
      ip: { type: String },
      user_agent: { type: String },
      trusted_at: { type: Date, default: Date.now },
      last_used: { type: Date, default: Date.now },
    },
  ],
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
});

// Indexes for performance
userSchema.index({ created_at: -1 });
userSchema.index({ role: 1 });

export default mongoose.model('User', userSchema);
