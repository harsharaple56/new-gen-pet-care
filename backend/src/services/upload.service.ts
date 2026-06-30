import fs from 'fs';
import { cloudinary } from '../config/cloudinary';
import { env } from '../config/env';

/**
 * Upload abstraction. Returns a public URL for an uploaded file regardless of
 * provider, so controllers never depend on local vs. Cloudinary specifics.
 */
export const uploadService = {
  async resolveUrl(file: Express.Multer.File): Promise<string> {
    if (env.uploadProvider === 'cloudinary') {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'pet-premium-care',
      });
      // Local temp file no longer needed once uploaded to Cloudinary.
      fs.promises.unlink(file.path).catch(() => undefined);
      return result.secure_url;
    }
    // Local provider: expose via the static /uploads route.
    return `${env.publicBaseUrl}/uploads/${file.filename}`;
  },

  async resolveMany(files: Express.Multer.File[]): Promise<string[]> {
    return Promise.all(files.map((f) => this.resolveUrl(f)));
  },
};
