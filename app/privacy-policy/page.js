import Link from 'next/link';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Privacy Policy – Gamiarc & Cortenity Platforms',
  description:
    'Comprehensive Privacy Policy for Gamiarc by Cortenity Platforms. Learn about anonymous browser play, device data safety, cookie policies, and GDPR/CCPA/COPPA compliance.',
  keywords: 'gamiarc privacy policy, cortenity privacy, anonymous gaming, browser game privacy, coppa gaming',
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    title: 'Privacy Policy – Gamiarc & Cortenity Platforms',
    description:
      'Comprehensive Privacy Policy for Gamiarc by Cortenity Platforms. Learn about anonymous browser play, device data safety, cookie policies, and compliance.',
    url: `${siteUrl}/privacy-policy`,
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
    title: 'Privacy Policy – Gamiarc & Cortenity Platforms',
    description: 'Learn how Gamiarc protects your privacy with anonymous browser gaming and zero account requirements.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const privacySchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/privacy-policy#webpage`,
      url: `${siteUrl}/privacy-policy`,
      name: 'Privacy Policy – Gamiarc',
      description: 'Privacy policy and data governance practices for the Gamiarc gaming platform.',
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
      '@id': `${siteUrl}/privacy-policy#breadcrumb`,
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
          name: 'Privacy Policy',
          item: `${siteUrl}/privacy-policy`,
        },
      ],
    },
  ],
};

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(privacySchema) }}
      />

      {/* ===== HERO SECTION ===== */}
      <section className="relative text-center pb-8 mb-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#93c5fd] uppercase">
            Legal & Data Governance
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-4xl mx-auto relative z-10">
          Privacy <span className="hero-title-grad">Policy</span>
        </h1>

        <p className="text-[#94a3b8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8 relative z-10">
          Last Revised: November 2026 &bull; Entity: Cortenity Platforms
        </p>
      </section>

      {/* ===== QUICK SUMMARY BANNER ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3b82f6] block mb-2">
              Privacy-by-Default Commitment
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
              We Do Not Sell or Harvest Your Personal Data
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
              Gamiarc is intentionally engineered so you can play without creating an account. Match states, sound preferences, and high scores stay safely on your personal device and are never sent to central database trackers.
            </p>
          </div>
          <Link
            href="/games"
            className="px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold tracking-wider whitespace-nowrap transition-colors flex-shrink-0"
          >
            Play Anonymously
          </Link>
        </div>
      </section>

      {/* ===== ARTICLE 1 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">1.</span> Scope & Data Controller
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            This Privacy Policy governs the access, collection, and storage practices of <strong className="text-white">Gamiarc</strong> (accessible at <code className="text-white">gamiarc.com</code>), owned and operated by <strong className="text-white">Cortenity Platforms</strong>.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            This policy applies across all web properties, subdomains, and embedded mini-game modules hosted under Gamiarc and should be read alongside our companion services (including <a href="https://qlexia.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Qlexia.com</a> and <a href="https://cortenity.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Cortenity.com</a>).
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 2 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">2.</span> Information Architecture & What We Collect
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6">
            Unlike traditional gaming portals that mandate persistent registration, social sign-ins, and invasive identity trackers, Gamiarc collects the bare minimum data required to deliver high-performance gameplay:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-2">A. On-Device Preferences</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                When you play games on Gamiarc, your custom player aliases, turn preferences, sound settings, and local match statistics are saved directly on your personal device. This data is private to your browser and is never uploaded or transmitted to external servers.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-2">B. Infrastructure & Security Logs</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                When your browser requests web assets from our servers, standard HTTP access logs are temporarily recorded (including IP address, browser header, language preference, referring URL, and request timestamp) solely for network security and bot detection.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-2">C. Direct Voluntary Correspondence</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                If you contact us via <code className="text-[#3b82f6]">contact@gamiarc.com</code> or our contact portal, we receive your email address, name, and message contents solely to address your support request or developer partnership inquiry.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ARTICLE 3 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">3.</span> Cookies, Web Storage & Tracking Technologies
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            Gamiarc does not deploy cross-site tracking cookies or fingerprinting scripts. We do not use third-party advertising cookies that track you across different websites.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            You have complete autonomy over your local data. You can inspect, modify, or erase your game data at any time through your browser&rsquo;s settings or by selecting &ldquo;Clear Site Data&rdquo; in your browser preferences.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 4 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">4.</span> Third-Party Service Providers & Content Networks
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            To provide fast global loading times and smooth graphics, Gamiarc integrates with trusted enterprise infrastructure providers:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-[#94a3b8] text-sm md:text-base leading-relaxed">
            <li>
              <strong className="text-white">Google Fonts & Material Symbols:</strong> High-speed typography and UI glyph delivery. Google may log connection metadata per Google&rsquo;s standard privacy policies.
            </li>
            <li>
              <strong className="text-white">Content Delivery Networks (CDNs):</strong> Optimized game asset caching for low latency across global regions.
            </li>
            <li>
              <strong className="text-white">Partner Platforms (Cortenity, Qlexia):</strong> Direct navigation links to our companion creative tools and articles.
            </li>
          </ul>
        </div>
      </section>

      {/* ===== ARTICLE 5 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">5.</span> Children&rsquo;s Privacy Protection (COPPA Compliance)
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            Gamiarc games (such as Ludo, Tic-Tac-Toe, and puzzles) are family-friendly and suitable for players of all ages. In strict accordance with the Children&rsquo;s Online Privacy Protection Act (&ldquo;COPPA&rdquo;), we do not knowingly request, collect, or store personally identifiable information from children under the age of 13.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            Because Gamiarc requires no account creation, children can safely play our browser mini-games without exposing personal identities. If a parent or guardian believes a child has inadvertently submitted contact details to us, please notify <code className="text-[#3b82f6]">contact@gamiarc.com</code> for immediate deletion.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 6 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">6.</span> GDPR & CCPA Compliance Rights
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6">
            Under regulations including the General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), users possess explicit rights regarding their information:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-1">Right to Access</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Verify what information we hold (e.g. email correspondence) and request corrections.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-1">Right to Erasure</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Request immediate expungement of any email correspondence from our support logs.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-1">Non-Discrimination</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">We never discriminate against users who exercise privacy rights. Games remain equally free.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <strong className="text-white block text-sm font-bold mb-1">Zero Data Sale</strong>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Cortenity Platforms has never sold, rented, or monetized personal user data, and never will.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ARTICLE 7 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#3b82f6]">7.</span> Information Security & Encryption
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            We implement industry-standard administrative, physical, and technical security controls—including HTTPS encryption for all communications in transit, access restrictions, and Content Security Policies—to protect user sessions and maintain platform availability.
          </p>
        </div>
      </section>
    </div>
  );
}
