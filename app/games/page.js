import GamesLibraryContent from './GamesLibraryContent';
import { catalogue } from '../../lib/server/catalogue.mjs';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: {
    absolute: 'Free Online Games Library – Play in Your Browser | GamiArc',
  },
  description:
    'Explore free online games on GamiArc, from classic board games to puzzles and strategy challenges. Find a game you enjoy and play directly in your browser.',
  keywords: 'free online games, games library, play in browser, board games, puzzle games, strategy games, gamiarc',
  alternates: {
    canonical: '/games',
  },
  openGraph: {
    title: 'Free Online Games Library – Play in Your Browser | GamiArc',
    description:
      'Explore free online games on GamiArc, from classic board games to puzzles and strategy challenges. Find a game you enjoy and play directly in your browser.',
    url: `${siteUrl}/games`,
    siteName: 'GamiArc',
    type: 'website',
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
    title: 'Free Online Games Library – Play in Your Browser | GamiArc',
    description:
      'Explore free online games on GamiArc, from classic board games to puzzles and strategy challenges. Find a game you enjoy and play directly in your browser.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const gamesSchema = GAMES => ({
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
          url: game.route && game.route !== '#' ? `${siteUrl}${game.route}` : `${siteUrl}/games`,
          image: game.thumbnail && game.thumbnail.startsWith('http') ? game.thumbnail : `${siteUrl}${game.thumbnail}`,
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
});

export default async function GamesLibraryPage({ searchParams }) {
  const games = await catalogue();
  const resolvedSearchParams = await searchParams;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gamesSchema(games)).replaceAll('<', '\\u003c') }}
      />
      <GamesLibraryContent games={games} initialSearch={resolvedSearchParams?.search || ''} />
    </>
  );
}
