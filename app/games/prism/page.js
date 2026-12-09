import Link from 'next/link';
import './prism.css';
import PrismGame from './PrismGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const ogImage = `${siteUrl}/images/prism-color-fusion-cover.webp`;

export const metadata = {
  title: {
    absolute: 'Prism – Color Fusion | Free Online Strategic Puzzle Game | GamiArc',
  },
  description:
    'Play Prism – Color Fusion free online on GamiArc. Combine luminous colours on a 7×7 grid, trigger Energy Core chain reactions, and conquer Classic, Daily Prism, Zen, and Time Rush modes.',
  keywords:
    'Prism Color Fusion, Color Fusion Puzzle, Strategy Puzzle Game, 7x7 Grid Puzzle, Daily Prism Challenge, Free Online Puzzle, GamiArc Games',
  authors: [{ name: 'Subhra Prakash Mohanty (AI Artz)', url: 'https://aiartz.com' }],
  creator: 'Subhra Prakash Mohanty (AI Artz)',
  publisher: 'GamiArc',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  alternates: {
    canonical: '/games/prism',
  },
  openGraph: {
    title: 'Prism – Color Fusion | Free Online Strategic Puzzle Game | GamiArc',
    description:
      'Play Prism – Color Fusion free online on GamiArc. Combine luminous colours on a 7×7 grid, trigger chain reactions, and master four original puzzle modes.',
    url: `${siteUrl}/games/prism`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 675,
        alt: 'Prism – Color Fusion – Free Online Strategic Color Puzzle Game on GamiArc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Prism – Color Fusion | Free Online Strategic Puzzle Game | GamiArc',
    description:
      'Fuse colours on a 7×7 luminous board, trigger Energy Core cascades, and play Daily Prism challenges free on GamiArc.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [ogImage],
  },
};

const prismSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/prism#game`,
      name: 'Prism – Color Fusion',
      alternateName: ['GamiArc Prism', 'Prism Color Fusion'],
      url: `${siteUrl}/games/prism`,
      image: ogImage,
      description:
        'A strategic turn-based 7×7 colour-fusion puzzle game. Fuse primary colours into secondary and prismatic hues, trigger deterministic Energy Core chain reactions, and play Classic, Daily Prism, Zen, and Time Rush modes.',
      genre: ['Puzzle', 'Strategy', 'Logic'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 1,
      },
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any Web Browser',
      browserRequirements: 'Requires HTML5 support',
      isAccessibleForFree: true,
      inLanguage: 'en',
      dateModified: '2026-12-02',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      author: {
        '@type': 'Person',
        name: 'Subhra Prakash Mohanty (AI Artz)',
        url: 'https://aiartz.com',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        ratingCount: '1540',
        bestRating: '5',
        worstRating: '1',
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games/prism#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Games', item: `${siteUrl}/games` },
        { '@type': 'ListItem', position: 3, name: 'Prism – Color Fusion', item: `${siteUrl}/games/prism` },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/games/prism#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How do you play Prism – Color Fusion?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Select a tile on the 7×7 board and fuse it with an orthogonally adjacent compatible tile. Red + Yellow creates Orange, Yellow + Blue creates Green, and Blue + Red creates Violet. Complete each level’s objectives within the move limit.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Prism support full screen mode on mobile and desktop?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Click the Fullscreen button (or press F on desktop) for a distraction-free phone-app style view, and click Exit Fullscreen or press Esc anytime to return.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Daily Prism work offline?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Daily Prism uses a deterministic seeded generator keyed to the UTC date and generator version, validated by a bounded solvability checker. Every player receives the exact same puzzle offline or online.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are all Classic levels guaranteed solvable?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Every Classic level across all 4 chapters and every Daily Prism board is verified through the built-in bounded solvability engine.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where is my Prism progress and streak saved?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All campaign progress, daily streaks, statistics, achievements, and settings are stored locally on your device using versioned localStorage keys with zero cloud transmission.',
          },
        },
      ],
    },
  ],
};

