import Link from 'next/link';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cortenity.qlexia.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;

export const metadata = {
  title: 'Terms of Service – Gamiarc & Cortenity Platforms',
  description:
    'Comprehensive Terms of Service for Gamiarc by Cortenity Platforms. Learn about acceptable use, fair play policies, intellectual property rights, and governing law.',
  keywords: 'gamiarc terms of service, cortenity terms, browser games terms, fair play policy, gaming legal agreement',
  alternates: {
    canonical: '/terms-of-service',
  },
  openGraph: {
    title: 'Terms of Service – Gamiarc & Cortenity Platforms',
    description:
      'Comprehensive Terms of Service for Gamiarc by Cortenity Platforms. Learn about acceptable use, fair play, and user terms.',
    url: `${siteUrl}/terms-of-service`,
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
    title: 'Terms of Service – Gamiarc & Cortenity Platforms',
    description: 'Read the official terms and conditions for playing browser mini games on Gamiarc.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const termsSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/terms-of-service#webpage`,
      url: `${siteUrl}/terms-of-service`,
      name: 'Terms of Service – Gamiarc',
      description: 'Terms of service and user agreement for the Gamiarc gaming platform.',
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
      '@id': `${siteUrl}/terms-of-service#breadcrumb`,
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
          name: 'Terms of Service',
          item: `${siteUrl}/terms-of-service`,
        },
      ],
    },
  ],
};

export default function TermsOfServicePage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(termsSchema) }}
      />

      {/* ===== HERO SECTION ===== */}
      <section className="relative text-center pb-8 mb-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="w-2 h-2 rounded-full bg-[#a855f7] animate-pulse"></span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#d8b4fe] uppercase">
            User Agreement & Service Terms
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-4xl mx-auto relative z-10">
          Terms of <span className="hero-title-grad">Service</span>
        </h1>

        <p className="text-[#94a3b8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8 relative z-10">
          Last Revised: November 2026 &bull; Entity: Cortenity Platforms
        </p>
      </section>

      {/* ===== QUICK SUMMARY BANNER ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-[#a855f7]/25">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#c084fc] block mb-2">
              Fair & Transparent Rules
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
              Free Online Entertainment with Zero Paywalls
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
              By visiting Gamiarc and playing our browser mini-games, you agree to these Terms of Service. Our commitment is to maintain high-speed, free, and accessible gaming while protecting our community and intellectual property.
            </p>
          </div>
          <Link
            href="/games"
            className="px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold tracking-wider whitespace-nowrap transition-colors flex-shrink-0"
          >
            Explore Games
          </Link>
        </div>
      </section>

      {/* ===== ARTICLE 1 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">1.</span> Acceptance of Terms & Eligibility
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            These Terms of Service (&ldquo;Terms&rdquo;) constitute a legally binding agreement between you (&ldquo;User,&rdquo; &ldquo;Player,&rdquo; or &ldquo;You&rdquo;) and <strong className="text-white">Cortenity Platforms</strong> (&ldquo;Company,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;), governing your access to and use of <code className="text-white">gamiarc.com</code> (&ldquo;Platform&rdquo;) and its associated game modules.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            You must be at least <strong className="text-white">13 years of age</strong> to access or use the Platform. By using Gamiarc, you affirm that you meet this age threshold and agree to comply fully with these Terms and our <Link href="/privacy-policy" className="text-[#3b82f6] hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 2 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">2.</span> License Grant & Permitted Personal Use
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            Subject to your continuous compliance with these Terms, Cortenity Platforms grants you a limited, non-exclusive, non-transferable, revocable license to access, view, and play Gamiarc games solely for your personal, non-commercial entertainment through standard consumer web browsers.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            No rights or licenses are granted by implication or otherwise, and all rights not expressly granted to you are reserved by Cortenity Platforms.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 3 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">3.</span> Fair Play & Acceptable Use Policy
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6">
            To preserve the integrity and enjoyment of Gamiarc for all players, you agree that you will <strong className="text-white">NOT</strong>:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <span className="text-red-400 font-bold block mb-2">&#10005; Automated Botting</span>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Deploy headless scripts, macros, auto-clickers, or automated bots to simulate gameplay or artificially inflate match statistics.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <span className="text-red-400 font-bold block mb-2">&#10005; Infrastructure Abuse</span>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Launch denial-of-service attacks, tamper with platform code, or scrape website assets for unauthorized commercial rehosting.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
              <span className="text-red-400 font-bold block mb-2">&#10005; Malicious Exploits</span>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Enter offensive, hateful, or abusive player nicknames, or attempt to inject malicious input or exploit service interfaces.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ARTICLE 4 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">4.</span> Intellectual Property & Proprietary Rights
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            All visual designs, UI components, graphics, color palettes, sound designs, original logos, brand artwork, and custom software code on Gamiarc are the exclusive intellectual property of <strong className="text-white">Cortenity Platforms</strong>.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            While classic game rules exist in the public domain, our unique visual artwork, custom designs, software code, and platform presentation are protected under copyright and intellectual property laws.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 5 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">5.</span> External Ecosystem & Third-Party Links
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            Gamiarc includes links to companion platforms operated under the Cortenity umbrella (such as <a href="https://qlexia.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Qlexia.com</a>, <a href="https://aiartrevolution.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">AI Art Revolution</a>, and <a href="https://bestoftrend.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">Best of Trend</a>) as well as third-party social networks.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            Each external platform operates under its own published terms and privacy statements. We encourage you to review the policies of any destination site you visit.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 6 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">6.</span> Disclaimer of Warranties (&ldquo;AS-IS&rdquo;)
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            The Platform, its games, and all content are provided on an <strong className="text-white">&ldquo;AS IS&rdquo;</strong> and <strong className="text-white">&ldquo;AS AVAILABLE&rdquo;</strong> basis without warranties of any kind, whether express or implied.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            Cortenity Platforms expressly disclaims all warranties, including but not limited to merchantability, fitness for a particular purpose, non-infringement, and uninterrupted or error-free browser operation.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 7 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">7.</span> Limitation of Liability
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            To the maximum extent permitted under applicable law, in no event shall Cortenity Platforms, its affiliates, or licensors be liable for any indirect, punitive, incidental, special, exemplary, or consequential damages arising out of or related to your use of or inability to use Gamiarc.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 8 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 flex items-center gap-2.5">
            <span className="text-[#a855f7]">8.</span> Governing Law & Judicial Jurisdiction
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            These Terms shall be governed by, construed, and enforced in accordance with the <strong className="text-white">laws of India</strong>, without regard to conflict of law principles. You agree that any dispute or claim arising out of or in connection with these Terms or the Platform shall be subject to the exclusive jurisdiction of the competent courts of India.
          </p>
        </div>
      </section>

      {/* ===== ARTICLE 9 ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10 border-[#a855f7]/25">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-3 flex items-center gap-2.5">
            <span className="text-[#a855f7]">9.</span> Legal Notices & Corporate Inquiries
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            For questions concerning these Terms, copyright enforcement, or partnership agreements:
          </p>
          <div className="pt-2 text-sm">
            <p className="text-white font-semibold">
              Legal Desk: <a href="mailto:contact@gamiarc.com" className="text-[#3b82f6] hover:underline">contact@gamiarc.com</a>
            </p>
            <p className="text-[#94a3b8] text-xs mt-1">
              Organization: Cortenity Platforms &bull; Corporate Portal: <a href="https://cortenity.com" target="_blank" rel="noopener noreferrer" className="text-[#3b82f6] hover:underline">cortenity.com</a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
