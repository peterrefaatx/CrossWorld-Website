import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import cloudinary from '../config/cloudinary.js';
import Testimonial from '../models/Testimonial.js';
import { database } from '../db/database.js';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG and WebP images are allowed'));
    }
  }
});

// Public endpoint to submit a testimonial
router.post('/submit', upload.single('photo'), async (req, res) => {
  try {
    const { name, country, role, text, rating } = req.body;

    // Validation
    if (!name || !country || !text || !rating) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, country, text, and rating are required' 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Photo is required' 
      });
    }

    // Validate text length
    if (text.length < 50 || text.length > 500) {
      return res.status(400).json({ 
        success: false, 
        message: 'Testimonial text must be between 50 and 500 characters' 
      });
    }

    // Process image with sharp: resize to 200x200, convert to webp, compress
    const processedImage = await sharp(req.file.buffer)
      .resize(200, 200, { fit: 'cover', position: 'center' })
      .webp({ quality: 85 })
      .toBuffer();

    // Generate unique filename
    const filename = `testimonial-${Date.now()}-${Math.random().toString(36).substring(7)}.webp`;
    
    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'crossworld/testimonials',
          public_id: filename.replace('.webp', ''),
          resource_type: 'image',
          format: 'webp'
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(processedImage);
    });

    // Create testimonial with pending status
    const testimonialData = {
      name: name.trim(),
      country: country.trim(),
      role: role ? role.trim() : '',
      text: text.trim(),
      rating: parseInt(rating),
      photo: uploadResult.secure_url,
      status: 'pending',
      published: false
    };

    // Save to database (MongoDB if connected, otherwise memory)
    let savedTestimonial;
    if (database.isMongoConnected && database.isMongoConnected()) {
      savedTestimonial = await Testimonial.create(testimonialData);
    } else {
      savedTestimonial = await database.testimonials.create(testimonialData);
    }

    res.status(201).json({
      success: true,
      message: 'Thank you! Your testimonial has been submitted and is pending review.',
      data: {
        id: savedTestimonial._id || savedTestimonial.id,
        name: savedTestimonial.name
      }
    });

  } catch (error) {
    console.error('Error submitting testimonial:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit testimonial. Please try again.'
    });
  }
});

export default router;
