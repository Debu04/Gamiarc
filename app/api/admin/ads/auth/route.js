import { validOrigin, clientId, withinLimit, readJson } from '../../../../../lib/ads/server/requestPolicy';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAuthConfigurationStatus,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from '../../../../../lib/ads/server/adminAuth';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const authenticated = verifyAdminSessionToken(token);
  const authStatus = getAuthConfigurationStatus();
  return NextResponse.json({
    authenticated,
    ...authStatus,
  });
}

export async function POST(request) {
  try {
    if (!validOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
    if (!withinLimit('login:' + clientId(request), 10, 300000) || !withinLimit('login-global', 60, 300000)) {
      return NextResponse.json({ error: 'Too many attempts. Try again in five minutes.' }, { status: 429 });
    }
    const body = await readJson(request, 4096);
    const result = verifyAdminPassword(body?.password || '');

    if (!result.configured) {
      return NextResponse.json(
        {
          error:
            'Admin access is not configured.',
        },
        { status: 503 }
      );
    }

    if (!result.ok) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  if (!validOrigin(request)) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
