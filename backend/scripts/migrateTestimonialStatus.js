import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Testimonial from '../models/Testimonial.js';

dotenv.config();

async function migrateTestimonialStatus() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all testimonials without a status field
    const testimonialsWithoutStatus = await Testimonial.find({ status: { $exists: false } });
    console.log(`📊 Found ${testimonialsWithoutStatus.length} testimonials without status field`);

    if (testimonialsWithoutStatus.length === 0) {
      console.log('✨ All testimonials already have status field');
      process.exit(0);
    }

    // Update each testimonial
    for (const testimonial of testimonialsWithoutStatus) {
      const status = testimonial.published ? 'approved' : 'pending';
      testimonial.status = status;
      await testimonial.save();
      console.log(`✅ Updated testimonial "${testimonial.name}" - Status: ${status}`);
    }

    console.log(`\n✨ Migration complete! Updated ${testimonialsWithoutStatus.length} testimonials`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateTestimonialStatus();
