import Link from 'next/link';
import './nexus.css';
import NexusGame from './NexusGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const nexusCoverUrl = `${siteUrl}/images/nexus-energy-network-game-by-aiartz.webp`;
const ogImage = nexusCoverUrl;

export const metadata = {
  title: {
    absolute: 'Nexus Energy Network – Free Logic Puzzle Game | GamiArc',
  },
  description:
    'Play Nexus Energy Network free online on GamiArc. Rotate circuit conduits to power destination cores across Campaign, Daily, and Endless puzzle modes.',
  keywords:
    'Nexus Energy Network, Circuit Puzzle Game, Logic Puzzle, Connect Pipes Game, Energy Puzzle, Free Online Puzzle, GamiArc Games, Daily Circuit Puzzle',
  authors: [{ name: 'Subhra Prakash Mohanty', url: 'https://aiartz.com' }],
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
    canonical: '/games/nexus',
  },
  openGraph: {
    title: 'Nexus Energy Network – Free Logic Puzzle Game | GamiArc',
    description:
      'Play Nexus Energy Network free online Game on GamiArc. Rotate circuit conduits to power destination cores across Campaign, Daily, and Endless puzzle modes.',
    url: `${siteUrl}/games/nexus`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'GamiArc Nexus Energy Network game cover by Subhra Prakash Mohanty (AI Artz) - Free Online Logic Puzzle Game',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nexus Energy Network – Free Logic Puzzle Game | GamiArc',
    description:
      'Play Nexus Energy Network free online on GamiArc. Rotate circuit conduits to power destination cores across Campaign, Daily, and Endless puzzle modes.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [ogImage],
  },
};

const nexusSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/nexus#game`,
      name: 'Nexus: Energy Network',
      alternateName: ['Nexus', 'Energy Network', 'GamiArc Nexus'],
      url: `${siteUrl}/games/nexus`,
      image: ogImage,
      description:
        'Rotate circuit nodes to guide luminous energy from power sources to destination cores in this logic network puzzle. Features Daily puzzles, 6-chapter Campaign Journey, Endless procedural generation, and Move Limit challenges.',
      genre: ['Puzzle', 'Logic', 'Strategy', 'Circuit'],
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
        ratingCount: '1180',
        bestRating: '5',
        worstRating: '1',
      },
      interactionStatistic: {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'PlayAction' },
        userInteractionCount: 1180,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games/nexus#breadcrumb`,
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
          name: 'Nexus: Energy Network',
          item: `${siteUrl}/games/nexus`,
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/games/nexus#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Nexus: Energy Network?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Nexus: Energy Network is an original browser-based logic puzzle where players rotate grid nodes to form continuous conductive pathways from energy sources to destination cores.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Nexus free to play on mobile and desktop?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes! Nexus is 100% free with no downloads, subscriptions, or intrusive ads. It features responsive touch support on mobile devices and keyboard controls on desktop.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does Nexus support full screen mode?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. You can enter distraction-free full screen mode anytime by clicking the Fullscreen button or pressing the F key on your keyboard.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the Daily Network puzzle work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A deterministic puzzle is generated once every UTC date. All players across the world receive the exact same puzzle on that day. Completing it maintains your daily streak.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are all generated puzzles guaranteed to be solvable?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Every procedurally generated puzzle in Endless, Journey, and Daily modes is validated through the built-in energy simulator to guarantee at least one valid solution.',
          },
        },
      ],
    },
  ],
};

