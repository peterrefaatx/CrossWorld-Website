import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  full_name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'admin'
  },
  trusted_devices: [
    {
      device_id: { type: String, required: true },
      device_name: { type: String, default: 'Web Browser' },
      ip: { type: String },
      user_agent: { type: String },
      trusted_at: { type: Date, default: Date.now },
      last_used: { type: Date, default: Date.now }
    }
  ]
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);
