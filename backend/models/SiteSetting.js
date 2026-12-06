import mongoose from 'mongoose';

const heroSettingsSchema = new mongoose.Schema(
  {
    title_line1: { type: String, default: '', maxlength: 200 },
    title_line2: { type: String, default: '', maxlength: 200 },
    description: { type: String, default: '', maxlength: 1000 },
    accent_word: { type: String, default: '', maxlength: 100 },
  },
  { _id: false }
);

const siteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    hero: { type: heroSettingsSchema, default: undefined },
    invoiceSerial: { type: Number, default: 190 },
    invoiceSeqId: { type: Number, default: 0 },
  },
  {
    strict: true,
    timestamps: true,
    collection: 'site_settings',
  }
);

export default mongoose.models.SiteSetting || mongoose.model('SiteSetting', siteSettingSchema);
