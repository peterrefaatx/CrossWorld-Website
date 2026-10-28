import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import UserModel from '../models/mongoose/User.js';
import ArticleModel from '../models/Article.js';
import TestimonialModel from '../models/Testimonial.js';
import SubmissionModel from '../models/Submission.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Migration routes require admin privileges
router.use(authenticateToken);

const checkMigrationAllowed = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admin privileges required' });
  }
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_MIGRATION !== 'true') {
    return res.status(403).json({
      message: 'Migration routes are disabled in production environment for data safety'
    });
  }
  next();
};

router.use(checkMigrationAllowed);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '../db/data.json');

// Migration endpoint - call this once to migrate data from JSON to MongoDB
router.post('/run', async (req, res) => {
  try {
    // Read JSON data
    console.log('📖 Reading JSON data...');
    const jsonData = JSON.parse(readFileSync(dbPath, 'utf8'));

    const results = {
      users: 0,
      articles: 0,
      testimonials: 0,
      submissions: 0
    };

    // Migrate Users
    console.log('👥 Migrating users...');
    const existingUsers = await UserModel.find();
    if (existingUsers.length === 0) {
      for (const user of jsonData.users) {
        const { id, ...userData } = user;
        await UserModel.create(userData);
        results.users++;
      }
    }

    // Migrate Articles
    console.log('📰 Migrating articles...');
    await ArticleModel.deleteMany({});
    for (const article of jsonData.articles) {
      const { id, ...articleData } = article;
      await ArticleModel.create(articleData);
      results.articles++;
    }

    // Migrate Testimonials
    console.log('💬 Migrating testimonials...');
    await TestimonialModel.deleteMany({});
    for (const testimonial of jsonData.testimonials) {
      const { id, ...testimonialData } = testimonial;
      await TestimonialModel.create(testimonialData);
      results.testimonials++;
    }

    // Migrate Submissions
    console.log('📧 Migrating submissions...');
    await SubmissionModel.deleteMany({});
    for (const submission of jsonData.submissions) {
      const { id, ...submissionData } = submission;
      await SubmissionModel.create(submissionData);
      results.submissions++;
    }

    console.log('✅ Migration completed!');
    res.json({
      success: true,
      message: 'Migration completed successfully',
      migrated: results
    });
  } catch (error) {
    console.error('❌ Migration failed:', error);
    res.status(500).json({
      success: false,
      message: 'Migration failed',
      error: error.message
    });
  }
});

// Quick endpoint to create just admin users
router.post('/users-only', async (req, res) => {
  try {
    console.log('📖 Reading JSON data...');
    const jsonData = JSON.parse(readFileSync(dbPath, 'utf8'));

    const existingUsers = await UserModel.find();
    if (existingUsers.length > 0) {
      return res.json({
        success: true,
        message: 'Users already exist',
        count: existingUsers.length
      });
    }

    let count = 0;
    for (const user of jsonData.users) {
      const { id, ...userData } = user;
      await UserModel.create(userData);
      count++;
      console.log(`  ✓ Created user: ${user.email}`);
    }

    res.json({
      success: true,
      message: 'Admin users created successfully',
      count: count
    });
  } catch (error) {
    console.error('❌ Failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create users',
      error: error.message
    });
  }
});

export default router;
