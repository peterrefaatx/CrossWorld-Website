import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload image (to Cloudinary, or local fallback in development)
router.post('/image', authenticateToken, async (req, res) => {
  try {
    const { image, filename } = req.body;
    
    if (!image || !filename) {
      return res.status(400).json({ message: 'Image and filename required' });
    }

    // Check if Cloudinary is configured. If not, use local file storage fallback for development.
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      console.log('⚠️  Cloudinary not configured. Falling back to local file storage.');
      
      // Extract base64 data
      const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        if (image.startsWith('http')) {
          return res.json({ url: image });
        }
        return res.status(400).json({ message: 'Invalid base64 image format' });
      }

      const fileBuffer = Buffer.from(matches[2], 'base64');
      const ext = path.extname(filename) || '.png';
      const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      
      const uploadDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      const filePath = path.join(uploadDir, uniqueFilename);
      fs.writeFileSync(filePath, fileBuffer);
      
      const localUrl = `/uploads/${uniqueFilename}`;
      console.log('Image uploaded locally:', localUrl);
      return res.json({ url: localUrl });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(image, {
      folder: 'crossworld',
      resource_type: 'auto',
    });
    
    console.log('Image uploaded successfully to Cloudinary:', result.secure_url);
    
    // Return Cloudinary URL
    res.json({ url: result.secure_url });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload image' });
  }
});

export default router;
