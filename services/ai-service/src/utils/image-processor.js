import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Cloudinary Configuration
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Download image from URL and upload to Cloudinary
 * @param {string} imageUrl - URL of the image to process
 * @param {string} folder - Cloudinary folder (default: 'zalo-chat')
 * @returns {Promise<string>} Cloudinary URL of uploaded image
 */
export async function uploadImageFromUrl(imageUrl, folder = 'zalo-chat') {
  try {
    // Download image from URL
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    // Convert to base64
    const base64Image = Buffer.from(response.data).toString('base64');
    const mimeType = response.headers['content-type'] || 'image/jpeg';
    const dataUri = `data:${mimeType};base64,${base64Image}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: folder,
      resource_type: 'image',
      overwrite: true
    });

    console.log('✅ Image uploaded to Cloudinary:', result.secure_url);
    return result.secure_url;

  } catch (error) {
    console.error('❌ Failed to upload image:', error.message);
    
    // If Cloudinary fails, return original URL (GPT-4o can read some URLs directly)
    console.log('⚠️ Fallback: Using original image URL');
    return imageUrl;
  }
}

/**
 * Check if Cloudinary is configured
 * @returns {boolean}
 */
export function isCloudinaryConfigured() {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Get image info from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<object>}
 */
export async function getImageInfo(publicId) {
  try {
    const result = await cloudinary.api.resource(publicId);
    return result;
  } catch (error) {
    console.error('❌ Failed to get image info:', error.message);
    return null;
  }
}

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<boolean>}
 */
export async function deleteImage(publicId) {
  try {
    await cloudinary.uploader.destroy(publicId);
    console.log('✅ Image deleted from Cloudinary:', publicId);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete image:', error.message);
    return false;
  }
}

export default {
  uploadImageFromUrl,
  isCloudinaryConfigured,
  getImageInfo,
  deleteImage
};
