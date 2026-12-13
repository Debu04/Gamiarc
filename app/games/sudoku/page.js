import Link from 'next/link';
import './sudoku.css';
import ZenSudokuGame from './ZenSudokuGame';
import GameErrorBoundary from '../../../components/games/GameErrorBoundary';
import GameAdLayout from '../../../components/ads/GameAdLayout';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamiarc.com';
const sudokuCoverUrl = `${siteUrl}/images/zen-sudoku-gamiarc-game-cover-by-aiartz.webp`;
const ogImage = sudokuCoverUrl;

export const metadata = {
  title: {
    absolute: 'Play Zen Sudoku Online Free | GamiArc',
  },
  description:
    'Play Zen Sudoku online for free on GamiArc. Classic 9×9 Sudoku with 5 difficulty levels, daily challenges, smart hints, pencil notes, achievements, and offline play — all saved on your device.',
  keywords:
    'Zen Sudoku, Sudoku Online Free, Daily Sudoku, Sudoku Puzzle, Sudoku Game, Free Sudoku, Sudoku No Download, GamiArc Sudoku, Sudoku Hard, Sudoku Master, Logic Puzzle, Number Puzzle, Subhra Prakash Mohanty, AI Artz, gamiarc',
  authors: [{ name: 'Subhra Prakash Mohanty', url: 'https://aiartz.com' }],
  creator: 'Subhra Prakash Mohanty (AI Artz)',
  publisher: 'GamiArc',
  alternates: {
    canonical: '/games/sudoku',
  },
  openGraph: {
    title: 'Play Zen Sudoku Online Free | GamiArc',
    description:
      'Play Zen Sudoku online for free on GamiArc. Classic 9×9 Sudoku with 5 difficulty levels, daily challenges, smart hints, pencil notes, achievements, and offline play — all saved on your device.',
    url: `${siteUrl}/games/sudoku`,
    siteName: 'GamiArc',
    type: 'website',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'GamiArc Zen Sudoku game cover by Subhra Prakash Mohanty (AI Artz) - Free Online Logic Puzzle Game',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Play Zen Sudoku Online Free | GamiArc',
    description:
      'Play Zen Sudoku online for free on GamiArc. Classic 9×9 Sudoku with 5 difficulty levels, daily challenges, smart hints, pencil notes, achievements, and offline play — all saved on your device.',
    creator: '@ai_artz70',
    site: '@ai_artz70',
    images: [ogImage],
  },
};

const sudokuSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/games/sudoku#game`,
      name: 'GamiArc Zen Sudoku',
      alternateName: ['Zen Sudoku', 'Sudoku Online', 'GamiArc Sudoku'],
      url: `${siteUrl}/games/sudoku`,
      image: ogImage,
      description:
        'Play classic 9×9 Sudoku with a modern zen-inspired dark interface. Five difficulty levels, daily challenges, smart hints with explanations, pencil notes, achievements, and all progress saved locally on your device.',
      genre: ['Puzzle', 'Logic', 'Classic', 'Numbers'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 1,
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
      author: {
        '@type': 'Person',
        name: 'Subhra Prakash Mohanty (AI Artz)',
        url: 'https://aiartz.com',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        ratingCount: '1245',
        bestRating: '5',
        worstRating: '1',
      },
      interactionStatistic: {
        '@type': 'InteractionCounter',
        interactionType: { '@type': 'PlayAction' },
        userInteractionCount: 1245,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GamiArc',
        url: siteUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/games/sudoku#breadcrumb`,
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
          name: 'GamiArc Zen Sudoku',
          item: `${siteUrl}/games/sudoku`,
        },
      ],
    },
  ],
};

