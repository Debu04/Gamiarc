import { headers } from 'next/headers';
import './globals.css';
import Navbar from '../components/layout/Navbar';
import MobileNav from '../components/layout/MobileNav';
import Footer from '../components/layout/Footer';
import { AdManagerProvider } from '../components/ads/AdManager';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;
const logoUrl = '/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp';

export const metadata = {
  title: {
    default: 'GamiArc - Play Free Online Games Instantly',
    template: '%s | GamiArc',
  },
  description:
    'Discover free online games at GamiArc. Play engaging browser games, puzzles and classic favourites instantly on desktop or mobile, with no downloads required.',
  keywords: 'mini games, free online games, neon ludo, tic tac toe, browser games, play games online, instant games, gamiarc, ai artz',
  authors: [{ name: 'Subhra Prakash Mohanty (AI Artz)', url: 'https://www.linkedin.com/in/subhra-prakash/' }],
  creator: 'Subhra Prakash Mohanty (AI Artz)',
  publisher: 'GamiArc',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: logoUrl, sizes: 'any', type: 'image/webp' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: logoUrl,
    apple: [
      { url: logoUrl, sizes: '180x180', type: 'image/webp' },
    ],
  },
  openGraph: {
    title: 'GamiArc - Play Free Online Games Instantly',
    description:
      'Discover free online games at GamiArc. Play engaging browser games, puzzles and classic favourites instantly on desktop or mobile, with no downloads required.',
    type: 'website',
    url: siteUrl,
    siteName: 'GamiArc',
    locale: 'en_US',
    images: [
      {
        url: mainCoverUrl,
        width: 1200,
        height: 630,
        alt: 'GamiArc dark neon theme cover art by Subhra Prakash Mohanty (AI Artz) - Free Online Browser Games',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GamiArc - Play Free Online Games Instantly',
    description:
      'Discover free online games at GamiArc. Play engaging browser games, puzzles and classic favourites instantly on desktop or mobile, with no downloads required.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [
      {
        url: mainCoverUrl,
        alt: 'GamiArc dark neon theme cover art by Subhra Prakash Mohanty (AI Artz) - Free Online Browser Games',
      },
    ],
  },
};

const globalSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'GamiArc',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}${logoUrl}`,
        caption: 'GamiArc official logo by Subhra Prakash Mohanty (AI Artz)',
      },
      image: mainCoverUrl,
      founder: {
        '@type': 'Person',
        name: 'Subhra Prakash Mohanty',
        alternateName: 'AI Artz',
        url: 'https://www.linkedin.com/in/subhra-prakash/',
      },
      sameAs: [
        'https://x.com/ai_artz70',
        'https://www.instagram.com/ai.artz70/',
        'https://www.linkedin.com/in/subhra-prakash/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'GamiArc',
      alternateName: ['Gamiarc', 'GamiArc Games'],
      description: 'Free instant in-browser mini games platform.',
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteUrl}/games?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export const viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get('x-nonce');
  const admin = requestHeaders.get('x-admin-page') === '1';
  return (
    <html lang="en">
      <head>
        {/* NorTon Tag */}
        <meta name="norton-safeweb-site-verification" content="S8KS7GPOS5UWXNPFJ2EIFVMBDUVCXYW88R7MNBC47QHH6R2RDLJHFJKK8IV8T9R81IAW79PVCLK7E0PO0ZT6KBZPBVHNYB8GJ6GYV05NNHXCMUFCHEEB32733T0RK3TL" />


        {/* Google Tag (GTM-TB9CFNH3) */}
        {!admin && <script nonce={nonce}
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TB9CFNH3"
        />}
        <script nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
        />
        <link
          rel="icon"
          type="image/webp"
          href="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp"
        />
        <link
          rel="apple-touch-icon"
          href="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
        <script nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
        />
      </head>
      <body className="text-white font-sans antialiased min-h-screen bg-[#0a0a0a]">
        <AdManagerProvider>
          <Navbar />
          <main className="pb-20 md:pb-0">{children}</main>
          <MobileNav />
          <Footer />
        </AdManagerProvider>
      </body>
    </html>
  );
}
