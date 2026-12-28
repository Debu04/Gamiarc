// Shared browser/server policy for new ad artwork. Existing legacy images are preserved.
export const MAX_AD_IMAGE_BYTES = 1_500_000;
export const WEBP_ONLY_MESSAGE = 'Only WebP (.webp) images are accepted. Convert the image to WebP before uploading or saving.';
export const WEBP_SIZE_MESSAGE = 'The WebP image must be 1.5 MB or smaller.';
const WEBP_URI = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/i;

export function hasWebpSignature(bytes) {
  return bytes?.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70
    && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80;
}

export function adImageReferenceError(input, { allowEmpty = false } = {}) {
  const value = String(input || '').trim();
  if (!value) return allowEmpty ? '' : 'Choose a WebP image or enter a direct WebP image URL.';
  if (/^data:/i.test(value)) {
    if (value.length > Math.ceil(MAX_AD_IMAGE_BYTES / 3) * 4 + 32) return WEBP_SIZE_MESSAGE;
    const match = value.match(WEBP_URI);
    if (!match || match[1].length % 4 !== 0) return WEBP_ONLY_MESSAGE;
    const encoded = match[1];
    const bytes = (encoded.length / 4) * 3 - (encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0);
    return bytes > MAX_AD_IMAGE_BYTES ? WEBP_SIZE_MESSAGE : '';
  }
  try {
    if (value.includes('\\') || value.startsWith('//')) return WEBP_ONLY_MESSAGE;
    if (/[\x00-\x1f\x7f]/.test(value)) return WEBP_ONLY_MESSAGE;
    const relative = value.startsWith('/');
    const url = new URL(value, 'https://gamiarc.invalid');
    if ((relative && url.origin !== 'https://gamiarc.invalid') || (!relative && url.protocol !== 'https:') || url.username || url.password || (!relative && !/^https:\/\//i.test(value))
        || !url.pathname.toLowerCase().endsWith('.webp')) return 'Use a direct HTTPS or site-relative .webp image URL, or upload a WebP file.';
    return '';
  } catch {
    return 'Enter a valid WebP image URL or upload a WebP file.';
  }
}

export async function readWebpUpload(file) {
  if (!file || !/\.webp$/i.test(file.name || '')) throw new Error(WEBP_ONLY_MESSAGE);
  if (file.size > MAX_AD_IMAGE_BYTES || !file.size) throw new Error(WEBP_SIZE_MESSAGE);
  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!hasWebpSignature(signature)) throw new Error(WEBP_ONLY_MESSAGE);
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the image. Try another WebP file.'));
    reader.readAsDataURL(new Blob([file], { type: 'image/webp' }));
  });
  const dimensions = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error('This WebP image could not be decoded. Export it again and retry.'));
    image.src = dataUrl;
  });
  return { dataUrl, ...dimensions };
}
