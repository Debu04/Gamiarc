const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Global Leaderboards – Top Players & High Scores',
  description:
    'View real-time global player rankings, weekly and monthly XP leaders, and tournament champions across all GamiArc mini-games.',
  keywords: 'gamiarc leaderboards, gaming rankings, high scores, top players, mini game hall of fame',
  alternates: {
    canonical: '/leaderboards',
  },
  openGraph: {
    title: 'Global Leaderboards – Top Players & High Scores | GamiArc',
    description:
      'View real-time global player rankings, weekly and monthly XP leaders, and tournament champions across all GamiArc mini-games.',
    url: `${siteUrl}/leaderboards`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: mainCoverUrl,
        width: 1200,
        height: 630,
        alt: 'GamiArc Global Leaderboards and Hall of Fame',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Global Leaderboards – Top Players & High Scores | GamiArc',
    description: 'Track the top operatives and competitors across the GamiArc gaming network.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const leaderboardsSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/leaderboards#webpage`,
      url: `${siteUrl}/leaderboards`,
      name: 'GamiArc Global Leaderboards',
      description: 'Official hall of fame and competitive rankings for GamiArc mini-games.',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/leaderboards#breadcrumb`,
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
          name: 'Leaderboards',
          item: `${siteUrl}/leaderboards`,
        },
      ],
    },
  ],
};

export default function LeaderboardsLayout({ children }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(leaderboardsSchema) }}
      />
      {children}
    </>
  );
}

