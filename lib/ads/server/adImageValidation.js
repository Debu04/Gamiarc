import sharp from 'sharp';
import { adImageReferenceError, hasWebpSignature, MAX_AD_IMAGE_BYTES, WEBP_ONLY_MESSAGE, WEBP_SIZE_MESSAGE } from '../adImagePolicy.js';

// URLs are references only. Do not fetch arbitrary remote URLs from the server.
export async function validateAdImage(input, options = {}) {
  const value = String(input || '').trim();
  const error = adImageReferenceError(value, options);
  if (error) return { error };
  if (!value || !/^data:/i.test(value)) return { value };
  const bytes = Buffer.from(value.slice(value.indexOf(',') + 1), 'base64');
  if (bytes.length > MAX_AD_IMAGE_BYTES) return { error: WEBP_SIZE_MESSAGE };
  if (!hasWebpSignature(bytes)) return { error: WEBP_ONLY_MESSAGE };
  try {
    const meta = await sharp(bytes, { limitInputPixels: 32_000_000 }).metadata();
    if (meta.format !== 'webp' || !meta.width || !meta.height) return { error: WEBP_ONLY_MESSAGE };
    if (meta.width * meta.height > 32_000_000) return { error: 'WebP image dimensions are too large.' };
    // Verify the bytes decode, not just the advertised MIME or filename.
    await sharp(bytes, { limitInputPixels: 32_000_000 }).resize({ width: 1, height: 1, fit: 'inside' }).toBuffer();
    return { value, bytes, width: meta.width, height: meta.pageHeight || meta.height };
  } catch {
    return { error: 'This file is not a decodable WebP image. Convert it to WebP and retry.' };
  }
}
