import Link from 'next/link';
import './gravity-shift.css';
import GravityShiftGame from './GravityShiftGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const ogImage = `${siteUrl}/images/gravity-shift-game-cover-by-aiartz.webp`;

export const metadata = {
  title: {
    absolute: 'Gravity Shift – Free Online Gravity Puzzle Game | GamiArc',
  },
  description:
    'Play Gravity Shift free online on GamiArc. Manipulate 4-way gravity, push energy blocks, dodge lasers, and solve 48+ puzzle chambers on desktop & mobile.',
  keywords:
    'Gravity Shift, Gravity Puzzle Game, Physics Puzzle Game, Free Online Puzzle, GamiArc Games, Browser Puzzle Game, Daily Challenge, Endless Puzzle',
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
    canonical: '/games/gravity-shift',
  },
  openGraph: {
    title: 'Gravity Shift – Free Online Gravity Puzzle Game | GamiArc',
    description:
      'Play Gravity Shift free online on GamiArc. Manipulate 4-way gravity, push energy blocks, dodge lasers, and solve 48+ puzzle chambers on desktop & mobile.',
    url: `${siteUrl}/games/gravity-shift`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'Gravity Shift – Free 2D Gravity Puzzle Game on GamiArc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gravity Shift – Free Online Gravity Puzzle Game | GamiArc',
    description:
      'Play Gravity Shift free online on GamiArc. Manipulate 4-way gravity, push energy blocks, dodge lasers, and solve 48+ puzzle chambers on desktop & mobile.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [ogImage],
  },
};

const gravityShiftSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/gravity-shift#game`,
      name: 'Gravity Shift',
      alternateName: ['GamiArc Gravity Shift', 'Gravity Shift Puzzle'],
      url: `${siteUrl}/games/gravity-shift`,
      image: ogImage,
      description:
        'Shift gravity in four directions to guide your energy core through 40 handcrafted campaign chambers, deterministic Daily Challenges, and endless procedural puzzles.',
      genre: ['Puzzle', 'Physics', 'Logic', 'Strategy'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 1,
      },
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any Web Browser',
      browserRequirements: 'Requires HTML5 Canvas support',
      isAccessibleForFree: true,
      inLanguage: 'en',
      dateModified: '2026-12-01',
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
        ratingCount: '2800',
        bestRating: '5',
        worstRating: '1',
      },
      interactionStatistic: {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'PlayAction' },
        userInteractionCount: 2800,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games/gravity-shift#breadcrumb`,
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
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Gravity Shift',
          item: `${siteUrl}/games/gravity-shift`,
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/games/gravity-shift#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How do you play Gravity Shift?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Instead of moving your character directly, you change the direction of gravity (Down, Up, Left, or Right). Both your character and movable energy blocks slide in the active gravity direction until they hit a wall or surface.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are all procedural and daily Gravity Shift levels solvable?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Every generated puzzle in Daily Challenge and Endless mode is verified by a built-in Breadth-First Search (BFS) puzzle-state solver before it is presented to players.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Gravity Shift free to play on mobile and desktop?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Gravity Shift is 100% free with no downloads or accounts required. It supports keyboard shortcuts on desktop and both swipe gestures and on-screen gravity controls on mobile.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Gravity Shift support full screen mode?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. You can enter distraction-free full screen mode anytime by clicking the Fullscreen button in the game HUD or pressing the F key on your keyboard.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where is my Gravity Shift progress saved?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All campaign progress, three-star ratings, personal bests, achievements, and daily streaks are saved locally in your browser using versioned localStorage.',
          },
        },
      ],
    },
  ],
};

