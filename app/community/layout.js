const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Community – Discussions, Guides & Tournaments',
  description:
    'Join the GamiArc gaming community. Share speedrun routes, discuss mini-game strategies, read official patch notes, and compete in tournaments.',
  keywords: 'gamiarc community, gaming forum, ludo strategy, browser game tournaments, speedrunning guides',
  alternates: {
    canonical: '/community',
  },
  openGraph: {
    title: 'Community – Discussions, Guides & Tournaments | GamiArc',
    description:
      'Join the GamiArc gaming community. Share speedrun routes, discuss mini-game strategies, read patch notes, and compete in tournaments.',
    url: `${siteUrl}/community`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: mainCoverUrl,
        width: 1200,
        height: 630,
        alt: 'GamiArc Community and Discussion Portal',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Community – Discussions, Guides & Tournaments | GamiArc',
    description: 'Connect with fellow players, discuss tactics, and participate in weekend tournaments.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const communitySchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/community#webpage`,
      url: `${siteUrl}/community`,
      name: 'GamiArc Community Hub',
      description: 'Community guides, player discussions, and tournament announcements for GamiArc.',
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
      '@id': `${siteUrl}/community#breadcrumb`,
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
          name: 'Community',
          item: `${siteUrl}/community`,
        },
      ],
    },
  ],
};

export default function CommunityLayout({ children }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(communitySchema) }}
      />
      {children}
    </>
  );
}

