import Link from 'next/link';
import Image from 'next/image';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const mainCoverUrl = `${siteUrl}/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp`;
const logoImage = '/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp';
const coverImage = '/images/black-gamiarc-website-main-image-by-subhra-prakash-mohanty-as-aiartz.webp';

export const metadata = {
  title: {
    absolute: 'About GamiArc – Our Story, Mission & Gaming Platform',
  },
  description:
    'Get to know GamiArc, a browser-based gaming platform built around accessible entertainment, thoughtfully designed games and simple, instant gameplay.',
  keywords: 'about gamiarc, gaming platform, subhra prakash mohanty, ai artz, browser games platform, free online games, cyber gaming',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About GamiArc – Our Story, Mission & Gaming Platform',
    description:
      'Get to know GamiArc, a browser-based gaming platform built around accessible entertainment, thoughtfully designed games and simple, instant gameplay.',
    url: `${siteUrl}/about`,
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
    title: 'About GamiArc – Our Story, Mission & Gaming Platform',
    description:
      'Get to know GamiArc, a browser-based gaming platform built around accessible entertainment, thoughtfully designed games and simple, instant gameplay.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [mainCoverUrl],
  },
};

const aboutSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AboutPage',
      '@id': `${siteUrl}/about#webpage`,
      url: `${siteUrl}/about`,
      name: 'About GamiArc',
      description: 'Overview, origin philosophy, ecosystem, and founder spotlight for GamiArc.',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
      mainEntity: {
        '@type': 'Person',
        name: 'Subhra Prakash Mohanty',
        alternateName: 'AI Artz',
        jobTitle: 'Founder & Chief Architect',
        worksFor: {
          '@type': 'Organization',
          name: 'Cortenity Platforms',
          url: 'https://cortenity.com',
        },
        url: 'https://aiartrevolution.com/meet-ai-artz-and-artzlab/',
        sameAs: [
          'https://www.facebook.com/sp.m.718',
          'https://www.instagram.com/saurav.m_07/',
          'https://x.com/Subhra_M7',
          'https://www.linkedin.com/in/subhra-prakash/',
        ],
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/about#breadcrumb`,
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
          name: 'About',
          item: `${siteUrl}/about`,
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/about#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Is Gamiarc really 100% free?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Every single game on Gamiarc is completely free to play without microtransactions, unlock timers, or paywalls.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do I need to register or download apps?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No registration or download is ever required. Simply open any game page in your browser on desktop, mobile, or tablet to start playing immediately.',
          },
        },
        {
          '@type': 'Question',
          name: 'How is my match progress saved?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Your game preferences and progress stay securely saved in your browser, ensuring your data never leaves your personal device.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can indie developers submit games?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes! We actively support indie web game creators. Reach out to us through our contact page with your playable demo.',
          },
        },
      ],
    },
  ],
};

