import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const directory = path.join(process.env.GAMIARC_AD_DATA_DIR || path.join(process.cwd(), '.gamiarc-data'), 'media');

// Called only after WebP validation on an authenticated write. Remote references
// stay references. The content address doubles as a stable public cache key.
export async function storeArtwork(image) {
  if (!image.bytes) return image.value;
  const name = createHash('sha256').update(image.bytes).digest('hex') + '.webp';
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temp = path.join(directory, randomUUID() + '.tmp');
  await writeFile(temp, image.bytes, { flag: 'wx', mode: 0o600 });
  await rename(temp, path.join(directory, name));
  return '/ad-media/' + name;
}

export function readArtwork(name) {
  if (!/^[0-9a-f]{64}\.webp$/.test(name)) return null;
  return readFile(path.join(directory, name)).catch(() => null);
}

