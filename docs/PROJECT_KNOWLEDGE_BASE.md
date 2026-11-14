# GamiArc — Complete Project Knowledge Base & Architecture Reference

> **Confidentiality Notice**: This file is maintained strictly for developer reference inside the private GitHub repository. Next.js does not serve the `/docs` directory to the public; only files inside `/public` are exposed to web clients.

---

## 1. Quick Project Summary

| Attribute | Specification |
|---|---|
| **Platform Name** | GamiArc |
| **Domain** | `https://gamiarc.com` |
| **Framework** | Next.js 15.5.28 (App Router), React 18.3.1 |
| **Language** | Modern JavaScript (ES6+ / JSX) |
| **Styling** | Build-time CSS (`globals.css`, game-specific stylesheets) |
| **Hosting & Deployment** | Pushed from private GitHub (`fixes` branch) to Hostinger Business |
| **Audio Engine** | Zero-asset Web Audio API synthesis (royalty-free, offline, zero latency) |
| **Haptics** | Native `navigator.vibrate` for mobile devices |
| **Storage Strategy** | Client-side `localStorage` with namespaced keys (e.g., `gamiarc_tic_tac_toe_*`) |
| **Google Tag** | `GTM-TB9CFNH3` (asynchronously loaded in `app/layout.js`) |

---

## 2. Project Directory Structure

```
e:\Gamiarc\
├── app/
│   ├── layout.js              # Global root layout (HTML <head>, GTM, Navbar, MobileNav, Footer)
│   ├── page.js                # Homepage (Hero, Featured Games, Why GamiArc, WebPage schema)
│   ├── globals.css            # Global theme variables, design tokens, responsive footer styles
│   ├── sitemap.xml            # Static SEO sitemap of all public routes
│   ├── robots.txt             # Search crawler directives
│   ├── games/
│   │   ├── page.js            # Games catalogue with search, filtering, and instant play
│   │   ├── ludo/              # GamiArc Neon Ludo
│   │   │   ├── page.js        # Ludo page metadata & layout
│   │   │   ├── NeonLudoGame.jsx # Complete Ludo engine (Classic 4P & Octagon 8P, AI, Fullscreen)
│   │   │   └── ludo.css       # Neon Ludo design system & board styles
│   │   └── tic-tac-toe/       # GamiArc Neon Tic-Tac-Toe
│   │       ├── page.js        # Tic-Tac-Toe metadata & layout
│   │       ├── TicTacToeGame.jsx # Game engine (AI, Web Audio API, Haptics, Fullscreen)
│   │       └── tictactoe.css  # Tic-Tac-Toe styling, dimmed overlay, rematch button
│   ├── about/page.js          # About Us page
│   ├── contact/page.js        # Contact Us page (contact@gamiarc.com)
│   ├── admin/page.js          # Admin center
│   ├── community/page.js      # Community hub
│   ├── leaderboards/page.js   # Leaderboards
│   ├── privacy-policy/page.js # Privacy policy
│   └── terms-of-service/page.js # Terms of service
├── components/
│   ├── common/
│   │   └── UpcomingModal.jsx  # Feature coming soon modal
│   ├── games/
│   │   ├── GameCard.jsx       # Universal game card component
│   │   └── GameErrorBoundary.jsx # Error boundary isolating game crashes from layout
│   └── layout/
│       ├── Navbar.jsx         # Desktop header navigation
│       ├── MobileNav.jsx      # Fixed mobile bottom bar (height: 60px)
│       └── Footer.jsx         # Universal footer (brand, links, AI tools, social icons)
├── docs/                      # Private internal developer documentation
│   ├── PROJECT_KNOWLEDGE_BASE.md # (This file) Master project context & changelog
│   ├── PROJECT_SPECIFICATION.md  # Core architectural design principles
│   └── NEON_LUDO_PROGRESS.md     # Detailed Neon Ludo board mechanics
├── lib/
│   ├── games.js               # Central catalog data for all games
│   └── storage.js             # LocalStorage helper functions
├── public/                    # Static public assets (images, icons, webp art)
│   └── images/                # Logo, game covers, social sharing artwork
└── package.json               # Dependencies and build scripts
```

---

## 3. Key Completed Implementations & Architecture

### A. GamiArc Neon Tic-Tac-Toe (`app/games/tic-tac-toe/`)
- **Top Controls (`ttt-arena-controls`)**:
  - In normal view, controls sit at the top of the card above scores and the board.
  - In Fullscreen mode (`renderFullscreenOverlay`), it spans 100% width as a topbar modeled directly after Neon Ludo (`nludo-fs-topbar`), with glassmorphism blur (`rgba(15, 23, 42, 0.88)` and `backdrop-filter: blur(14px)`).
  - Includes turn status dot (`x-dot`/`o-dot`), active player indicator, AI difficulty tag, Sound toggle (`🔊`/`🔇`), Exit fullscreen button with red accent, and Mode switch button.