export default function AboutPage() {
  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />

      {/* ===== HERO SECTION ===== */}
      <section className="relative text-center pb-8 mb-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-white/[0.03] rounded-full blur-[120px] pointer-events-none"></div>

        <div className="inline-flex items-center gap-2.5 version-badge px-5 py-2 rounded-full mb-6 relative z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#a855f7] opacity-60"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#a855f7]"></span>
          </span>
          <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#c084fc] uppercase">
            Cortenity Ecosystem
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 max-w-4xl mx-auto relative z-10">
          Architecting Instant <span className="hero-title-grad">Mini Worlds</span> for the Modern Web
        </h1>

        <p className="text-[#94a3b8] text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8 relative z-10">
          Developed under <strong className="text-white">Cortenity Platforms</strong>, Gamiarc reimagines browser gaming with high-fidelity, instant execution, and zero-friction play.
        </p>

        {/* Quick Platform Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto relative z-10">
          <div className="game-card rounded-2xl p-5 text-center">
            <div className="text-2xl sm:text-3xl font-black text-white mb-1">100%</div>
            <div className="text-xs text-[#3b82f6] font-semibold uppercase tracking-wider">Free to Play</div>
            <div className="text-[0.75rem] text-[#64748b] mt-1">Zero paywalls or fees</div>
          </div>
          <div className="game-card rounded-2xl p-5 text-center">
            <div className="text-2xl sm:text-3xl font-black text-white mb-1">&lt; 2s</div>
            <div className="text-xs text-[#a855f7] font-semibold uppercase tracking-wider">Instant Boot</div>
            <div className="text-[0.75rem] text-[#64748b] mt-1">No app downloads</div>
          </div>
          <div className="game-card rounded-2xl p-5 text-center">
            <div className="text-2xl sm:text-3xl font-black text-white mb-1">0 Data</div>
            <div className="text-xs text-[#22c55e] font-semibold uppercase tracking-wider">Anonymous Play</div>
            <div className="text-[0.75rem] text-[#64748b] mt-1">Private on your device</div>
          </div>
          <div className="game-card rounded-2xl p-5 text-center">
            <div className="text-2xl sm:text-3xl font-black text-white mb-1">100%</div>
            <div className="text-xs text-[#06b6d4] font-semibold uppercase tracking-wider">Responsive</div>
            <div className="text-[0.75rem] text-[#64748b] mt-1">Mobile, tablet & PC</div>
          </div>
        </div>
      </section>

      {/* ===== PLATFORM COVER PREVIEW ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(37,99,235,0.12)]">
          <div className="relative aspect-[21/9] w-full max-h-[440px]">
            <Image
              src={coverImage}
              alt="Gamiarc dark neon theme cover art by Subhra Prakash Mohanty (AI Artz) - Free Online Browser Games"
              fill
              priority
              className="object-cover object-center"
            />
          </div>
          <div className="p-5 sm:p-6 bg-[#0a0e1a]/95 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.08]">
            <div className="flex items-center gap-3">
              <Image
                src={logoImage}
                alt="Gamiarc official logo by Subhra Prakash Mohanty (AI Artz) - Free Browser Games Platform"
                width={36}
                height={36}
                className="w-9 h-9 rounded-lg object-contain"
              />
              <div>
                <p className="text-sm font-bold text-white">Gamiarc Game Engine & Platform Architecture</p>
                <p className="text-xs text-[#64748b]">Engineered by Cortenity Platforms &bull; Designed by Subhra Prakash Mohanty (AI Artz)</p>
              </div>
            </div>
            <Link
              href="/games"
              className="px-5 py-2 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold tracking-wider transition-colors"
            >
              Play Games Now
            </Link>
          </div>
        </div>
      </section>

      {/* ===== THE STORY & MISSION ===== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 items-center">
        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-[#2563eb] text-xs font-semibold tracking-[0.2em] uppercase mb-2">
            Origin & Philosophy
          </p>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4 leading-tight">
            Saving Casual Gaming From App Bloat
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-4">
            Casual gaming once meant launching a game in seconds and enjoying instant fun with friends or solitary puzzles. In recent years, casual games became bloated: massive multi-gigabyte app store downloads, intrusive permission requests, compulsory sign-ups, and aggressive monetization walls.
          </p>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed">
            <strong className="text-white">Gamiarc was created to solve this.</strong> Built from scratch with modern web standards, our platform delivers instant browser-first mini-games. No installations, no forced account credentials, and zero paywalls.
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="game-card rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold mb-4">
              01
            </div>
            <h3 className="text-white font-bold text-base mb-2">Instant In-Browser Execution</h3>
            <p className="text-[#94a3b8] text-xs leading-relaxed">
              Games launch instantly in any modern web browser with silky-smooth responsiveness and zero installation delays.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold mb-4">
              02
            </div>
            <h3 className="text-white font-bold text-base mb-2">Privacy-by-Default</h3>
            <p className="text-[#94a3b8] text-xs leading-relaxed">
              We do not harvest your email or track your personal identity. All high scores, sound preferences, and game history stay safely on your personal device.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold mb-4">
              03
            </div>
            <h3 className="text-white font-bold text-base mb-2">Futuristic Cyber Aesthetics</h3>
            <p className="text-[#94a3b8] text-xs leading-relaxed">
              We reject childish or generic themes in favor of a sleek, dark neon glassmorphic design that feels exhilarating on AMOLED and high-resolution displays.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold mb-4">
              04
            </div>
            <h3 className="text-white font-bold text-base mb-2">Mobile-Native Touch</h3>
            <p className="text-[#94a3b8] text-xs leading-relaxed">
              Engineered mobile-first. Generous tap hit zones, refined touch controls, and responsive screen scaling provide an authentic tactile experience.
            </p>
          </div>
        </div>
      </section>

      {/* ===== CORTENITY PLATFORMS ECOSYSTEM ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <p className="text-[#2563eb] text-xs font-semibold tracking-[0.2em] uppercase mb-2">
            The Cortenity Digital Network
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">
            One Vision. Multiple Digital Platforms.
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed max-w-3xl mb-8">
            Cortenity Platforms operates a network of innovative online properties designed to empower creative professionals, gamers, and tech enthusiasts. Gamiarc works in harmony with our other digital platforms:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            <a
              href="https://qlexia.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition-all group block"
            >
              <div className="text-xs font-bold text-[#3b82f6] uppercase tracking-wider mb-1">Creative Suite</div>
              <h3 className="text-white font-bold text-lg mb-2 group-hover:text-blue-400 transition-colors">Qlexia</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                AI-driven creative tools, prompt generators, and caption generation workflows for modern creators.
              </p>
            </a>

            <a
              href="https://aiartrevolution.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition-all group block"
            >
              <div className="text-xs font-bold text-[#a855f7] uppercase tracking-wider mb-1">Knowledge Hub</div>
              <h3 className="text-white font-bold text-lg mb-2 group-hover:text-purple-400 transition-colors">AI Art Revolution</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                In-depth tutorials, prompt architecture guides, and creative breakthroughs in generative artificial intelligence.
              </p>
            </a>

            <a
              href="https://bestoftrend.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 transition-all group block"
            >
              <div className="text-xs font-bold text-[#22c55e] uppercase tracking-wider mb-1">Insights</div>
              <h3 className="text-white font-bold text-lg mb-2 group-hover:text-emerald-400 transition-colors">Best of Trend</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Curated coverage of trending web technologies, internet culture, digital products, and creator tools.
              </p>
            </a>
          </div>

          <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-[#64748b]">
              Cortenity Platforms &copy; 2026 &bull; All Rights Reserved
            </span>
            <a
              href="https://cortenity.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-white hover:text-[#3b82f6] transition-colors"
            >
              Visit Cortenity.com &rarr;
            </a>
          </div>
        </div>
      </section>

      {/* ===== FOUNDER SPOTLIGHT ===== */}
      <section className="mb-12">
        <div className="game-card rounded-3xl p-8 sm:p-10 md:p-12 w-full max-w-xl lg:max-w-6xl mx-auto flex flex-col items-center text-center relative overflow-hidden">
          {/* Subtle ambient light glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 md:w-96 lg:w-[600px] h-32 bg-gradient-to-b from-blue-500/10 via-purple-500/5 to-transparent rounded-full blur-2xl pointer-events-none"></div>

          {/* Avatar */}
          <div className="relative mb-5 flex-shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-[#2563eb] via-[#818cf8] to-[#a855f7] p-[3px] shadow-lg shadow-blue-500/20">
              <div className="w-full h-full rounded-[21px] bg-[#0a0a0a] flex items-center justify-center">
                <span className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                  SPM
                </span>
              </div>
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-[0.65rem] sm:text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400"></span>
            </span>
            Founder & Chief Architect
          </div>

          {/* Heading */}
          <h3 className="text-2xl sm:text-3xl font-black text-white mb-4 tracking-tight">
            Subhra Prakash Mohanty <span className="text-white/70 font-semibold text-lg sm:text-xl block sm:inline">(AI Artz)</span>
          </h3>

          {/* Description with Links */}
          <p className="text-[#94a3b8] text-sm sm:text-base leading-relaxed mb-6 max-w-3xl">
            Subhra Prakash Mohanty as AI Artz is a digital creator, designer, and founder of{' '}
            <a
              href="https://cortenity.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3b82f6] hover:underline font-semibold"
            >
              Cortenity Platforms
            </a>
            . He works across technology, AI, design, gaming, and digital media, developing projects and brands including{' '}
            <a
              href="https://aiartrevolution.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#a855f7] hover:underline font-semibold"
            >
              AI Art Revolution
            </a>
            ,{' '}
            <a
              href="https://bestoftrend.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#22c55e] hover:underline font-semibold"
            >
              Best of Trend
            </a>
            ,{' '}
            <a
              href="https://qlexia.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3b82f6] hover:underline font-semibold"
            >
              Qlexia
            </a>
            ,{' '}
            <span className="text-white/80 font-medium">Flinkout (Under development)</span>, and{' '}
            <Link
              href="/"
              className="text-[#c084fc] hover:underline font-semibold"
            >
              GamiArc
            </Link>
            . His focus is on creating meaningful digital experiences through thoughtful design and practical technology.
          </p>

          {/* Meet AI Artz Link */}
          <div className="mb-6">
            <a
              href="https://aiartrevolution.com/meet-ai-artz-and-artzlab/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#3b82f6] hover:text-[#60a5fa] transition-colors group"
            >
              Meet AI Artz & ArtzLab <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
            </a>
          </div>

          {/* Social Icons */}
          <div className="pt-5 border-t border-white/[0.08] w-full max-w-xs flex items-center justify-center gap-3">
            <a
              href="https://www.facebook.com/sp.m.718"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 hover:border-[#1877f2] bg-white/[0.03] hover:bg-[#1877f2]/10 text-[#94a3b8] hover:text-[#1877f2] transition-all"
              aria-label="Facebook Profile"
              title="Facebook"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/saurav.m_07/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 hover:border-[#e4405f] bg-white/[0.03] hover:bg-[#e4405f]/10 text-[#94a3b8] hover:text-[#e4405f] transition-all"
              aria-label="Instagram Profile"
              title="Instagram"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://x.com/Subhra_M7"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 hover:border-white bg-white/[0.03] hover:bg-white/10 text-[#94a3b8] hover:text-white transition-all"
              aria-label="X (Twitter) Profile"
              title="X"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/subhra-prakash/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 hover:border-[#0a66c2] bg-white/[0.03] hover:bg-[#0a66c2]/10 text-[#94a3b8] hover:text-[#0a66c2] transition-all"
              aria-label="LinkedIn Profile"
              title="LinkedIn"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64c-.9 0-1.63.73-1.63 1.63s.73 1.63 1.63 1.63 1.63-.73 1.63-1.63-.73-1.63-1.63-1.63Z" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* ===== FREQUENTLY ASKED QUESTIONS ===== */}
      <section className="mb-12">
        <div className="flex flex-col items-center mb-8 text-center">
          <p className="text-[#2563eb] text-xs font-semibold tracking-[0.2em] uppercase mb-2">
            Common Inquiries
          </p>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="game-card rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-2">Is Gamiarc really 100% free?</h3>
            <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
              Yes. Every single game on Gamiarc is completely free to play without microtransactions, unlock timers, or paywalls.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-2">Do I need to register or download apps?</h3>
            <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
              No registration or download is ever required. Simply open any game page in your browser on desktop, mobile, or tablet to start playing immediately.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-2">How is my match progress saved?</h3>
            <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
              Your game preferences and progress stay securely saved in your browser, ensuring your data never leaves your personal device.
            </p>
          </div>

          <div className="game-card rounded-2xl p-6">
            <h3 className="text-white font-bold text-base mb-2">Can indie developers submit games?</h3>
            <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
              Yes! We actively support indie web game creators. Reach out to us through our contact page with your playable demo.
            </p>
          </div>
        </div>
      </section>

      {/* ===== CALL TO ACTION ===== */}
      <section className="text-center">
        <div className="game-card rounded-3xl p-10 md:p-14 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            Ready to Experience the Nexus?
          </h2>
          <p className="text-[#94a3b8] text-sm md:text-base max-w-xl mx-auto mb-8">
            Roll the dice in Neon Ludo or test your tactics against challenging AI in Neon Tic-Tac-Toe.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/games"
              className="px-8 py-3.5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold tracking-wide transition-all shadow-[0_0_24px_rgba(37,99,235,0.4)]"
            >
              Explore All Games
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3.5 rounded-full bg-white/8 hover:bg-white/12 border border-white/15 text-white text-sm font-bold tracking-wide transition-colors"
            >
              Contact Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
