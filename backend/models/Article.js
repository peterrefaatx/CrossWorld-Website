import mongoose from 'mongoose';



const articleSchema = new mongoose.Schema({

  title: {

    type: String,

    required: true

  },

  content: {

    type: String,

    required: true

  },

  image: {

    type: String,

    default: ''

  },

  published: {
    type: Boolean,
    default: true
  },
  slug: {
    type: String,
    default: ''
  },
  slug_ar: {
    type: String,
    default: ''
  },
  slug_en: {
    type: String,
    default: ''
  }

}, {
  strict: false,
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});



export default mongoose.model('Article', articleSchema);