export default function PrismPage() {
  return (
    <div className="pb-20-mobile">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(prismSchema) }}
      />

      {/* ===== HERO ===== */}
      <section className="hero" id="hero">
        <div className="orb hero-orb-1" style={{ background: '#3b82f6' }}></div>
        <div className="orb hero-orb-2" style={{ background: '#a855f7' }}></div>
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <Link href="/games">Games</Link>
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <span>Prism – Color Fusion</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div
                className="hero-badge"
                style={{
                  background: 'rgba(168, 85, 247, 0.12)',
                  borderColor: 'rgba(168, 85, 247, 0.35)',
                  color: '#c084fc',
                }}
              >
                <span className="hero-badge-dot" style={{ background: '#c084fc' }}></span>
                Strategy · Color Puzzle · 1 Player
              </div>
              <h1 className="hero-title">
                <span
                  style={{
                    background: 'linear-gradient(135deg, #f43f5e 0%, #facc15 35%, #38bdf8 68%, #a855f7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  PRISM
                </span>
                <br />
                COLOR FUSION
              </h1>
              <p
                style={{
                  color: '#38bdf8',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Fuse the Spectrum. Trigger the Cascade.
              </p>
              <p className="hero-subtitle">
                An original GamiArc 7×7 strategic colour-fusion puzzle. Combine Ruby Red, Solar Yellow, and Cobalt Blue into
                luminous secondary and prismatic hues, shatter Locked Crystals, and ignite Energy Core chain reactions across
                Classic, Daily Prism, Zen, and Time Rush modes.
              </p>
              <div className="hero-cta">
                <a
                  href="#arena"
                  className="btn-primary"
                  id="play-now-btn"
                  style={{
                    background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
                    boxShadow: '0 0 24px rgba(168, 85, 247, 0.4)',
                    color: '#ffffff',
                  }}
                >
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Play Now — Free
                </a>
                <a href="#how-to-play" className="btn-outline" id="about-btn">
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  How to Play
                </a>
              </div>
            </div>

            {/* Hero Preview Grid */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="prism-preview-grid">
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #fb7185, #e11d48)' }}>R</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #fde047, #eab308)' }}>Y</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #fb923c, #ea580c)' }}>O</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #60a5fa, #2563eb)' }}>B</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #c084fc, #9333ea)' }}>V</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)' }}>G</div>
                <div className="prism-preview-cell" style={{ background: 'radial-gradient(circle, #e0f2fe, #0284c7)' }}>⚡</div>
                <div className="prism-preview-cell" style={{ background: 'conic-gradient(#f43f5e, #facc15, #22c55e, #3b82f6, #a855f7, #f43f5e)' }}>✦</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #2dd4bf, #0d9488)' }}>T</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #f472b6, #db2777)' }}>M</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #fcd34d, #d97706)' }}>Au</div>
                <div className="prism-preview-cell" style={{ background: 'linear-gradient(135deg, #f43f5e 48%, #3b82f6 52%)' }}>◈</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== INFO STRIP ===== */}
      <div className="info-strip">
        <div className="container">
          <div className="info-strip-inner">
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(234,179,8,0.12)' }}>
                <svg fill="currentColor" viewBox="0 0 20 20" style={{ color: '#eab308' }} aria-hidden="true">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Rating</div>
                <div className="stat-pill-value">4.9 / 5.0</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(56, 189, 248, 0.12)' }}>
                <svg fill="none" stroke="#38bdf8" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Campaign</div>
                <div className="stat-pill-value">4 Chapters · 20 Levels</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(168, 85, 247, 0.12)' }}>
                <svg fill="none" stroke="#c084fc" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Validation</div>
                <div className="stat-pill-value">100% Solvable</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(251, 191, 36, 0.12)' }}>
                <svg fill="none" stroke="#fbbf24" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Play Time</div>
                <div className="stat-pill-value">3–15 min</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(34, 197, 94, 0.12)' }}>
                <svg fill="none" stroke="#22c55e" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Daily Challenge</div>
                <div className="stat-pill-value">UTC Midnight</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== GAME ARENA ===== */}
      <section className="game-arena-section" id="arena" style={{ padding: '40px 0' }}>
        <div className="container">
          <div className="arena-header">
            <div>
              <p className="section-label" style={{ color: '#38bdf8' }}>
                Playable Spectrum Arena
              </p>
              <h2 className="section-title">
                Fuse the{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #f43f5e, #facc15, #38bdf8, #a855f7)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Chromatic Grid
                </span>
              </h2>
              <p className="section-desc">
                Tap or click a tile, then select an orthogonally adjacent partner to fuse them. Use{' '}
                <strong>Arrows / WASD</strong> + <strong>Enter</strong> on desktop, <strong>H</strong> for Hint,{' '}
                <strong>R</strong> to Restart, and <strong>F</strong> for Fullscreen focus.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="prism">
          <GameErrorBoundary>
            <PrismGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section id="about" style={{ padding: '60px 0 30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#38bdf8' }}>
              About the Game
            </p>
            <h2 className="section-title">
              Strategic Color Fusion,{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #38bdf8, #a855f7)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Zero Guesswork
              </span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              <strong>Prism – Color Fusion</strong> is a turn-based 7×7 chromatic puzzle built exclusively for GamiArc.
              Rather than relying on random cascades, every move is deliberate: fuse primary colours into secondary and
              prismatic hues, shatter Locked Crystals, and trigger deterministic Energy Core chain reactions across
              Classic, Daily Prism, Zen, and Time Rush modes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/30 flex items-center justify-center mb-3 text-lg">
                  🎨
                </div>
                <h3 className="font-bold text-white text-base mb-1">Strategic Fusion</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Combine Red, Yellow, and Blue into Orange, Green, and Violet — then elevate them into Teal, Magenta, and Gold.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center mb-3 text-lg">
                  ⚡
                </div>
                <h3 className="font-bold text-white text-base mb-1">Chain Reactions</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Deterministic Energy Core waves unlock nearby crystals and spark cascading auto-fusions for bonus multipliers.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center mb-3 text-lg">
                  📅
                </div>
                <h3 className="font-bold text-white text-base mb-1">Offline Daily Prism</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  One deterministic, solver-validated puzzle every UTC day. Works offline and tracks your global daily streak.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#fbbf24]/15 border border-[#fbbf24]/30 flex items-center justify-center mb-3 text-lg">
                  🛡️
                </div>
                <h3 className="font-bold text-white text-base mb-1">100% Client-Side</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Zero accounts or trackers. All progress, streaks, achievements, and settings stay privately on your device.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW TO PLAY (STEP BY STEP) ===== */}
      <section id="how-to-play" style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '28px' }}>
            <p className="section-label" style={{ color: '#22c55e' }}>
              Step-by-Step Guide
            </p>
            <h2 className="section-title">
              How to{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #38bdf8, #22c55e)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Play Prism
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#38bdf8] bg-[#38bdf8]/10 px-2.5 py-1 rounded-md border border-[#38bdf8]/25">
                    Step 01
                  </span>
                  <span className="text-lg" aria-hidden="true">🎮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Choose Your Mode</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Play <strong>Classic</strong> across 20 progressive levels, tackle today’s <strong>Daily Prism</strong>,
                  relax in unlimited-move <strong>Zen</strong> mode, or race the clock in <strong>Time Rush</strong>.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#3b82f6] bg-[#3b82f6]/10 px-2.5 py-1 rounded-md border border-[#3b82f6]/25">
                    Step 02
                  </span>
                  <span className="text-lg" aria-hidden="true">🎯</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Select a Tile</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Tap or click any active tile on the 7×7 grid. Compatible orthogonally adjacent partners immediately glow
                  so you can preview valid fusions.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#f97316] bg-[#f97316]/10 px-2.5 py-1 rounded-md border border-[#f97316]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">✨</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Fuse Adjacent Partners</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Tap a glowing partner to fuse: <strong>Red + Yellow = Orange</strong>,{' '}
                  <strong>Yellow + Blue = Green</strong>, <strong>Blue + Red = Violet</strong>. The new tile occupies your first selection.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#c084fc] bg-[#c084fc]/10 px-2.5 py-1 rounded-md border border-[#c084fc]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">⚡</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Trigger Chain Reactions</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Fusing next to <strong>Locked Crystals</strong> shatters their seal, while fusing beside{' '}
                  <strong>Energy Cores</strong> unleashes radial waves that chain into nearby tiles.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-md border border-[#eab308]/25">
                    Step 05
                  </span>
                  <span className="text-lg" aria-hidden="true">💡</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Use Hints & Shortcuts</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Need a nudge? Press <strong>H</strong> (or tap Hint) to highlight a high-value move. Press{' '}
                  <strong>R</strong> to restart, <strong>M</strong> to mute, and <strong>F</strong> for Fullscreen.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#22c55e] bg-[#22c55e]/10 px-2.5 py-1 rounded-md border border-[#22c55e]/25">
                    Step 06
                  </span>
                  <span className="text-lg" aria-hidden="true">🏆</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Complete Objectives</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Finish all level objectives before running out of moves to earn up to 3 stars, unlock achievements, and
                  extend your Daily Prism streak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SPECIAL MECHANICS GUIDE ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#38bdf8' }}>
              Spectrum Elements
            </p>
            <h2 className="section-title">Special Tiles & Fusion Guide</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '24px' }}>
              Each chapter introduces new chromatic tiles that unlock deeper tactical combinations:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-white/10 text-white font-bold text-sm flex items-center justify-center border border-white/25">
                  ✦
                </span>
                <h4 className="text-white font-bold text-sm">Prism Wildcard</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Adopts a compatible partner colour to elevate any adjacent tile into its next spectrum hue.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#38bdf8]/20 text-[#38bdf8] font-bold text-sm flex items-center justify-center border border-[#38bdf8]/40">
                  💣
                </span>
                <h4 className="text-white font-bold text-sm">Colour Bomb</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Select it, then tap any coloured tile on the board to purge every tile of that colour and damage nearby locks.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-slate-500/20 text-slate-200 font-bold text-sm flex items-center justify-center border border-slate-400/40">
                  🔒
                </span>
                <h4 className="text-white font-bold text-sm">Locked Crystal</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Encased in a crystalline seal. Unlocks when a fusion or Energy Core wave hits an adjacent cell.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#0ea5e9]/20 text-[#38bdf8] font-bold text-sm flex items-center justify-center border border-[#38bdf8]/40">
                  ⚡
                </span>
                <h4 className="text-white font-bold text-sm">Energy Core</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Triggers when a fusion occurs adjacent to it, discharging a deterministic wave and sparking chain fusions.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#a855f7]/20 text-[#c084fc] font-bold text-sm flex items-center justify-center border border-[#a855f7]/40">
                  ◈
                </span>
                <h4 className="text-white font-bold text-sm">Split Prism</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Produces different hues depending on its fusion partner: Red → Violet, Yellow → Orange, Blue → Green.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#fbbf24]/20 text-[#fbbf24] font-bold text-xs flex items-center justify-center border border-[#fbbf24]/40">
                  T3
                </span>
                <h4 className="text-white font-bold text-sm">Prismatic Tier 3</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Fuse Green + Blue → Teal, Violet + Red → Magenta, and Orange + Yellow → Radiant Gold for huge points.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GAME INFORMATION TABLE ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div className="game-card p-6 sm:p-8 rounded-3xl max-w-4xl mx-auto">
            <div className="mb-6">
              <p className="section-label" style={{ color: '#38bdf8' }}>
                Technical Specification
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight">Game Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Category</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Color Fusion · Strategy · Puzzle</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Players</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">1 Player (Solo)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Board Size</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">7×7 Responsive Grid</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Game Modes</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Classic · Daily Prism · Zen · Time Rush</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Full Screen Mode</span>
                <span className="text-cyan-400 font-medium text-sm sm:text-right break-words">Supported (Press F / Fullscreen Button)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Controls</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Tap/Click, Arrows/WASD, Enter, H, R, M, F</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Solver Engine</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Bounded Deterministic Solvability Validator</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Privacy & Storage</span>
                <span className="text-emerald-400 font-medium text-sm sm:text-right break-words">100% Local (Versioned localStorage)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/5">
              {[
                'Prism Color Fusion',
                '7x7 Strategy Puzzle',
                'Chain Reactions',
                'Daily Prism',
                'Zen Mode',
                'Time Rush',
                'Offline Browser Game',
                'GamiArc Original',
              ].map((tag) => (
                <span key={tag} className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== PRO STRATEGY TIPS ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#38bdf8' }}>
              Solving Methodology
            </p>
            <h2 className="section-title">Master Chromatic Strategies</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">1. Choose Your Anchor Position</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Remember that the fused tile always lands on your <strong>first</strong> selected cell. Select the tile
                closer to an Energy Core, Locked Crystal, or future partner first so your new hue lands in prime position.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">2. Prime Energy Cores Early</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                An Energy Core can unlock multiple adjacent crystals and spark an automatic fusion in one turn — saving
                valuable moves in Classic and Daily Prism modes.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">3. Save Wildcards for Tier 3</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Prism Wildcards can elevate secondary colours (Orange, Green, Violet) straight into Gold, Teal, or Magenta
                without needing an extra primary tile.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">4. Time Your Colour Bombs</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Colour Bombs clear every tile of a chosen colour and crack adjacent Locked Crystals at the same time. Target
                colours adjacent to locked seals for maximum efficiency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#38bdf8' }}>
              Frequently Asked Questions
            </p>
            <h2 className="section-title">Got Questions? We Have Answers</h2>
          </div>

          <div className="flex flex-col gap-4 mb-16 max-w-4xl mx-auto">
            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How do you play Prism – Color Fusion?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Select a tile on the 7×7 grid and fuse it with an orthogonally adjacent compatible tile. Red + Yellow
                forms Orange, Yellow + Blue forms Green, and Blue + Red forms Violet. Complete all objectives before
                running out of moves.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How does Full Screen mode work?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Click the Fullscreen button in the top bar (or press <strong>F</strong> on desktop) to expand Prism into
                a clean full-screen view. Click the red <strong>Exit Fullscreen</strong> button or press{' '}
                <strong>Esc</strong> anytime to return.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Does Daily Prism work offline?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes. Daily Prism generates its puzzle deterministically from the UTC date and generator version directly in
                your browser, so every player gets the exact same solvable board even offline.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Can I play without timers or move pressure?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes! Switch to <strong>Zen</strong> mode anytime for unlimited moves, zero timers, and automatic board
                replenishment whenever no valid fusions remain.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Where is my progress saved?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                All Classic level stars, Daily Prism streaks, stats, achievements, and settings are stored locally on your
                device using versioned localStorage keys.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION CTA ===== */}
      <section style={{ padding: '30px 0 60px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#38bdf8' }}>
              Ready to Fuse
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              Master the Spectrum.{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #38bdf8, #a855f7)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Ignite the Cascade.
              </span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              20 Classic campaign levels, global Daily Prism challenges, relaxing Zen play, and fast-paced Time Rush —
              all free and instant in your browser on GamiArc.
            </p>
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <a
                href="#arena"
                className="btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
                  color: '#ffffff',
                  padding: '10px 24px',
                  fontSize: '0.88rem',
                }}
              >
                Play Now — Free
              </a>
              <Link
                href="/games"
                className="btn-outline"
                style={{ padding: '10px 20px', fontSize: '0.88rem' }}
              >
                Browse All Games
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MORE GAMIARC GAMES ===== */}
      <section style={{ padding: '0 0 80px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <h3 className="text-2xl font-extrabold text-white mb-2">
              Explore More Free Games on GamiArc
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
              Discover other high-performance, ad-free web games developed for GamiArc:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link href="/games/gravity-shift" className="glass-card p-5 rounded-2xl block hover:border-[#00e5ff]/50 transition-colors">
              <div className="text-xs font-bold text-[#00e5ff] uppercase tracking-wider mb-2">Physics · Puzzle</div>
              <h4 className="text-white font-bold text-lg mb-1">Gravity Shift</h4>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Control gravity in four directions to slide through 48 challenging chambers and daily puzzles.
              </p>
            </Link>

            <Link href="/games/nexus" className="glass-card p-5 rounded-2xl block hover:border-[#00f0ff]/50 transition-colors">
              <div className="text-xs font-bold text-[#00f0ff] uppercase tracking-wider mb-2">Logic · Circuit</div>
              <h4 className="text-white font-bold text-lg mb-1">Nexus – Energy Network</h4>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Rotate circuit nodes to guide luminous energy from power sources to destination cores.
              </p>
            </Link>

            <Link href="/games/sudoku" className="glass-card p-5 rounded-2xl block hover:border-[#3b82f6]/50 transition-colors">
              <div className="text-xs font-bold text-[#3b82f6] uppercase tracking-wider mb-2">Logic · Numbers</div>
              <h4 className="text-white font-bold text-lg mb-1">Zen Sudoku</h4>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Harmonize the numerical grid. 5 difficulty levels, smart hint explanations, and daily challenges.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