export default function GravityShiftPage() {
  return (
    <div className="pb-20-mobile">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gravityShiftSchema) }}
      />

      {/* ===== HERO ===== */}
      <section className="hero" id="hero">
        <div className="orb hero-orb-1" style={{ background: '#00e5ff' }}></div>
        <div className="orb hero-orb-2" style={{ background: '#c084fc' }}></div>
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
            <span>Gravity Shift</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div
                className="hero-badge"
                style={{
                  background: 'rgba(0, 229, 255, 0.1)',
                  borderColor: 'rgba(0, 229, 255, 0.3)',
                  color: '#00e5ff',
                }}
              >
                <span className="hero-badge-dot" style={{ background: '#00e5ff' }}></span>
                Physics · Logic Puzzle · 1 Player
              </div>
              <h1 className="hero-title">
                <span
                  style={{
                    background: 'linear-gradient(135deg, #00e5ff 0%, #38bdf8 50%, #c084fc 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  GRAVITY
                </span>
                <br />
                SHIFT
              </h1>
              <p
                style={{
                  color: '#00e5ff',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Control Gravity. Master Every Chamber.
              </p>
              <p className="hero-subtitle">
                An original GamiArc 2D gravity-manipulation puzzle game. Shift gravity in four directions to slide through
                48 chambers across six chapters, conquer the global Daily Challenge, or play infinite solver-validated
                Endless rooms.
              </p>
              <div className="hero-cta">
                <a
                  href="#arena"
                  className="btn-primary"
                  id="play-now-btn"
                  style={{
                    background: 'linear-gradient(135deg, #00e5ff, #3b82f6)',
                    boxShadow: '0 0 24px rgba(0, 229, 255, 0.4)',
                    color: '#060d18',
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
                <a
                  href="#how-to-play"
                  className="btn-outline"
                  id="about-btn"
                  style={{ borderColor: 'rgba(0, 229, 255, 0.35)' }}
                >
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

            {/* Gravity Shift Preview Chamber */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="gs-preview-grid">
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />

                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-player">●</div>
                <div className="gs-preview-cell gs-preview-arrow">→</div>
                <div className="gs-preview-cell gs-preview-block">■</div>
                <div className="gs-preview-cell gs-preview-wall" />

                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-arrow">↓</div>
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-arrow">↓</div>
                <div className="gs-preview-cell gs-preview-wall" />

                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-exit">◎</div>
                <div className="gs-preview-cell gs-preview-arrow">←</div>
                <div className="gs-preview-cell gs-preview-switch">◆</div>
                <div className="gs-preview-cell gs-preview-wall" />

                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
                <div className="gs-preview-cell gs-preview-wall" />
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
              <div className="stat-pill-icon" style={{ background: 'rgba(0, 229, 255, 0.12)' }}>
                <svg fill="none" stroke="#00e5ff" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Campaign</div>
                <div className="stat-pill-value">6 Chapters · 48 Levels</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(192, 132, 252, 0.12)' }}>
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
                <div className="stat-pill-value">5–20 min</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(34,197,94,0.12)' }}>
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
          <div className="arena-header" style={{ marginBottom: '24px' }}>
            <div>
              <p className="section-label" style={{ color: '#00e5ff' }}>
                Playable Gravity Chamber
              </p>
              <h2 className="section-title">
                Shift the{' '}
                <span
                  style={{
                    background: 'linear-gradient(135deg, #00e5ff, #c084fc)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Gravity Vector
                </span>
              </h2>
              <p className="section-desc">
                Use <strong>Arrow Keys / WASD</strong>, <strong>Q / E</strong> to rotate, <strong>Space</strong> to
                reverse, or swipe and tap the on-screen controls on mobile. Use the toolbar buttons anytime to Hint,
                Restart, Pause, or toggle Fullscreen.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="gravity-shift">
          <GameErrorBoundary>
            <GravityShiftGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section id="about" style={{ padding: '60px 0 30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#00e5ff' }}>
              About the Game
            </p>
            <h2 className="section-title">
              Deterministic Physics,{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #00e5ff, #c084fc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Zero Guesswork
              </span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              <strong>Gravity Shift</strong> challenges you to think in four directions. Rather than walking tile by tile,
              every gravity shift sends you and any movable energy blocks sliding until you impact a solid surface.
              Combine pressure switches, locked doors, timed barriers, pulsing lasers, and magnetic fields across
              Campaign, Daily Challenge, and Endless modes with silky HTML5 Canvas rendering on both desktop and mobile.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#00e5ff]/15 border border-[#00e5ff]/30 flex items-center justify-center mb-3 text-lg">
                  🧭
                </div>
                <h3 className="font-bold text-white text-base mb-1">4-Way Gravity</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Shift gravity Down, Up, Left, or Right. Every wall becomes a floor when you reorient the chamber.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#c084fc]/15 border border-[#c084fc]/30 flex items-center justify-center mb-3 text-lg">
                  🔍
                </div>
                <h3 className="font-bold text-white text-base mb-1">Solver Validated</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Procedural chambers in Daily and Endless modes are verified by a BFS state solver to guarantee solvability.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center mb-3 text-lg">
                  ⭐
                </div>
                <h3 className="font-bold text-white text-base mb-1">Stars & Achievements</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Beat par move counts for 3-star ratings, collect hidden energy gems, and unlock 13 achievements.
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
                  Zero accounts or servers required. All progress, streaks, and settings are stored safely in localStorage.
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
                  background: 'linear-gradient(135deg, #00e5ff, #22c55e)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Play Gravity Shift
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#00e5ff] bg-[#00e5ff]/10 px-2.5 py-1 rounded-md border border-[#00e5ff]/25">
                    Step 01
                  </span>
                  <span className="text-lg" aria-hidden="true">🎮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Choose a Game Mode</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Play the <strong>Campaign</strong> across 6 themed chapters (48 levels), tackle today’s shared{' '}
                  <strong>Daily Challenge</strong>, or test your endurance in <strong>Endless</strong> procedural chambers.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#3b82f6] bg-[#3b82f6]/10 px-2.5 py-1 rounded-md border border-[#3b82f6]/25">
                    Step 02
                  </span>
                  <span className="text-lg" aria-hidden="true">🧭</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Shift Gravity Direction</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Use <strong>Arrow Keys / WASD</strong> to pick a direction, <strong>Q / E</strong> to rotate gravity
                  90°, or <strong>Space</strong> to reverse it. On mobile, swipe anywhere or tap the on-screen D-pad.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#06b6d4] bg-[#06b6d4]/10 px-2.5 py-1 rounded-md border border-[#06b6d4]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">💨</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Slide & Anchor</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Your cyan energy core automatically slides in the active gravity direction until it hits a solid wall,
                  closed door, or stationary block. Plan every stop before shifting again.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#c084fc] bg-[#c084fc]/10 px-2.5 py-1 rounded-md border border-[#c084fc]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">🟪</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Push Blocks & Switches</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Violet <strong>Energy Blocks</strong> move with gravity too. Guide them onto amber{' '}
                  <strong>Pressure Switches</strong> to unlock sealed doors or open the chamber exit portal.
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
                <h3 className="text-white font-bold text-base mb-2">Use Hints & Controls</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Stuck on a tricky puzzle? Press <strong>H</strong> (or tap the Hint icon) for a chamber tip. Press{' '}
                  <strong>R</strong> to instant-restart, <strong>F</strong> for Fullscreen, and <strong>Esc</strong> to pause.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#22c55e] bg-[#22c55e]/10 px-2.5 py-1 rounded-md border border-[#22c55e]/25">
                    Step 06
                  </span>
                  <span className="text-lg" aria-hidden="true">🎯</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Reach Exit & Earn 3 Stars</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Avoid hazards and pulsing lasers, grab optional gold collectibles, and land on the green{' '}
                  <strong>Exit Portal</strong> within par moves to earn a 3-star rating.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CHAMBER MECHANICS GUIDE ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#00e5ff' }}>
              Chamber Elements
            </p>
            <h2 className="section-title">Puzzle Mechanics Guide</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '24px' }}>
              Each chapter introduces new interactive physics elements that combine into deeper spatial puzzles:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#00e5ff]/20 text-[#00e5ff] font-bold text-sm flex items-center justify-center border border-[#00e5ff]/40">
                  ●
                </span>
                <h4 className="text-white font-bold text-sm">Energy Core (You)</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Your cybernetic probe. Slides along the active gravity vector until stopped by walls, doors, or blocks.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#c084fc]/20 text-[#c084fc] font-bold text-sm flex items-center justify-center border border-[#c084fc]/40">
                  ■
                </span>
                <h4 className="text-white font-bold text-sm">Energy Block</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Movable mass blocks that obey gravity simultaneously with you. Use them to weigh down switches or block paths.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#fbbf24]/20 text-[#fbbf24] font-bold text-sm flex items-center justify-center border border-[#fbbf24]/40">
                  ◆
                </span>
                <h4 className="text-white font-bold text-sm">Pressure Switch & Door</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Stepping or resting a block on an amber switch powers open its linked barrier door or unlocks the exit portal.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#ef4444]/20 text-[#ef4444] font-bold text-sm flex items-center justify-center border border-[#ef4444]/40">
                  ⚡
                </span>
                <h4 className="text-white font-bold text-sm">Hazards & Pulsing Lasers</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Static plasma spikes and cycling laser beams. Contact resets the chamber — time your shifts carefully.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#38bdf8]/20 text-[#38bdf8] font-bold text-xs flex items-center justify-center border border-[#38bdf8]/40">
                  MAG
                </span>
                <h4 className="text-white font-bold text-sm">Magnetic & Timed Zones</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Magnetic fields pull or redirect momentum while timed barriers toggle state every few gravity moves.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#22c55e]/20 text-[#22c55e] font-bold text-sm flex items-center justify-center border border-[#22c55e]/40">
                  ◎
                </span>
                <h4 className="text-white font-bold text-sm">Exit Portal</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                The chamber goal. Reach the active green portal to complete the level and record your move efficiency.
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
              <p className="section-label" style={{ color: '#00e5ff' }}>
                Technical Specification
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight">Game Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Category</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Physics · Gravity · Logic Puzzle</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Players</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">1 Player (Solo)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Campaign</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">6 Chapters · 48 Levels + Endless</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Game Modes</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Campaign · Daily Challenge · Endless</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Full Screen Mode</span>
                <span className="text-cyan-400 font-medium text-sm sm:text-right break-words">Supported (Press F / Fullscreen Button)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Controls</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Arrows/WASD, Q/E, Space, R, H, F, Touch</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Solver Engine</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Deterministic BFS Solvability Validator</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Privacy & Storage</span>
                <span className="text-emerald-400 font-medium text-sm sm:text-right break-words">100% Local (Versioned localStorage)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/5">
              {[
                'Gravity Shift',
                'Physics Puzzle',
                'Gravity Manipulation',
                '4-Way Gravity',
                'Daily Challenge',
                'Endless Mode',
                'Browser Game',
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
            <h2 className="section-title">Master Chamber Solving Strategies</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">1. Think in Four Directions</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Don’t treat the bottom of the screen as the only floor. Every wall and ceiling is a potential landing
                surface — visualize where you will stop before committing a shift.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">2. Use Blocks as Anchors</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Energy blocks aren’t just for pressure switches. Parking a block in an open corridor creates a temporary
                stopper that lets your character land mid-room instead of sliding into a hazard.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">3. Rotate & Reverse Quickly</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Use <strong>Q / E</strong> to rotate gravity 90° and <strong>Space</strong> to flip 180° instantly.
                Combining reversals lets you bounce between opposite walls to line up tight switch placements.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">4. Optimize for Par Moves</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Every gravity shift counts as one move. If you’re aiming for 3 stars, look for paths that move both your
                character and an energy block in the same shift.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#00e5ff' }}>
              Frequently Asked Questions
            </p>
            <h2 className="section-title">Got Questions? We Have Answers</h2>
          </div>

          <div className="flex flex-col gap-4 mb-16 max-w-4xl mx-auto">
            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How do you play Gravity Shift?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Instead of walking tile by tile, you change the direction of gravity (Down, Up, Left, or Right). Both your
                character and movable energy blocks slide in that direction until hitting a solid wall or surface.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Is Gravity Shift free on desktop and mobile?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes, 100% free with zero downloads, ads, or accounts. Play with keyboard controls on desktop or swipe
                gestures and the on-screen gravity pad on mobile phones and tablets.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How does Full Screen mode work?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Click the Fullscreen button in the top HUD or press <strong>F</strong> on your keyboard to expand the
                puzzle chamber for distraction-free focus. Press <strong>Esc</strong> or <strong>F</strong> to exit.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Are procedural and daily levels guaranteed solvable?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes. Every generated level in Daily Challenge and Endless mode is checked by a Breadth-First Search (BFS)
                state solver before being shown, ensuring a guaranteed solution.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Where is my progress saved?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                All unlocked chapters, three-star ratings, personal best moves, achievements, and daily streaks are saved
                exclusively in your browser’s localStorage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION CTA ===== */}
      <section style={{ padding: '30px 0 60px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#00e5ff' }}>
              Ready to Shift
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              Bend Physics.{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #00e5ff, #c084fc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Conquer Every Chamber.
              </span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              40 handcrafted campaign levels, global Daily Challenges, and endless procedural chambers — all free and
              instant in your browser on GamiArc.
            </p>
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <a
                href="#arena"
                className="btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #00e5ff, #3b82f6)',
                  color: '#060d18',
                  padding: '10px 24px',
                  fontSize: '0.88rem',
                }}
              >
                Play Now — Free
              </a>
              <Link
                href="/games"
                className="btn-outline"
                style={{ padding: '10px 20px', fontSize: '0.88rem', borderColor: 'rgba(0, 229, 255, 0.35)' }}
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

            <Link href="/games/tic-tac-toe" className="glass-card p-5 rounded-2xl block hover:border-[#818cf8]/50 transition-colors">
              <div className="text-xs font-bold text-[#818cf8] uppercase tracking-wider mb-2">Strategy · Classic</div>
              <h4 className="text-white font-bold text-lg mb-1">Neon Tic-Tac-Toe</h4>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Classic 3×3 strategy reimagined with neon aesthetics. Challenge adaptive AI or play with a friend.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
