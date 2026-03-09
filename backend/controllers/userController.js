// ─────────────────────────────────────────────────────────────────────────────
// controllers/userController.js
// ─────────────────────────────────────────────────────────────────────────────
// Handles user-specific actions that aren't auth (register/login).
// Currently covers:
//   1. updatePreferences — save default cooking preferences
//   2. updateAvatar      — upload + save a profile photo via Cloudinary
// ─────────────────────────────────────────────────────────────────────────────

import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/users/preferences
// ─────────────────────────────────────────────────────────────────────────────
// Saves the user's default cooking preferences to MongoDB.
// These are used to pre-fill the GeneratorForm sliders/chips on next visit.
//
// Body: { defaultCookingMethod, defaultCalorieLimit, defaultCookingTime }
// ─────────────────────────────────────────────────────────────────────────────
export const updatePreferences = async (req, res, next) => {
  try {
    const { defaultCookingMethod, defaultCalorieLimit, defaultCookingTime } = req.body;

    // $set with dot notation updates only the nested fields we specify
    // inside the preferences object — it won't wipe out other fields
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'preferences.defaultCookingMethod': defaultCookingMethod,
          'preferences.defaultCalorieLimit':  defaultCalorieLimit,
          'preferences.defaultCookingTime':   defaultCookingTime,
        },
      },
      // new: true returns the UPDATED document, not the original
      // runValidators: true runs the schema validation on the new values
      { new: true, runValidators: true }
    );

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/users/avatar
// ─────────────────────────────────────────────────────────────────────────────
// Uploads a new profile photo to Cloudinary and saves the URL to the user doc.
//
// How it works:
//   The uploadAvatarPhoto multer middleware in userRoutes.js runs BEFORE
//   this controller. By the time we get here, multer has already:
//     1. Received the file from the multipart/form-data request
//     2. Uploaded it to Cloudinary under recipegen/avatars/
//     3. Cropped it to 200x200 centered on the face
//     4. Attached the result to req.file
//
//   So this controller just reads req.file and saves the URL to MongoDB.
//
// req.file fields we use:
//   req.file.path     → Cloudinary secure HTTPS URL (what we display in the UI)
//   req.file.filename → Cloudinary public_id (needed to delete the old photo)
// ─────────────────────────────────────────────────────────────────────────────
export const updateAvatar = async (req, res, next) => {
  try {
    // If multer didn't attach a file, the user sent a bad request
    if (!req.file) {
      res.status(400);
      return next(new Error('No photo uploaded'));
    }

    // --- Delete old avatar from Cloudinary if one exists ---
    // We don't want orphaned images piling up in Cloudinary storage.
    // Fetch the current user to check if they already have an avatar.
    const currentUser = await User.findById(req.user._id);

    if (currentUser.avatarPublicId) {
      // cloudinary.uploader.destroy() deletes the file by its public_id
      // We .catch(() => {}) so a failed deletion doesn't crash the whole request
      await cloudinary.uploader.destroy(currentUser.avatarPublicId).catch(() => {});
    }

    // --- Save the new avatar URL + public_id to MongoDB ---
    // req.file.path     = the full Cloudinary HTTPS URL
    // req.file.filename = the Cloudinary public_id (used for future deletion)
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        avatar:          req.file.path,      // e.g. https://res.cloudinary.com/...
        avatarPublicId:  req.file.filename,  // e.g. recipegen/avatars/abc123
      },
      { new: true }
    );

    // Return just the new avatar URL — the frontend uses this to update the UI
    res.json({ avatar: user.avatar });
  } catch (err) {
    next(err);
  }
};