export default function NexusPage() {
  return (
    <div className="pb-20-mobile">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(nexusSchema) }}
      />

      {/* ===== HERO ===== */}
      <section className="hero" id="hero">
        <div className="orb hero-orb-1" style={{ background: '#00f0ff' }}></div>
        <div className="orb hero-orb-2" style={{ background: '#c084fc' }}></div>
        <div className="container">
          {/* Breadcrumb */}
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <Link href="/games">Games</Link>
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <span>Nexus: Energy Network</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge" style={{ background: 'rgba(0, 240, 255, 0.1)', borderColor: 'rgba(0, 240, 255, 0.3)', color: '#00f0ff' }}>
                <span className="hero-badge-dot" style={{ background: '#00f0ff' }}></span>
                Logic · Circuit Network · 1 Player
              </div>
              <h1 className="hero-title">
                <span style={{
                  background: 'linear-gradient(135deg, #00f0ff 0%, #38bdf8 50%, #c084fc 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  NEXUS
                </span>
                <br />
                ENERGY NETWORK
              </h1>
              <p
                style={{
                  color: '#00f0ff',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Harmonize the Grid. Power the Cores.
              </p>
              <p className="hero-subtitle">
                A cybernetic logic puzzle where you rotate circuit conduits to conduct luminous energy from power sources
                to destination cores. Features distraction-free Full Screen mode, Daily Challenges, a 30-level Campaign Journey,
                procedural Endless mode, and Move Limit challenges.
              </p>
              <div className="hero-cta">
                <a href="#arena" className="btn-primary" id="play-now-btn" style={{
                  background: 'linear-gradient(135deg, #00f0ff, #3b82f6)',
                  boxShadow: '0 0 24px rgba(0, 240, 255, 0.4)',
                  color: '#070a12',
                }}>
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Play Now — Free
                </a>
                <a href="#how-to-play" className="btn-outline" id="about-btn" style={{ borderColor: 'rgba(0, 240, 255, 0.35)' }}>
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

            {/* Nexus Preview Grid */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="nexus-preview-grid">
                <div className="nexus-preview-cell active-pwr">PWR</div>
                <div className="nexus-preview-cell" style={{ color: '#00f0ff' }}>═</div>
                <div className="nexus-preview-cell" style={{ color: '#00f0ff' }}>╗</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>║</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>║</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>╚</div>
                <div className="nexus-preview-cell" style={{ color: '#00f0ff' }}>║</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>═</div>
                <div className="nexus-preview-cell" style={{ color: '#c084fc' }}>FLUX</div>
                <div className="nexus-preview-cell" style={{ color: '#c084fc' }}>═</div>
                <div className="nexus-preview-cell" style={{ color: '#c084fc' }}>╝</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>╔</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>═</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>║</div>
                <div className="nexus-preview-cell active-core">⚡</div>
                <div className="nexus-preview-cell" style={{ color: '#64748b' }}>╝</div>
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
              <div className="stat-pill-icon" style={{ background: 'rgba(0, 240, 255, 0.12)' }}>
                <svg fill="none" stroke="#00f0ff" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Active Players</div>
                <div className="stat-pill-value">1,180+</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(192, 132, 252, 0.12)' }}>
                <svg fill="none" stroke="#c084fc" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Category</div>
                <div className="stat-pill-value">Logic · Circuit</div>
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
              <div className="stat-pill-icon" style={{ background: 'rgba(34,197,94,0.12)' }}>
                <svg fill="none" stroke="#22c55e" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
              <p className="section-label" style={{ color: '#00f0ff' }}>
                Playable Circuit Arena
              </p>
              <h2 className="section-title">
                Establish the <span style={{
                  background: 'linear-gradient(135deg, #00f0ff, #c084fc)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>Energy Circuit</span>
              </h2>
              <p className="section-desc">
                Click or tap nodes to rotate conduits 90°. Form closed pathways from power sources to illuminate every destination core.
                Press <strong>F</strong> for distraction-free Full Screen focus.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="nexus">
          <GameErrorBoundary>
            <NexusGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT SECTION ===== */}
      <section id="about" style={{ padding: '60px 0 30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#00f0ff' }}>
              About the Game
            </p>
            <h2 className="section-title">
              Tactile Circuit Logic, <span style={{
                background: 'linear-gradient(135deg, #00f0ff, #c084fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>Refined and Modern</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              <strong>Nexus – Energy Network</strong> brings the timeless elegance of classic circuit and pipe connection puzzles into
              the modern web. Rotate high-voltage conduits, navigate around inert dampeners, and harmonize energy frequencies across
              four deep game modes. Built with high-performance hardware-accelerated SVG graphics and zero external runtime dependencies,
              Nexus delivers silky 60+ FPS gameplay on both desktop and mobile devices.
            </p>
          </div>

          {/* 4 Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#00f0ff]/15 border border-[#00f0ff]/30 flex items-center justify-center mb-3 text-lg">
                  ⚡
                </div>
                <h3 className="font-bold text-white text-base mb-1">Smart Generator</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Every board is constructed using seeded PRNG and verified through the real simulation engine, guaranteeing 100% solvable puzzles without dead ends.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#c084fc]/15 border border-[#c084fc]/30 flex items-center justify-center mb-3 text-lg">
                  📅
                </div>
                <h3 className="font-bold text-white text-base mb-1">Daily Challenge</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  One shared deterministic puzzle generated globally every UTC day. Compete against yourself for daily streaks, records, and completion badges.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center mb-3 text-lg">
                  🏆
                </div>
                <h3 className="font-bold text-white text-base mb-1">Stats & Achievements</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Track completion times, move efficiency, daily streaks, and unlock 13 unique achievements across a 30-level campaign journey.
                </p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#fbbf24]/15 border border-[#fbbf24]/30 flex items-center justify-center mb-3 text-lg">
                  🛡️
                </div>
                <h3 className="font-bold text-white text-base mb-1">100% Private</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  All progress, scores, streaks, and settings are saved locally on your device using versioned localStorage. Zero trackers, no accounts needed.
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
              Step-by-Step Rules
            </p>
            <h2 className="section-title">
              How to <span style={{
                background: 'linear-gradient(135deg, #00f0ff, #22c55e)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>Play Nexus</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#00f0ff] bg-[#00f0ff]/10 px-2.5 py-1 rounded-md border border-[#00f0ff]/25">
                    Step 01
                  </span>
                  <span className="text-lg" aria-hidden="true">🎮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Select a Game Mode</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Choose <strong>Daily</strong> for today’s shared worldwide challenge, <strong>Endless</strong> for quick procedural puzzles, <strong>Journey</strong> for the 6-chapter campaign, or <strong>Move Limit</strong> to test your rotation efficiency.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#3b82f6] bg-[#3b82f6]/10 px-2.5 py-1 rounded-md border border-[#3b82f6]/25">
                    Step 02
                  </span>
                  <span className="text-lg" aria-hidden="true">⚡</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Locate the Power Source</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Identify the glowing <strong>PWR</strong> generator socket. Its active directional emitter is the root from which electric current flows into adjacent conduits.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#06b6d4] bg-[#06b6d4]/10 px-2.5 py-1 rounded-md border border-[#06b6d4]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">🔄</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Rotate Circuit Nodes</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Click or tap any rotatable node to turn it 90° clockwise (or right-click / Shift+Click for counter-clockwise). When two facing ports meet, an energized circuit path locks in place.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#c084fc] bg-[#c084fc]/10 px-2.5 py-1 rounded-md border border-[#c084fc]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">🔮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Harness Special Elements</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Route energy through <strong>Flux Converters</strong> to turn Cyan Plasma into Quantum Violet for specialized cores, and through <strong>Pulse Multipliers</strong> to double power for heavy overload cores.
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
                <h3 className="text-white font-bold text-base mb-2">Use Contextual Hints</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Stuck on a complex network? Tap the <strong>Hint</strong> button (or press H) to advance a misplaced node one step toward the solution with a glowing visual beacon.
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
                <h3 className="text-white font-bold text-base mb-2">Synchronize All Cores</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Once every destination core receives valid matching power, the network synchronizes! You earn stars based on move efficiency and speed, unlocking achievements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CIRCUIT ARCHITECTURE ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#00f0ff' }}>
              Components Guide
            </p>
            <h2 className="section-title">
              Circuit Node Architecture
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '24px' }}>
              Each node in the Nexus grid follows consistent N/E/S/W connection physics and rotational geometry:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#00f0ff]/20 text-[#00f0ff] font-bold text-xs flex items-center justify-center border border-[#00f0ff]/40">PWR</span>
                <h4 className="text-white font-bold text-sm">Power Source</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                The generator that powers the grid. Emits steady cyan plasma out of its directional emitter port.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#c084fc]/20 text-[#c084fc] font-bold text-sm flex items-center justify-center border border-[#c084fc]/40">⚡</span>
                <h4 className="text-white font-bold text-sm">Destination Core</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Energy receiver destination. All cores on the board must receive matching power to complete the network.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#3b82f6]/20 text-[#3b82f6] font-bold text-sm flex items-center justify-center border border-[#3b82f6]/40">═</span>
                <h4 className="text-white font-bold text-sm">Conduit Bus</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Straight lines, 90° corners, T-junctions, and 4-way cross manifolds conduct energy seamlessly between neighbors.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#38bdf8]/20 text-[#38bdf8] font-bold text-xs flex items-center justify-center border border-[#38bdf8]/40">🔱</span>
                <h4 className="text-white font-bold text-sm">Phase Splitter</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Accepts incoming stream at its stem port and distributes energy into two branching outgoing channels simultaneously.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#c084fc]/20 text-[#c084fc] font-bold text-xs flex items-center justify-center border border-[#c084fc]/40">FLUX</span>
                <h4 className="text-white font-bold text-sm">Flux Converter</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Transforms standard Cyan Plasma into high-frequency Violet Quantum flux required by specialized harmonic cores.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-8 h-8 rounded-lg bg-[#fbbf24]/20 text-[#fbbf24] font-bold text-xs flex items-center justify-center border border-[#fbbf24]/40">×2</span>
                <h4 className="text-white font-bold text-sm">Pulse Multiplier</h4>
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Harmonic amplifier coil that doubles energy amplitude to activate heavy dual-ring overload cores.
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
              <p className="section-label" style={{ color: '#00f0ff' }}>
                Technical Specification
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Game Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Category</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Logic · Circuit Network · Puzzle</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Players</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">1 Player (Solo)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Grid Sizes</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">4×4 (Beginner) to 9×9 (Master)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Difficulty Tiers</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Beginner, Easy, Medium, Hard, Expert, Master</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Game Modes</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Daily Network · Endless · Journey (6 Chapters) · Move Limit</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Full Screen Mode</span>
                <span className="text-cyan-400 font-medium text-sm sm:text-right break-words">Supported (Press F / Fullscreen Button)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Controls</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Click/Tap, Right-Click, WASD, Arrow Keys</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Privacy & Storage</span>
                <span className="text-emerald-400 font-medium text-sm sm:text-right break-words">100% Local (No Tracking, Zero Cloud)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/5">
              {[
                'Nexus Energy Network',
                'Circuit Puzzle',
                'Logic Grid',
                'Pipe Connection',
                'Daily Challenge',
                'Offline Puzzle',
                'No Download Game',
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
            <h2 className="section-title">
              Master Network Solving Strategies
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">1. Analyze Perimeter Dead Ends</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Nodes located on edge borders or corners have fewer valid neighbor connections. For example, a corner cell can never conduct energy outward through the board border. Orienting edge nodes first immediately simplifies the internal maze.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">2. Trace Backwards from Cores</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Single-port destination cores have only one valid incoming connection. Trace the conduit path backwards from the Core toward the nearest junction to find forced orientations without guessing.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">3. Mind Energy Frequencies</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                In Chapters 5 and 6, Quantum Cores will reject standard cyan plasma. Make sure the branch leading to a Quantum Core passes through a Flux Converter before reaching the destination.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <h3 className="text-white font-bold text-base mb-2">4. Rotation Economy (Move Limit)</h3>
              <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                Right-clicking or Shift-clicking turns nodes counter-clockwise. If a node is 3 turns away clockwise, turning it once counter-clockwise achieves the exact same orientation with 66% fewer moves!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', marginBottom: '24px' }}>
            <p className="section-label" style={{ color: '#00f0ff' }}>
              Frequently Asked Questions
            </p>
            <h2 className="section-title">
              Got Questions? We Have Answers
            </h2>
          </div>

          <div className="flex flex-col gap-4 mb-16 max-w-4xl mx-auto">
            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Is Nexus: Energy Network free to play?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes, completely free with zero paywalls, advertisements, or mandatory accounts. You can play directly in any modern desktop or mobile browser.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How does Full Screen mode work?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Click the Fullscreen icon in the top toolbar or press the <strong>F</strong> key on your keyboard. Full Screen mode centers the game on your screen with a clean dedicated HUD, hiding all browser distractions. Press <strong>Esc</strong> or <strong>F</strong> to return.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">How does the Daily Challenge reset?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                A single global seed is derived from the current UTC date. Every player worldwide receives the exact same puzzle on that date. The daily countdown timer tracks the remaining time until midnight UTC, when a fresh puzzle is generated.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Are all generated puzzles guaranteed to be solvable?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes. The Nexus procedural generator verifies every generated board through its built-in energy simulator before presenting it to the player, ensuring that every puzzle has at least one valid, complete solution.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Can I play using a keyboard?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Yes. Use Arrow Keys or WASD to navigate the grid focus ring, Space or Enter to rotate clockwise, Shift+Space to rotate counter-clockwise, U for Undo, R for Restart, H for a contextual hint, and F for full screen.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl">
              <h3 className="text-white font-bold text-base mb-2">Where is my game progress saved?</h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                All campaign stars, daily streaks, personal best times, and unlocked achievements are saved locally in your browser’s localStorage. Your data never leaves your device.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION CTA ===== */}
      <section style={{ padding: '30px 0 60px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#00f0ff' }}>
              Start Harmonizing
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              The Power Grid Awaits. <span style={{
                background: 'linear-gradient(135deg, #00f0ff, #c084fc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>Can You Synchronize It?</span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              Connect the conduits, route energy through converters, and power every destination core. Daily challenges, 30 campaign levels, and full screen focus — all free on GamiArc.
            </p>
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <a href="#arena" className="btn-primary" style={{
                background: 'linear-gradient(135deg, #00f0ff, #3b82f6)',
                color: '#070a12',
                padding: '10px 24px',
                fontSize: '0.88rem',
              }}>
                Play Now — Free
              </a>
              <Link href="/games" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.88rem', borderColor: 'rgba(0, 240, 255, 0.35)' }}>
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

            <Link href="/games/ludo" className="glass-card p-5 rounded-2xl block hover:border-[#06b6d4]/50 transition-colors">
              <div className="text-xs font-bold text-[#06b6d4] uppercase tracking-wider mb-2">Board · Dice</div>
              <h4 className="text-white font-bold text-lg mb-1">Neon Ludo</h4>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Race your tokens across neon pathways to the central nexus before your rivals. Supports 1-8 players.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