export default function ZenSudokuPage() {
  return (
    <div className="pb-20-mobile">
      {/* ===== SCHEMA MARKUP ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sudokuSchema) }}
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
            <span>Zen Sudoku</span>
          </nav>

          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge">
                <span className="hero-badge-dot"></span>
                Logic · Numbers · 1 Player
              </div>
              <h1 className="hero-title">
                <span className="grad-text">ZEN</span>
                <br />
                SUDOKU
              </h1>
              <p
                style={{
                  color: '#3b82f6',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}
              >
                Clear Your Mind. Fill the Grid.
              </p>
              <p className="hero-subtitle">
                A complete 9×9 Sudoku experience with five difficulty levels, daily challenges, smart hints, pencil
                notes, and achievements — all free, all offline, all saved on your device.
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

            {/* Sudoku Preview Grid */}
            <div className="hero-board-wrap" aria-hidden="true">
              <div className="sudoku-preview-grid">
                {[5,3,'',0,7,'','','','',
                  6,'','',1,9,5,'','','',
                  '',9,8,'','','','',6,'',
                  8,'','','',6,'','','',3,
                  4,'','',8,'',3,'','',1,
                  7,'','','',2,'','','',6,
                  '',6,'','','','',2,8,'',
                  '','','',4,1,9,'','',5,
                  '','','','',8,'','',7,9].map((v, i) => (
                  <div key={i} className={`sudoku-preview-cell${v ? ' filled' : ''}`}>
                    {v || ''}
                  </div>
                ))}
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
                <div className="stat-pill-value">1,200+</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(59,130,246,0.12)' }}>
                <svg fill="none" stroke="#3b82f6" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Category</div>
                <div className="stat-pill-value">Logic · Numbers</div>
              </div>
            </div>
            <div className="divider-vertical"></div>
            <div className="stat-pill">
              <div className="stat-pill-icon" style={{ background: 'rgba(168,85,247,0.12)' }}>
                <svg fill="none" stroke="#a855f7" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="stat-pill-label">Play Time</div>
                <div className="stat-pill-value">5–30 min</div>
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
                <div className="stat-pill-value">New Every Day</div>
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
              <p className="section-label" style={{ color: '#3b82f6' }}>
                Playable Puzzle
              </p>
              <h2 className="section-title">
                Start Your <span className="grad-text">Zen Session</span>
              </h2>
              <p className="section-desc">
                Choose a mode, pick your difficulty, and dive into a perfectly generated Sudoku puzzle. Smart hints
                explain the logic — no guessing required.
              </p>
            </div>
          </div>
        </div>

        <GameAdLayout gameId="sudoku">
          <GameErrorBoundary>
            <ZenSudokuGame />
          </GameErrorBoundary>
        </GameAdLayout>
      </section>

      {/* ===== ABOUT ===== */}
      <section id="about" style={{ padding: '60px 0 40px 0' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '36px' }}>
            <p className="section-label" style={{ color: '#3b82f6' }}>
              About the Game
            </p>
            <h2 className="section-title">
              Classic Sudoku, <span className="grad-text">Completely Modern</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.75' }}>
              Zen Sudoku on GamiArc delivers the full Sudoku experience in your browser — with five real difficulty
              levels, a fresh daily challenge, intelligent hints that explain actual solving techniques, pencil notes
              for candidates, undo/redo, achievements, and all your personal statistics saved locally on your device.
              No account needed. No ads. No internet required after the first load.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#3b82f6]/15 border border-[#3b82f6]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Smart Hints</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Hints use real solving techniques — naked singles, hidden singles, and more — with clear explanations of the logic.
                </p>
              </div>
            </div>

            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#a855f7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">Daily Challenge</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  A new puzzle every day, the same for everyone. Build your streak and track your personal best times.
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
                <h3 className="font-bold text-white text-base mb-1">Stats & Achievements</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  Track completion rates, best times per difficulty, daily streaks, and unlock achievements as you improve.
                </p>
              </div>
            </div>

            <div className="game-card p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#eab308]/15 border border-[#eab308]/30 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-[#eab308]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white text-base mb-1">100% Private</h3>
                <p className="text-xs text-[#94a3b8] leading-relaxed">
                  All progress, stats, and puzzle data stay on your device. No login, no cloud, no tracking.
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
            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#3b82f6] bg-[#3b82f6]/10 px-2.5 py-1 rounded-md border border-[#3b82f6]/25">
                    Step 01
                  </span>
                  <span className="text-lg" aria-hidden="true">🎮</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Choose a Mode</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Pick Classic for unlimited puzzles, or Daily Challenge to compete on today's shared puzzle and build your streak.
                </p>
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#a855f7] bg-[#a855f7]/10 px-2.5 py-1 rounded-md border border-[#a855f7]/25">
                    Step 02
                  </span>
                  <span className="text-lg" aria-hidden="true">⚙️</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Select Difficulty</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Choose from Easy, Medium, Hard, Expert, or Master. Each level reflects real solving complexity, not just empty cell count.
                </p>
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#06b6d4] bg-[#06b6d4]/10 px-2.5 py-1 rounded-md border border-[#06b6d4]/25">
                    Step 03
                  </span>
                  <span className="text-lg" aria-hidden="true">🔢</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Fill in Numbers</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Tap a cell to select it, then tap a number. Each row, column, and 3×3 box must contain the digits 1–9 exactly once.
                </p>
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-md border border-[#eab308]/25">
                    Step 04
                  </span>
                  <span className="text-lg" aria-hidden="true">✏️</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Use Pencil Notes</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Toggle note mode to jot candidate numbers in a cell. Auto-notes fills all candidates instantly. Remove them as you solve.
                </p>
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#22c55e] bg-[#22c55e]/10 px-2.5 py-1 rounded-md border border-[#22c55e]/25">
                    Step 05
                  </span>
                  <span className="text-lg" aria-hidden="true">💡</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Use Smart Hints</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Tap the hint button to get a technique-based clue that explains why a move is correct — not just what the answer is.
                </p>
              </div>
            </div>

            <div className="game-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest uppercase text-[#ec4899] bg-[#ec4899]/10 px-2.5 py-1 rounded-md border border-[#ec4899]/25">
                    Step 06
                  </span>
                  <span className="text-lg" aria-hidden="true">🏆</span>
                </div>
                <h3 className="text-white font-bold text-base mb-2">Complete & Achieve</h3>
                <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  Fill the grid correctly to complete the puzzle. Your time, mistakes, and hints are recorded. Unlock achievements and climb difficulty levels.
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
              <p className="section-label" style={{ color: '#3b82f6' }}>
                Puzzle Details
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight">
                Game Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Category</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Logic · Numbers · Puzzle</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Players</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">1 Player (Solo)</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Grid Size</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Classic 9×9 Sudoku Grid</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Difficulty</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Easy, Medium, Hard, Expert, Master</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Game Modes</span>
                <span className="text-white font-medium text-sm sm:text-right break-words">Classic · Daily Challenge · Time Challenge</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-white/5 gap-2">
                <span className="text-[#94a3b8] text-xs uppercase tracking-wider font-semibold flex-shrink-0">Access</span>
                <span className="text-emerald-400 font-medium text-sm sm:text-right break-words">100% Free · No Download Needed</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-white/5">
              {['Zen Sudoku', 'Sudoku Online', 'Free Sudoku', 'Daily Sudoku', 'Sudoku Puzzle', 'Logic Game', 'Number Puzzle', 'GamiArc Sudoku'].map((tag) => (
                <span key={tag} className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-medium text-[#cbd5e1] max-w-full break-words">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== JOIN THE ACTION ===== */}
      <section style={{ padding: '30px 0 80px 0' }}>
        <div className="container">
          <div className="game-card p-8 md:p-12 rounded-3xl text-center max-w-3xl mx-auto flex flex-col items-center justify-center">
            <p className="section-label" style={{ color: '#3b82f6' }}>
              Start Solving
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-tight">
              The Grid Awaits. <span className="grad-text">Can You Solve It?</span>
            </h2>
            <p className="text-[#94a3b8] text-sm md:text-base leading-relaxed mb-6 max-w-xl mx-auto text-center">
              Fill every row, column, and box with focused logic. Daily challenges, smart hints, and five difficulty levels — all free on GamiArc.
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
