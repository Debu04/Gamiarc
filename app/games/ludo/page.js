import Link from 'next/link';
import './ludo.css';
import NeonLudoGame from './NeonLudoGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const ludoCoverUrl = `${siteUrl}/images/gamiarc-ludo-game-cover-by-ai-artz.webp`;

export const metadata = {
  title: {
    absolute: 'Play Ludo Online Free | GamiArc Neon Ludo',
  },
  description:
    'Play Ludo online for free on GamiArc. Choose Classic or Quick Play, challenge AI opponents and explore different player configurations.',
  keywords:
    'Ludo Online, Neon Ludo, Play Ludo Online, Ludo Game Online, Ludo with AI, Multiplayer Ludo on One Device, 8 Player Ludo, GamiArc Neon Ludo, free ludo, board game, gamiarc',
  alternates: {
    canonical: '/games/ludo',
  },
  openGraph: {
    title: 'Play Ludo Online Free | GamiArc Neon Ludo',
    description:
      'Play Ludo online for free on GamiArc. Choose Classic or Quick Play, challenge AI opponents and explore different player configurations.',
    url: `${siteUrl}/games/ludo`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: ludoCoverUrl,
        width: 1200,
        height: 630,
        alt: 'GamiArc Neon Ludo game cover by Subhra Prakash Mohanty (AI Artz) - Free Online Board Game',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Play Ludo Online Free | GamiArc Neon Ludo',
    description:
      'Play Ludo online for free on GamiArc. Choose Classic or Quick Play, challenge AI opponents and explore different player configurations.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [ludoCoverUrl],
  },
};

const ludoSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/ludo#game`,
      name: 'GamiArc Neon Ludo',
      alternateName: ['Neon Ludo', 'Ludo Online', 'GamiArc Ludo'],
      url: `${siteUrl}/games/ludo`,
      image: ludoCoverUrl,
      description:
        'Experience Ludo with flexible player configurations, Classic and Quick Play modes, and configurable AI opponents. Play solo or enjoy a shared-device match with friends and family.',
      genre: ['Board Game', 'Strategy', 'Casual'],
      gameItem: ['Board', 'Dice', 'Tokens'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 8,
      },
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any Web Browser',
      browserRequirements: 'Requires HTML5 support',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games/ludo#breadcrumb`,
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
          name: 'GamiArc Neon Ludo',
          item: `${siteUrl}/games/ludo`,
        },
      ],
    },
  ],
};

