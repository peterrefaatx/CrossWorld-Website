import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import cloudinary from '../config/cloudinary.js';
import { authenticateToken, requireAdminOrEditor } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload image (admin & editor only)
router.post('/image', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const { image, filename } = req.body;
    
    if (!image || !filename) {
      return res.status(400).json({ message: 'Image and filename required' });
    }

    // Extract base64 data
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      if (image.startsWith('http')) {
        return res.json({ url: image });
      }
      return res.status(400).json({ message: 'Invalid base64 image format' });
    }

    const imageBuffer = Buffer.from(matches[2], 'base64');
    
    // Optimize image using Sharp
    // - Convert to WebP format (better compression)
    // - Resize if larger than 1920px width
    // - Quality 80 (good balance between quality and size)
    let optimizedBuffer;
    try {
      const sharpImage = sharp(imageBuffer);
      const metadata = await sharpImage.metadata();
      
      // Resize if image is too large
      const maxWidth = 1920;
      const maxHeight = 1920;
      
      optimizedBuffer = await sharpImage
        .resize(maxWidth, maxHeight, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 80 })
        .toBuffer();
      
      console.log(`Image optimized: ${metadata.format} (${(imageBuffer.length / 1024).toFixed(2)}KB) → WebP (${(optimizedBuffer.length / 1024).toFixed(2)}KB)`);
    } catch (optimizeError) {
      console.warn('Image processing rejected:', optimizeError.message);
      return res.status(400).json({ message: 'Invalid or unsupported image file' });
    }

    // Check if Cloudinary is configured. If not, use local file storage fallback for development.
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      console.log('⚠️  Cloudinary not configured. Falling back to local file storage.');
      
      const ext = '.webp'; // Use WebP extension for optimized images
      const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      
      const uploadDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      const filePath = path.join(uploadDir, uniqueFilename);
      fs.writeFileSync(filePath, optimizedBuffer);
      
      const localUrl = `/uploads/${uniqueFilename}`;
      console.log('Optimized image uploaded locally:', localUrl);
      return res.json({ url: localUrl });
    }

    // Upload optimized image to Cloudinary
    const base64Image = `data:image/webp;base64,${optimizedBuffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64Image, {
      folder: 'crossworld',
      resource_type: 'auto',
      format: 'webp',
      transformation: [
        { quality: 'auto:good' }, // Cloudinary's automatic quality optimization
        { fetch_format: 'auto' }  // Serve best format based on browser support
      ]
    });
    
    console.log('Optimized image uploaded successfully to Cloudinary:', result.secure_url);
    
    // Return Cloudinary URL
    res.json({ url: result.secure_url });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload image' });
  }
});

export default router;
