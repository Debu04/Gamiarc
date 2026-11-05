import './globals.css';
import Navbar from '../components/layout/Navbar';
import MobileNav from '../components/layout/MobileNav';
import Footer from '../components/layout/Footer';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;
const logoUrl = '/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp';

export const metadata = {
  title: 'Gamiarc – Play Free Mini Games Online | Sudoku, Tic-Tac-Toe & More',
  description:
    'Gamiarc is your daily escape into premium browser mini-games by Cortenity Platforms. Play Neon Ludo, Tic-Tac-Toe, Sudoku, and more for free with zero downloads.',
  keywords: 'mini games, free online games, neon ludo, tic tac toe, browser games, play games online, cortenity, subhra prakash mohanty, ai artz',
  authors: [{ name: 'Subhra Prakash Mohanty (AI Artz)' }],
  creator: 'Subhra Prakash Mohanty',
  publisher: 'Cortenity Platforms',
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
    title: 'Gamiarc – Your Daily Escape into Mini Worlds',
    description:
      'Experience premium glassmorphic gaming with neon aesthetics. Play the most addictive mini-games right from your browser.',
    type: 'website',
    url: siteUrl,
    siteName: 'Gamiarc',
    images: [
      {
        url: mainCoverUrl,
        width: 1200,
        height: 630,
        alt: 'Gamiarc dark neon theme cover art by Subhra Prakash Mohanty (AI Artz) - Free Online Browser Games',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gamiarc – Play Free Mini Games Online',
    description: 'Instant play browser mini-games with neon aesthetics. Zero paywalls. Built by Cortenity Platforms.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [
      {
        url: mainCoverUrl,
        alt: 'Gamiarc dark neon theme cover art by Subhra Prakash Mohanty (AI Artz) - Free Online Browser Games',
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
      name: 'Gamiarc',
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}${logoUrl}`,
        caption: 'Gamiarc official logo by Subhra Prakash Mohanty (AI Artz)',
      },
      image: mainCoverUrl,
      founder: {
        '@type': 'Person',
        name: 'Subhra Prakash Mohanty',
        alternateName: 'AI Artz',
      },
      parentOrganization: {
        '@type': 'Organization',
        name: 'Cortenity Platforms',
        url: 'https://cortenity.com',
      },
      sameAs: [
        'https://x.com/ai_artz70',
        'https://www.instagram.com/ai.artz70/',
        'https://in.linkedin.com/company/cortenity',
        'https://qlexia.com',
        'https://cortenity.com',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'Gamiarc',
      description: 'Free instant in-browser mini games platform by Cortenity Platforms.',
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

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
        />
      </head>
      <body className="text-white font-sans antialiased min-h-screen bg-[#0a0a0a]">
        <Navbar />
        <main className="pb-20 md:pb-0">{children}</main>
        <MobileNav />
        <Footer />
      </body>
    </html>
  );
}