- **Synthesized Web Audio API Sound Effects**:
  - `moveX`: High-frequency crisp cyber chirp (540Hz → 820Hz).
  - `moveO`: Warm rounded bass pop (360Hz → 480Hz).
  - `win`: 4-note victory arpeggio (C5, E5, G5, C6).
  - `draw`: Balanced 3-note harmonic chord.
  - `rematch`: Rising restart sweep (440Hz → 880Hz).
  - **Zero audio assets downloaded**, 100% royalty-free, works completely offline.
- **Haptic Vibration**:
  - Move tap: `25ms`.
  - Victory celebration: `[50ms, 60ms, 100ms]`.
  - Draw: `[40ms, 50ms, 40ms]`.
  - Rematch: `30ms`.
- **Center-of-the-Board Premium Rematch Button**:
  - Removed top rematch buttons.
  - When a round concludes, a dimmed overlay (`.ttt-board-dim-overlay`) appears over the 3×3 grid with a glassmorphism card, showing the outcome and a high-glow **⚡ REMATCH** button.

### B. GamiArc Neon Ludo (`app/games/ludo/`)
- **Two Harmonized Board Modes**:
  - `Board4Player`: Classic 15×15 grid for 2–4 players.
  - `Board8PlayerOctagon`: 96-cell octagonal star circuit for 5–8 players.
- **Consistent Turn Order**:
  - Always begins with **Red** (Player 1).
  - Clockwise color order: `Red -> Blue -> Yellow -> Green -> Orange -> Purple -> Cyan -> Pink`.
- **Fullscreen Mode**: Dedicated full-bleed stage with fixed topbar (`.nludo-fs-topbar`) and tappable dice panel.

### C. Global SEO, Metadata & Google Tag
- **Site Title**: `Play Free Online Games – No Download Required | GamiArc`
- **Schemas**:
  - Global `WebSite` schema in `app/layout.js` with `name: 'GamiArc'` and `alternateName: ['Gamiarc', 'GamiArc Games']`.
  - Dedicated `WebPage` JSON-LD schema in `app/page.js`.
- **Google Tag (`GTM-TB9CFNH3`)**:
  - Injected immediately inside `<head>` in `app/layout.js`.
  - Loaded with `async` attribute for zero page lag and non-blocking performance.

---

## 4. Mobile Spacing Guide: How to Manually Adjust Footer Padding

### The Problem It Solves
On mobile screens, a fixed bottom navigation bar (`<MobileNav />`) sits at `bottom: 0` with a height of `60px`. On real mobile phones, devices also have a home indicator bar or gesture bar (`env(safe-area-inset-bottom)` ~20px–34px). Without extra padding at the bottom of the footer, the social media icons at the end of the page could be partially covered by this bar.

### Where and How to Adjust the Padding Manually

The bottom padding for mobile is defined in **3 stylesheet files** using CSS media queries (`@media (max-width: 768px)`):

#### 1. Main Global Styles: `app/globals.css` (around line 1016)
```css
@media (max-width: 768px) {
  .site-footer {
    /* Main bottom clearance: 7.5rem (~120px) + device safe area */
    padding-bottom: calc(7.5rem + env(safe-area-inset-bottom, 28px)) !important;
  }
  
  ...

  .footer-social {
    justify-content: center;
    /* Space directly below the social icons: 1.5rem (~24px) + device safe area */
    padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 16px));
  }
}
```

#### 2. Ludo Page Styles: `app/games/ludo/ludo.css` (around line 1860)
```css
@media (max-width: 768px) {
  .site-footer {
    padding-bottom: calc(7.5rem + env(safe-area-inset-bottom, 28px)) !important;
  }

  .footer-social {
    padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 16px));
  }
}
```

#### 3. Tic-Tac-Toe Page Styles: `app/games/tic-tac-toe/tictactoe.css` (around line 1160)
```css
@media (max-width: 768px) {
  .site-footer {
    padding-bottom: calc(7.5rem + env(safe-area-inset-bottom, 28px)) !important;
  }
  .footer-social {
    padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 16px));
  }
}
```

### To Increase or Decrease the Space:
- **To add even more space below the icons**:
  Increase `7.5rem` to `8.5rem` or `9rem` in `.site-footer`, or increase `1.5rem` to `2rem` in `.footer-social`.
- **To reduce space**:
  Lower `7.5rem` down to `6.5rem` or `6rem`.
- **Why `env(safe-area-inset-bottom, ...)` is included**:
  This ensures iPhones with the bottom swipe bar and Androids with gesture bars automatically get extra padding on real hardware, while desktop and standard browsers fall back to the pixel value specified.

---

## 5. Development & Deployment Commands

- **Local Development**:
  ```bash
  npm run dev
  ```
- **Production Verification Build**:
  ```bash
  npm run build
  ```
- **Deployment Process**:
  1. Commit changes to git branch `fixes`.
  2. Push to private GitHub repository (`git push origin fixes`).
  3. Deploy to Hostinger via Git Webhook or Hostinger Git auto-deployment.
