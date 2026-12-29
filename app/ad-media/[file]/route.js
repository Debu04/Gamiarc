import { readArtwork } from '../../../lib/ads/server/media';

export async function GET(request, { params }) {
  const { file } = await params;
  const bytes = await readArtwork(file);
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(bytes, { headers: {
    'Content-Type': 'image/webp',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
  } });
}

