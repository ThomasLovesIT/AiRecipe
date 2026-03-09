import express from 'express';
import { updatePreferences, updateAvatar } from '../controllers/userController.js';
import protect from '../middleware/auth.js';

// Import the avatar upload handler from upload.js
// This middleware receives the file, uploads it to Cloudinary,
// and attaches the result to req.file before the controller runs
import { uploadAvatarPhoto } from '../middleware/upload.js';

const router = express.Router();

// All user routes require a valid JWT token
router.use(protect);

// PATCH /api/users/preferences — update default cooking preferences
router.patch('/preferences', updatePreferences);

// PATCH /api/users/avatar — upload a new profile photo
// uploadAvatarPhoto runs FIRST (multer → Cloudinary), then updateAvatar runs
router.patch('/avatar', uploadAvatarPhoto, updateAvatar);

export default router;