// ─────────────────────────────────────────────────────────────────────────────
// middleware/upload.js
// ─────────────────────────────────────────────────────────────────────────────
// This file sets up Multer + Cloudinary for all three photo upload types
// in the app. Multer handles receiving the file from the HTTP request,
// and CloudinaryStorage automatically uploads it to Cloudinary instead
// of saving it to the local disk.
//
// Three upload handlers are exported:
//   1. uploadIngredientPhoto — fridge/pantry photo before generation
//   2. uploadResultPhoto     — finished dish photo after cooking (Path B)
//   3. uploadAvatarPhoto     — user profile picture
//
// Each handler:
//   - Saves to its own Cloudinary folder so files stay organized
//   - Applies a transformation to resize/optimize before storing
//   - Limits file size to prevent abuse
//   - Only accepts image formats (jpg, jpeg, png, webp)
// ─────────────────────────────────────────────────────────────────────────────

import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

// ─────────────────────────────────────────────────────────────────────────────
// STORAGE CONFIGS
// Each CloudinaryStorage instance tells Multer:
//   - Which Cloudinary folder to upload to
//   - Which file formats are allowed
//   - What transformations to apply on upload (resize, quality, crop)
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. Ingredient / fridge photo ─────────────────────────────────────────────
// Used when the user snaps a photo of their fridge/pantry.
// Gemini Vision will analyze this image to detect ingredients.
// We resize to max 1024px wide — large enough for AI analysis, not wasteful.
const ingredientStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    // Saved under recipegen/ingredients in your Cloudinary media library
    folder: 'recipegen/ingredients',

    // Only allow common image formats — rejects PDFs, videos, etc.
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],

    // Resize to max 1024px wide while keeping aspect ratio.
    // 'limit' means: only resize DOWN, never scale up a small image.
    transformation: [{ width: 1024, crop: 'limit' }],
  },
});

// ── 2. Result / finished dish photo ──────────────────────────────────────────
// Used when the user cooks the meal and wants to photograph the result.
// This is Path B in the user flow — optional but adds a nice personal touch.
// Slightly larger than ingredient photos since these are displayed in the UI.
const resultStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'recipegen/results',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],

    // 1200px wide, auto quality — Cloudinary picks the best compression
    // without noticeable quality loss. Saves storage and bandwidth.
    transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
  },
});

// ── 3. Avatar / profile photo ─────────────────────────────────────────────────
// Used when the user uploads a profile picture.
// Cropped to a perfect square (200x200) centered on the face.
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'recipegen/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],

    // 'fill' crops to exact 200x200 square.
    // 'gravity: face' centers the crop on the detected face automatically —
    // so the user's face won't get cut off even if they upload a landscape photo.
    transformation: [{ width: 200, height: 200, crop: 'fill', gravity: 'face' }],
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// MULTER UPLOAD HANDLERS
// Each handler wraps a storage config with a file size limit.
// .single('fieldName') means we expect ONE file with that form field name.
// The fieldName must match what the frontend sends in the FormData.
//
// After multer runs, the uploaded file is available as req.file:
//   req.file.path     → the Cloudinary secure URL (use this to display the image)
//   req.file.filename → the Cloudinary public_id (use this to delete the image later)
// ─────────────────────────────────────────────────────────────────────────────

// Accepts one file from the form field named 'ingredientPhoto'
export const uploadIngredientPhoto = multer({
  storage: ingredientStorage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB max
}).single('ingredientPhoto');

// Accepts one file from the form field named 'resultPhoto'
export const uploadResultPhoto = multer({
  storage: resultStorage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB max
}).single('resultPhoto');

// Accepts one file from the form field named 'avatarPhoto'
export const uploadAvatarPhoto = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max — avatars don't need to be large
}).single('avatarPhoto');