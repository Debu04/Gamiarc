const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Global Leaderboards – Top Players & High Scores | Gamiarc',
  description:
    'View real-time global player rankings, weekly and monthly XP leaders, and tournament champions across all Gamiarc mini-games.',
  keywords: 'gamiarc leaderboards, gaming rankings, high scores, top players, mini game hall of fame',
  alternates: {
    canonical: '/leaderboards',
  },
  openGraph: {
    title: 'Global Leaderboards – Top Players & High Scores | Gamiarc',
    description:
      'View real-time global player rankings, weekly and monthly XP leaders, and tournament champions across all Gamiarc mini-games.',
    url: `${siteUrl}/leaderboards`,
    siteName: 'Gamiarc',
    type: 'website',
    images: [
      {
        url: mainCoverUrl,
        width: 1200,
        height: 630,
        alt: 'Gamiarc Global Leaderboards and Hall of Fame',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Global Leaderboards – Top Players & High Scores | Gamiarc',
    description: 'Track the top operatives and competitors across the Gamiarc gaming network.',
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
      name: 'Gamiarc Global Leaderboards',
      description: 'Official hall of fame and competitive rankings for Gamiarc mini-games.',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Cortenity Platforms',
        url: 'https://cortenity.com',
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

