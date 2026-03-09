// ─────────────────────────────────────────────────────────────────────────────
// config/cloudinary.js
// ─────────────────────────────────────────────────────────────────────────────
// Cloudinary is a cloud service that stores and serves images/videos.
// We use it in two places in this app:
//   1. Ingredient photos  — when the user uploads a fridge/pantry photo
//                           so Gemini Vision can identify the ingredients
//   2. Result photos      — when the user snaps a photo of the finished dish
//                           (Path B in the user flow)
//
// This file initializes the Cloudinary SDK once with our credentials
// and exports the configured instance so any other file can import and use it.
// ─────────────────────────────────────────────────────────────────────────────

// Cloudinary's npm package exports multiple API versions.
// We import 'v2' (version 2) which is the current stable version,
// and rename it to 'cloudinary' so it's easier to reference throughout the file.
import pkg from 'cloudinary';
const { v2: cloudinary } = pkg;

// Configure the Cloudinary instance with our account credentials.
// All three values come from your Cloudinary Dashboard:
//   cloudinary.com → Log in → Dashboard → Product Environment Credentials
//
// We pull them from .env so they are NEVER hardcoded in source code.
// If someone gets access to your api_secret they can upload/delete
// files from your Cloudinary account, so keep it secret.
cloudinary.config({
  // Your Cloudinary "cloud name" — a unique identifier for your account
  // e.g. "my-recipe-app" — visible in your Cloudinary dashboard URL
 cloud_name: process.env.CLOUDINARY_CLOUD_NAME,

  // Your API key — identifies which Cloudinary account is making the request
  // This is semi-public (it's sent with upload requests) but should still
  // be kept in .env and not committed to GitHub
  api_key: process.env.CLOUDINARY_API_KEY,

  // Your API secret — used to sign upload requests server-side
  // This must NEVER be exposed to the frontend or committed to GitHub
 api_secret: process.env.CLOUDINARY_API_SECRET,

  // secure: true forces all generated URLs to use HTTPS instead of HTTP
  // Always set this to true in production — browsers may block mixed content
secure: true,
});

// Export the configured cloudinary instance.
// Other files import this like:
//   import cloudinary from '../config/cloudinary.js'
// Then use it like:
//   await cloudinary.uploader.upload(file)
//   await cloudinary.uploader.destroy(publicId)
export default cloudinary;