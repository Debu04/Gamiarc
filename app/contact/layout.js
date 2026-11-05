const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Contact Gamiarc – Support, Inquiries & Partnerships',
  description:
    'Get in touch with the Gamiarc and Cortenity Platforms team. Submit indie browser games, report bugs, or explore brand and developer partnerships.',
  keywords: 'contact gamiarc, cortenity support, submit html5 game, game developer inquiry, browser games platform',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Gamiarc – Support, Inquiries & Partnerships',
    description:
      'Have feedback on a game, encountered a technical bug, or want to collaborate with Cortenity Platforms? Send us an official message.',
    url: `${siteUrl}/contact`,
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
    title: 'Contact Gamiarc – Support, Inquiries & Partnerships',
    description: 'Direct communication, developer submissions, and platform support for Gamiarc.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const contactSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      '@id': `${siteUrl}/contact#webpage`,
      url: `${siteUrl}/contact`,
      name: 'Contact Gamiarc',
      description: 'Official support, inquiries, and developer partnership channel for Gamiarc.',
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
      '@id': `${siteUrl}/contact#breadcrumb`,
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
          name: 'Contact',
          item: `${siteUrl}/contact`,
        },
      ],
    },
  ],
};

export default function ContactLayout({ children }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      {children}
    </>
  );
}

