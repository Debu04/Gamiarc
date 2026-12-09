import Link from 'next/link';
import './tictactoe.css';
import TicTacToeGame from './TicTacToeGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const tictactoeCoverUrl = `${siteUrl}/images/gamiarc-tic-tac-toe-cover-by-ai-artz.webp`;

export const metadata = {
  title: {
    absolute: 'Play Tic-Tac-Toe Online Free | GamiArc Neon Tic-Tac-Toe',
  },
  description:
    'Play Tic-Tac-Toe online for free on GamiArc. Challenge AI opponents across three difficulty levels or enjoy two-player matches on the same device.',
  keywords:
    'Tic-Tac-Toe Online, Neon Tic-Tac-Toe, Tic-Tac-Toe vs AI, Two Player Tic-Tac-Toe, Free Tic-Tac-Toe Game, GamiArc Neon Tic-Tac-Toe, strategy game, gamiarc',
  alternates: {
    canonical: '/games/tic-tac-toe',
  },
  openGraph: {
    title: 'Play Tic-Tac-Toe Online Free | GamiArc Neon Tic-Tac-Toe',
    description:
      'Play Tic-Tac-Toe online for free on GamiArc. Challenge AI opponents across three difficulty levels or enjoy two-player matches on the same device.',
    url: `${siteUrl}/games/tic-tac-toe`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: tictactoeCoverUrl,
        width: 1200,
        height: 630,
        alt: 'GamiArc Neon Tic-Tac-Toe game cover by Subhra Prakash Mohanty (AI Artz) - Free Online Strategy Game',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Play Tic-Tac-Toe Online Free | GamiArc Neon Tic-Tac-Toe',
    description:
      'Play Tic-Tac-Toe online for free on GamiArc. Challenge AI opponents across three difficulty levels or enjoy two-player matches on the same device.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [tictactoeCoverUrl],
  },
};

const tictactoeSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/tic-tac-toe#game`,
      name: 'GamiArc Neon Tic-Tac-Toe',
      alternateName: ['Neon Tic-Tac-Toe', 'Tic-Tac-Toe Online', 'GamiArc Tic-Tac-Toe'],
      url: `${siteUrl}/games/tic-tac-toe`,
      image: tictactoeCoverUrl,
      description:
        'Play classic Tic-Tac-Toe with a modern neon-inspired experience. Challenge AI opponents across three difficulty levels or compete with a friend on the same device.',
      genre: ['Puzzle', 'Strategy', 'Classic'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 2,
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
      '@id': `${siteUrl}/games/tic-tac-toe#breadcrumb`,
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
          name: 'GamiArc Neon Tic-Tac-Toe',
          item: `${siteUrl}/games/tic-tac-toe`,
        },
      ],
    },
  ],
};

