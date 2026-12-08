import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ''
  },
  service: {
    type: String,
    default: ''
  },
  serviceKey: {
    type: String,
    default: ''
  },
  marketingConsent: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'pending', 'done', 'not_qualified'],
    default: 'new'
  },
  currentJob: {
    type: String,
    default: ''
  },
  salary3000: {
    type: String,
    default: ''
  },
  hasSchengen: {
    type: String,
    default: ''
  },
  hasCommercialRegister: {
    type: String,
    default: ''
  },
  hasDegreeOrExperience: {
    type: String,
    default: ''
  },
  digitalNomadDetails: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  incomeSource: {
    type: String,
    default: ''
  },
  savings30000: {
    type: String,
    default: ''
  },
  familyMembers: {
    type: String,
    default: ''
  },
  nonLucrativaDetails: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  vocationalTrainingDetails: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  fpEducation: {
    type: String,
    default: ''
  },
  fpAge: {
    type: String,
    default: ''
  },
  fpSpanishLevel: {
    type: String,
    default: ''
  },
  fpField: {
    type: String,
    default: ''
  },
  fpFieldCustom: {
    type: String,
    default: ''
  },
  fpLocation: {
    type: String,
    default: ''
  },
  fpFinancial: {
    type: String,
    default: ''
  },
  trafficSource: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  created_date: {
    type: String
  }
}, {
  strict: true,
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

export default mongoose.model('Submission', submissionSchema);
