/** @type {import('next').NextConfig} */

const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-XSS-Protection',
    value: '0',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },

];

const nextConfig = {
  distDir: process.env.GAMIARC_TEST_BUILD === '1' ? '.next-security' : '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'standalone',
  outputFileTracingExcludes: {
    '/**': ['./.gamiarc-data/ads-db.json', './.gamiarc-data/**/*', './.env*'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  async headers() {
    return [
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/games/Gamiarc_ludo',
        destination: '/games/ludo',
        permanent: true,
      },
      {
        source: '/games/Gamiarc_tictactoe',
        destination: '/games/tic-tac-toe',
        permanent: true,
      },
      ...(process.env.NEXT_PUBLIC_LEADERBOARDS === '1' ? [] : [{
        source: '/leaderboards',
        destination: '/games',
        permanent: false,
      }]),
      {
        source: '/community',
        destination: '/games',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