export default function TicTacToePage() {
  return (
    <div className="pb-20-mobile">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tictactoeSchema) }}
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
            <span>GamiArc Neon Tic-Tac-Toe</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge">
                <span className="hero-badge-dot"></span>
                Strategy · Puzzle · 1–2 Players
              </div>
              <h1 className="hero-title">
                <span className="grad-text">GAMIARC</span>
                <br />
                NEON TIC-TAC-TOE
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
                Think Ahead. Outsmart Every Move.
              </p>
              <p className="hero-subtitle">
                Play classic Tic-Tac-Toe with a modern neon-inspired experience. Challenge AI opponents across three difficulty levels or compete with a friend on the same device.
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

            {/* Neon Tic-Tac-Toe Preview Board */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="ttt-preview-board">
                <div className="preview-cell x-mark">✕</div>
                <div className="preview-cell o-mark">○</div>
                <div className="preview-cell x-mark">✕</div>
                <div className="preview-cell o-mark">○</div>
                <div className="preview-cell x-mark">✕</div>
                <div className="preview-cell"></div>
                <div className="preview-cell o-mark">○</div>
                <div className="preview-cell"></div>
                <div className="preview-cell x-mark">✕</div>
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
                <div className="stat-pill-value">2,500+</div>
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
                <div className="stat-pill-value">Strategy · Puzzle</div>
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
                <div className="stat-pill-value">1–3 min</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(236,72,153,0.12)' }}>
                <svg fill="none" stroke="#ec4899" viewBox="0 0 24 24" aria-hidden="true">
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
                <div className="stat-pill-value">1 – 2 Players</div>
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
              <p className="section-label" style={{ color: '#06b6d4' }}>
                Playable Match
              </p>
              <h2 className="section-title">
                Start a <span className="grad-text">Live Game</span>
              </h2>
              <p className="section-desc">
                Place your marks, outsmart your opponent, and line up three to claim victory. Play against the AI or challenge a friend locally.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="tic-tac-toe">
          <GameErrorBoundary>
            <TicTacToeGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT & STANDOUT FEATURES ===== */}
      <section id="about" style={{ padding: '60px 0 40px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#a855f7' }}>
              About the Game
            </p>
            <h2 className="section-title">
              A Classic Strategy Game, With a <span className="grad-text">Neon Twist</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              Meet GamiArc Neon Tic-Tac-Toe, a modern browser-based version of the classic X and O game. Enjoy quick solo challenges against AI or compete with a friend in local two-player mode. Choose your difficulty, plan your moves and aim for the winning line.
            </p>
          </div>

          {/* 4 Standout Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Three AI Difficulty Levels</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Challenge Easy, Medium or Hard opponents. Choose the level that matches your strategy skills.
                </p>
              </div>
            </div>

            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#06b6d4]/15 border border-[#06b6d4]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#06b6d4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Two-Player Mode</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Play with a friend on the same device. No separate accounts or online matchmaking required.
                </p>
              </div>
            </div>

            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Match Score Tracking</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Keep track of player wins and draws as you compete across multiple rounds.
                </p>
              </div>
            </div>

            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#eab308]/15 border border-[#eab308]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#eab308]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Quick Browser Gameplay</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Enjoy familiar 3×3 gameplay, straightforward controls and quick matches without installing a separate game.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW TO PLAY ===== */}
      <section style={{ padding: '30px 0' }}>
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
                  <span className="text-lg" aria-hidden="true">🎮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Choose Match Mode</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Choose AI or local two-player mode: play solo against the computer or pass-and-play with a friend on this device.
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
                  <span className="text-lg" aria-hidden="true">🤖</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Select AI Difficulty</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Select your AI difficulty when playing solo: test your skills against Easy, Medium, or Hard computer logic.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#06b6d4] bg-[#06b6d4]/10 px-2.5 py-1 rounded-md border border-[#06b6d4]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">✕○</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Place Your Marks</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Take turns placing X and O on the 3×3 board: tap or click any empty cell to claim it during your active turn.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-md border border-[#eab308]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">⚡</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Complete a Line to Win</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Complete a horizontal, vertical or diagonal line to win: align three matching marks in a row before your opponent blocks you.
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
                <h3 className="text-white font-bold text-base mb-2">Track Scores &amp; Rematch</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Start another round and track the score: the real-time scoreboard tracks Player X wins, Player O wins, and draws across all consecutive rounds.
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
              <p className="section-label" style={{ color: '#06b6d4' }}>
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
                  Strategy · Puzzle · Classic Game
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Players
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  1 or 2 Players (Solo vs AI / Pass &amp; Play)
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Grid Size
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Classic 3×3 Strategy Grid
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  AI Difficulty
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Easy, Medium, Hard
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">
                  Scoreboard
                </span>
                <span className="text-white font-medium text-sm sm:text-right break-words">
                  Live Wins &amp; Ties Tracking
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
                Tic-Tac-Toe Online
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Neon Tic-Tac-Toe
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Tic-Tac-Toe vs AI
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Two Player Tic-Tac-Toe
              </span>
              <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                Free Tic-Tac-Toe Game
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION (CENTER ALIGNED) ===== */}
      <section style={{ padding: '30px 0 80px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#06b6d4' }}>
              Join the Action
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              Every Move Matters. <span className="grad-text">Can You Win?</span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              Challenge the AI, compete with a friend and enjoy classic Tic-Tac-Toe with a fresh neon-inspired experience. Play free on GamiArc.
            </p>
            <div className="flex flex-wrap gap-3 items-center justify-center">
              <a href="#arena" className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.88rem' }}>
                Play Now — Free
              </a>
              <Link href="/games" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
                Browse All Games
              </Link>
              <Link href="/games/ludo" className="btn-outline" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
                Neon Ludo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
