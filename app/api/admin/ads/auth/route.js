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
    const body = await request.json();
    const result = verifyAdminPassword(body?.password || '');

    if (!result.configured && !result.devFallback) {
      return NextResponse.json(
        {
          error:
            'Admin authentication is not configured on this server. Set GAMIARC_ADMIN_SECRET and GAMIARC_ADMIN_PASSWORD in environment variables.',
        },
        { status: 503 }
      );
    }

    if (!result.ok) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json({ authenticated: true, devFallback: result.devFallback });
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

export async function DELETE() {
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
