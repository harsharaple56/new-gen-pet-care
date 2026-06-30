import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';

/**
 * Cloudinary is configured lazily and only used when UPLOAD_PROVIDER=cloudinary.
 * The local provider remains the default for development.
 */
if (env.uploadProvider === 'cloudinary') {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export { cloudinary };
