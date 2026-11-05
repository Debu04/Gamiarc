import { Suspense } from 'react';
import GamesLibraryContent from './GamesLibraryContent';
import { GAMES } from '../../lib/games';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Games Library – Play Free Online Mini Games | Gamiarc',
  description:
    'Browse the full Gamiarc library of 200+ free online mini games. Filter by action, strategy, puzzle, board games, sports, and casual games with zero downloads.',
  keywords: 'free mini games, online games library, play ludo online, play tic tac toe online, browser games, free casual games',
  alternates: {
    canonical: '/games',
  },
  openGraph: {
    title: 'Games Library – Play Free Online Mini Games | Gamiarc',
    description:
      'Browse the full Gamiarc library of free online mini games. Play instantly in your browser with zero paywalls.',
    url: `${siteUrl}/games`,
    siteName: 'Gamiarc',
    type: 'website',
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
    title: 'Games Library – Play Free Online Mini Games | Gamiarc',
    description: 'Explore the full catalog of free browser mini games on Gamiarc. Instant play, no downloads.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const gamesSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${siteUrl}/games#webpage`,
      url: `${siteUrl}/games`,
      name: 'Gamiarc Games Library',
      description: 'Explore all free in-browser games available on Gamiarc.',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
      },
      about: {
        '@type': 'ItemList',
        itemListElement: GAMES.map((game, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: game.name,
          url: `${siteUrl}${game.route}`,
          description: game.description,
        })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Games',
          item: `${siteUrl}/games`,
        },
      ],
    },
  ],
};

function GamesLoadingFallback() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 max-w-7xl mx-auto flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#2563eb] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[#94a3b8] text-sm font-medium">Loading games library...</p>
      </div>
    </div>
  );
}

export default function GamesLibraryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gamesSchema) }}
      />
      <Suspense fallback={<GamesLoadingFallback />}>
        <GamesLibraryContent />
      </Suspense>
    </>
  );
}
