import { NextResponse } from 'next/server';

export function middleware(request) {
  const nonce = btoa(crypto.randomUUID());
  const admin = /^\/admin(?:\/|$)/i.test(request.nextUrl.pathname);
  const dev = process.env.NODE_ENV === 'development';
  const policy = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "'" + (admin ? "" : " https://pagead2.googlesyndication.com https://accounts.google.com/gsi/") + (dev ? " 'unsafe-eval'" : ''),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com" + (admin ? "" : " https://accounts.google.com/gsi/style"),
    "img-src 'self' data: blob: https://images.unsplash.com https://lh3.googleusercontent.com https://*.googlesyndication.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://*.googlesyndication.com https://*.doubleclick.net" + (admin ? "" : " https://accounts.google.com/gsi/") + (dev ? " ws: wss:" : ''),
    "frame-src 'self' https://*.googlesyndication.com https://*.doubleclick.net" + (admin ? "" : " https://accounts.google.com/gsi/"),
    "object-src 'none'", "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'",
  ].join('; ');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('x-admin-page', admin ? '1' : '0');
  headers.set('Content-Security-Policy', policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', policy);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/((?!api/|_next/|favicon.ico|robots.txt|sitemap.xml).*)'] };
