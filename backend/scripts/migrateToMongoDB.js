import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import UserModel from '../models/mongoose/User.js';
import ArticleModel from '../models/Article.js';
import TestimonialModel from '../models/Testimonial.js';
import SubmissionModel from '../models/Submission.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '../db/data.json');

const migrateData = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      console.error('❌ MONGODB_URI not found in environment variables');
      process.exit(1);
    }

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Read JSON data
    console.log('📖 Reading JSON data...');
    const jsonData = JSON.parse(readFileSync(dbPath, 'utf8'));

    // Migrate Users
    console.log('\n👥 Migrating users...');
    const existingUsers = await UserModel.find();
    if (existingUsers.length > 0) {
      console.log(`⚠️  Found ${existingUsers.length} existing users. Skipping user migration.`);
    } else {
      for (const user of jsonData.users) {
        const { id, ...userData } = user;
        await UserModel.create(userData);
        console.log(`  ✓ Migrated user: ${user.email}`);
      }
      console.log(`✅ Migrated ${jsonData.users.length} users`);
    }

    // Migrate Articles
    console.log('\n📰 Migrating articles...');
    const existingArticles = await ArticleModel.find();
    if (existingArticles.length > 0) {
      console.log(`⚠️  Found ${existingArticles.length} existing articles. Clearing and re-migrating...`);
      await ArticleModel.deleteMany({});
    }
    for (const article of jsonData.articles) {
      const { id, ...articleData } = article;
      await ArticleModel.create(articleData);
      console.log(`  ✓ Migrated article: ${article.title.substring(0, 50)}...`);
    }
    console.log(`✅ Migrated ${jsonData.articles.length} articles`);

    // Migrate Testimonials
    console.log('\n💬 Migrating testimonials...');
    const existingTestimonials = await TestimonialModel.find();
    if (existingTestimonials.length > 0) {
      console.log(`⚠️  Found ${existingTestimonials.length} existing testimonials. Clearing and re-migrating...`);
      await TestimonialModel.deleteMany({});
    }
    for (const testimonial of jsonData.testimonials) {
      const { id, ...testimonialData } = testimonial;
      await TestimonialModel.create(testimonialData);
      console.log(`  ✓ Migrated testimonial: ${testimonial.name}`);
    }
    console.log(`✅ Migrated ${jsonData.testimonials.length} testimonials`);

    // Migrate Submissions
    console.log('\n📧 Migrating submissions...');
    const existingSubmissions = await SubmissionModel.find();
    if (existingSubmissions.length > 0) {
      console.log(`⚠️  Found ${existingSubmissions.length} existing submissions. Clearing and re-migrating...`);
      await SubmissionModel.deleteMany({});
    }
    for (const submission of jsonData.submissions) {
      const { id, ...submissionData } = submission;
      await SubmissionModel.create(submissionData);
      console.log(`  ✓ Migrated submission from: ${submission.name}`);
    }
    console.log(`✅ Migrated ${jsonData.submissions.length} submissions`);

    console.log('\n🎉 Migration completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Add MONGODB_URI to your Render environment variables');
    console.log('2. Redeploy your backend on Render');
    console.log('3. The backend will automatically use MongoDB when MONGODB_URI is set');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

migrateData();
