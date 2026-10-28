import express from 'express';
import { publishArticlesJson, publishTestimonialsJson, publishRssFeedsJson } from '../utils/publishStatic.js';
import { verifySmtp } from '../utils/emailNotifier.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Only authenticated admins can trigger upload tests or inspect mail diagnostics
router.use(authenticateToken);
router.use((req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admin privileges required' });
  }
  next();
});

// Test endpoint to manually trigger uploads and see errors
router.get('/trigger-uploads', async (req, res) => {
  const results = {
    articles: { status: 'pending', error: null },
    testimonials: { status: 'pending', error: null },
    rssFeeds: { status: 'pending', error: null }
  };

  try {
    console.log('🧪 Manual upload test started...');
    
    // Test articles upload
    try {
      await publishArticlesJson();
      results.articles.status = 'success';
      console.log('✅ Articles uploaded');
    } catch (error) {
      results.articles.status = 'failed';
      results.articles.error = error.message;
      console.error('❌ Articles failed:', error);
    }

    // Test testimonials upload
    try {
      await publishTestimonialsJson();
      results.testimonials.status = 'success';
      console.log('✅ Testimonials uploaded');
    } catch (error) {
      results.testimonials.status = 'failed';
      results.testimonials.error = error.message;
      console.error('❌ Testimonials failed:', error);
    }

    // Test RSS feeds upload
    try {
      await publishRssFeedsJson();
      results.rssFeeds.status = 'success';
      console.log('✅ RSS feeds uploaded');
    } catch (error) {
      results.rssFeeds.status = 'failed';
      results.rssFeeds.error = error.message;
      console.error('❌ RSS feeds failed:', error);
    }

    res.json({
      message: 'Upload test completed',
      results,
      cloudinaryConfigured: !!process.env.CLOUDINARY_CLOUD_NAME
    });
  } catch (error) {
    res.status(500).json({
      message: 'Upload test failed',
      error: error.message,
      results
    });
  }
});

// Diagnostic endpoint to verify live SMTP settings & connection
router.get('/email-verify', async (req, res) => {
  try {
    const diagnostic = await verifySmtp();
    const statusCode = diagnostic.status === 'connected' ? 200 : (diagnostic.status === 'unconfigured' ? 400 : 502);
    res.status(statusCode).json(diagnostic);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
