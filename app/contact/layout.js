const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: {
    absolute: 'Contact GamiArc – Support, Feedback & Partnerships',
  },
  description:
    'Contact GamiArc for game support, feedback, technical issues, developer submissions and business partnerships. Get in touch with our team.',
  keywords: 'contact gamiarc, game support, feedback, bug report, developer submissions, business partnerships, browser games',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact GamiArc – Support, Feedback & Partnerships',
    description:
      'Contact GamiArc for game support, feedback, technical issues, developer submissions and business partnerships. Get in touch with our team.',
    url: `${siteUrl}/contact`,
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
    title: 'Contact GamiArc – Support, Feedback & Partnerships',
    description:
      'Contact GamiArc for game support, feedback, technical issues, developer submissions and business partnerships. Get in touch with our team.',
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
      name: 'Contact GamiArc',
      description: 'Official support, inquiries, and developer partnership channel for GamiArc.',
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