export default function LudoPage() {
  return (
    <div className="pb-20-mobile">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ludoSchema) }}
      />

      {/* ===== HERO ===== */}
      <section className="hero" id="hero">
        <div className="orb hero-orb-1"></div>
        <div className="orb hero-orb-2"></div>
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
            <span>GamiArc Neon Ludo</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge">
                <span className="hero-badge-dot"></span>
                Board Game · Strategy · 1–8 Players
              </div>
              <h1 className="hero-title">
                <span className="grad-text">GAMIARC</span>
                <br />
                NEON LUDO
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
                More Players. More Possibilities. One Great Game.
              </p>
              <p className="hero-subtitle">
                Experience Ludo with flexible player configurations, Classic and Quick Play modes, and configurable AI opponents. Play solo or enjoy a shared-device match with friends and family.
              </p>
              <div className="hero-cta">
                <a href="#arena" className="btn-primary" id="play-now-btn">
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Play Now — Free
                </a>
                <a href="#about" className="btn-outline" id="about-btn">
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

            {/* Neon Ludo Board Preview */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="ludo-board" role="img" aria-label="Neon Ludo Board Preview">
                <div className="ludo-grid">
                  <div className="ludo-zone zone-red">
                    <div className="zone-tokens">
                      <div className="token token-red"></div>
                      <div className="token token-red"></div>
                      <div className="token token-red"></div>
                      <div className="token token-red"></div>
                    </div>
                  </div>
                  <div className="ludo-zone zone-path"></div>
                  <div className="ludo-zone zone-blue">
                    <div className="zone-tokens">
                      <div className="token token-blue"></div>
                      <div className="token token-blue"></div>
                      <div className="token token-blue"></div>
                      <div className="token token-blue"></div>
                    </div>
                  </div>
                  <div className="ludo-zone zone-green">
                    <div className="zone-tokens">
                      <div className="token token-green"></div>
                      <div className="token token-green"></div>
                      <div className="token token-green"></div>
                      <div className="token token-green"></div>
                    </div>
                  </div>
                  <div className="ludo-zone zone-path"></div>
                  <div className="ludo-zone zone-yellow">
                    <div className="zone-tokens">
                      <div className="token token-yellow"></div>
                      <div className="token token-yellow"></div>
                      <div className="token token-yellow"></div>
                      <div className="token token-yellow"></div>
                    </div>
                  </div>
                </div>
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
                <div className="stat-pill-value">4.8 / 5.0</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(34,197,94,0.12)' }}>
                <svg fill="none" stroke="#22c55e" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Active Players</div>
                <div className="stat-pill-value">1,400+</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(59,130,246,0.12)' }}>
                <svg fill="none" stroke="#3b82f6" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Category</div>
                <div className="stat-pill-value">Board Game</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(168,85,247,0.12)' }}>
                <svg fill="none" stroke="#a855f7" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Match Duration</div>
                <div className="stat-pill-value">10–30 min</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(6,182,212,0.12)' }}>
                <svg fill="none" stroke="#06b6d4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Players</div>
                <div className="stat-pill-value">1 – 8 Players</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== GAME ARENA ===== */}
      <section className="game-arena-section" id="arena">
        <div className="container">
          <div className="arena-header">
            <div>
              <p className="section-label" style={{ color: '#22c55e' }}>
                Playable Match
              </p>
              <h2 className="section-title">
                Start a <span className="grad-text">Live Game</span>
              </h2>
              <p className="section-desc">
                Configure your players, roll the dice, and race your tokens home. Play solo against AI bots or pass-and-play with friends on this device.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="ludo">
          <GameErrorBoundary>
            <NeonLudoGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT & STANDOUT FEATURES ===== */}
      <section id="about" style={{ padding: '60px 0 40px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#3b82f6' }}>
              About the Game
            </p>
            <h2 className="section-title">
              Ludo, Reimagined With a <span className="grad-text">Neon Twist</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              Enjoy the excitement of a classic board game with GamiArc Neon Ludo. Choose your board, configure your opponents and bring strategy and luck together in a modern browser-based Ludo experience. Whether you prefer a traditional match or a larger game, choose your setup and roll the dice.
            </p>
          </div>

          {/* 5 Standout Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="game-card p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-[#3b82f6]/15 border border-[#3b82f6]/30 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <h3 className="font-bold text-white text-base mb-1">More Ways to Play</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Choose the Classic Board for 2–4 players or the expanded Star Board for 5–8 players, provided all configurations work correctly.
              </p>
            </div>

            <div className="game-card p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-[#eab308]/15 border border-[#eab308]/30 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-[#eab308]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-bold text-white text-base mb-1">Classic and Quick Play</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Enjoy traditional four-token gameplay or choose a two-token Quick Play variation for a different pace.
              </p>
            </div>

            <div className="game-card p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-bold text-white text-base mb-1">Four AI Difficulty Levels</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Challenge computer opponents using Easy, Normal, Hard or Expert settings.
              </p>
            </div>

            <div className="game-card p-5 rounded-2xl">
              <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="font-bold text-white text-base mb-1">Play With Friends</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Enjoy local pass-and-play matches on one device without requiring separate accounts or online matchmaking.
              </p>
            </div>

            <div className="game-card p-5 rounded-2xl md:col-span-2 lg:col-span-2">
              <div className="w-10 h-10 rounded-xl bg-[#ec4899]/15 border border-[#ec4899]/30 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-[#ec4899]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="font-bold text-white text-base mb-1">Customize Your Match</h3>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Configure available human and AI participants, customize human player names and select your preferred game setup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GAME MODES & BOARDS ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '28px' }}>
            <p className="section-label" style={{ color: '#eab308' }}>
              Gameplay Options
            </p>
            <h2 className="section-title">
              Choose Your <span className="grad-text">Game Mode</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[#3b82f6] text-xs font-semibold uppercase bg-[#3b82f6]/10 px-2.5 py-1 rounded-md inline-flex items-center mb-3 border border-[#3b82f6]/20 max-w-full break-words">
                  Full Experience
                </span>
                <h3 className="text-white font-bold text-lg mb-2">Classic Ludo</h3>
                <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
                  Enjoy the familiar four-token Ludo experience. Plan your moves, navigate the board and race to bring your tokens home.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-xs text-[#64748b] break-words">
                4 Tokens per Player · Strategic Depth
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[#eab308] text-xs font-semibold uppercase bg-[#eab308]/10 px-2.5 py-1 rounded-md inline-flex items-center mb-3 border border-[#eab308]/20 max-w-full break-words">
                  Fast Pace
                </span>
                <h3 className="text-white font-bold text-lg mb-2">Quick Play</h3>
                <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
                  Choose the two-token variation for a different pace of gameplay.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-xs text-[#64748b] break-words">
                2 Tokens per Player · Rapid Matches
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between border-purple-500/25">
              <div>
                <span className="text-[#c084fc] text-xs font-semibold uppercase bg-[#a855f7]/10 px-2.5 py-1 rounded-md inline-flex items-center mb-3 border border-[#a855f7]/25 max-w-full break-words">
                  Star Board Highlight
                </span>
                <h3 className="text-white font-bold text-lg mb-2">Expanded Star Board</h3>
                <p className="text-[#94a3b8] text-xs sm:text-sm leading-relaxed">
                  Host large-group matches for 5–8 players on an octagonal neon circuit with 8 distinct colors, safe star cells, and balanced routes designed for desktop and mobile screens.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-xs text-[#64748b] break-words">
                5 to 8 Players · Octagon Star Track
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW TO PLAY ===== */}
      <section style={{ padding: '40px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '28px' }}>
            <p className="section-label" style={{ color: '#22c55e' }}>
              Step-by-Step Rules
            </p>
            <h2 className="section-title">
              How to <span className="grad-text">Play</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Step 1 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#3b82f6] bg-[#3b82f6]/10 px-2.5 py-1 rounded-md border border-[#3b82f6]/25">
                    Step 01
                  </span>
                  <span className="text-lg" aria-hidden="true">⚙️</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Select Your Setup</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Select your preferred board and game mode: choose the Classic Board for 2–4 players or the expanded Star Board for 5–8 players, in Classic (4 tokens) or Quick Play (2 tokens).
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#a855f7] bg-[#a855f7]/10 px-2.5 py-1 rounded-md border border-[#a855f7]/25">
                    Step 02
                  </span>
                  <span className="text-lg" aria-hidden="true">👥</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Configure Players &amp; AI</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Configure players and AI opponents: tap any card slot to toggle between human Pass &amp; Play or computer bot control, and set custom player names.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-md border border-[#eab308]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">🤖</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Set AI Difficulty</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Choose AI difficulty where available: test your tactics against computer opponents with Easy, Normal, Hard, or Expert intelligence settings.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#06b6d4] bg-[#06b6d4]/10 px-2.5 py-1 rounded-md border border-[#06b6d4]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">🎲</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Roll &amp; Move Strategically</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Roll the dice and move your tokens strategically: roll a 6 to release a token from base onto the active track (and roll again!). Move tokens around the circuit.
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between md:col-span-2 lg:col-span-2">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#22c55e] bg-[#22c55e]/10 px-2.5 py-1 rounded-md border border-[#22c55e]/25">
                    Step 05
                  </span>
                  <span className="text-lg" aria-hidden="true">🏆</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Capture, Protect &amp; Race Home</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Capture opponents, protect your tokens and race towards home: land on an opponent&apos;s token to send it back to base, stay safe on star cells, and guide all tokens home to win!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GAME INFORMATION ===== */}
      <section style={{ padding: '30px 0' }}>
        <div className="container">
          <div className="game-card p-6 sm:p-8 rounded-3xl max-w-4xl mx-auto">
            <div className="mb-6">
              <p className="section-label" style={{ color: '#38bdf8' }}>
                Match Details
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Game Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Category
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Board Game · Turn-Based Strategy
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Players
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  1 to 8 Players (AI &amp; Pass-and-Play)
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Board Styles
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Classic Board (2–4) · Star Board (5–8)
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Game Modes
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Classic (4 Tokens) · Quick Play (2 Tokens)
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  AI Opponents
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Easy, Normal, Hard, Expert
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Access
                </span>
                <span className="text-emerald-400 font-medium text-sm sm:text-right break-words">
                  100% Free · No Download Needed
                </span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/5">
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Ludo Online
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Neon Ludo
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Play Ludo Online
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Multiplayer on One Device
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                8 Player Ludo
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION (CENTER ALIGNED) ===== */}
      <section style={{ padding: '30px 0 80px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#38bdf8' }}>
              Join the Action
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              Roll the Dice. <span className="grad-text">Bring Everyone Together.</span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              Choose your players, plan your moves and enjoy a fresh take on classic Ludo. Start your next match with GamiArc Neon Ludo.
            </p>
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <a href="#arena" className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.88rem' }}>
                Play Now — Free
              </a>
              <Link href="/games" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
                Browse All Games
              </Link>
              <Link href="/games/tic-tac-toe" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
                Neon Tic-Tac-Toe
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
