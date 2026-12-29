'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import UpcomingModal from '../common/UpcomingModal';

export default function MobileNav() {
  const pathname = usePathname();
  const [upcomingModal, setUpcomingModal] = useState({ isOpen: false, name: '' });

  const isHomeActive = pathname === '/';
  const isGamesActive = pathname.startsWith('/games');

  const openUpcoming = (name) => {
    setUpcomingModal({ isOpen: true, name });
  };

  return (
    <>
      <nav
        className="md:hidden fixed bottom-0 left-0 w-full z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-t border-white/[0.08] shadow-[0_-4px_24px_rgba(0,0,0,0.8)]"
        style={{ height: '60px' }}
      >
        <div className="flex items-center justify-around h-full max-w-md mx-auto px-4">

          {/* 1. Home */}
          <Link
            href="/"
            className={`relative flex items-center justify-center w-12 h-12 rounded-xl transition-all active:scale-90 ${
              isHomeActive
                ? 'text-[#38bdf8] mobile-nav-glow'
                : 'text-[#94a3b8] hover:text-white'
            }`}
            aria-label="Home"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            {isHomeActive && (
              <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
            )}
          </Link>

          {/* 2. Games — Game Controller / Console Icon */}
          <Link
            href="/games"
            className={`relative flex items-center justify-center w-12 h-12 rounded-xl transition-all active:scale-90 ${
              isGamesActive
                ? 'text-[#38bdf8] mobile-nav-glow'
                : 'text-[#94a3b8] hover:text-white'
            }`}
            aria-label="Games"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              {/* Gamepad body */}
              <rect x="2" y="6" width="20" height="12" rx="6" />
              {/* D-Pad */}
              <line x1="6" y1="12" x2="10" y2="12" strokeWidth="2.2" />
              <line x1="8" y1="10" x2="8" y2="14" strokeWidth="2.2" />
              {/* Action Buttons */}
              <circle cx="15.5" cy="10.5" r="0.75" fill="currentColor" strokeWidth="1.5" />
              <circle cx="17.5" cy="13.5" r="0.75" fill="currentColor" strokeWidth="1.5" />
            </svg>
            {isGamesActive && (
              <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]" />
            )}
          </Link>

          {/* 3. Leaderboard — Trophy (Opens Coming Soon Popup) */}
          <button
            type="button"
            onClick={() => {
                if (process.env.NEXT_PUBLIC_LEADERBOARDS !== '1') return openUpcoming('Leaderboards');
                const game = window.location.pathname.split('/')[2] || '';
                window.location.assign('/leaderboards?game=' + encodeURIComponent(game));
              }}
            className="relative flex items-center justify-center w-12 h-12 rounded-xl transition-all active:scale-90 text-[#94a3b8] hover:text-white"
            aria-label={process.env.NEXT_PUBLIC_LEADERBOARDS === '1' ? 'Leaderboards' : 'Leaderboards (Coming Soon)'}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </button>

          {/* 4. Community — Users / People (Opens Coming Soon Popup) */}
          <button
            type="button"
            onClick={() => openUpcoming('Community Hub')}
            className="relative flex items-center justify-center w-12 h-12 rounded-xl transition-all active:scale-90 text-[#94a3b8] hover:text-white"
            aria-label="Community Hub (Coming Soon)"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </button>

        </div>
      </nav>

      <UpcomingModal
        isOpen={upcomingModal.isOpen}
        featureName={upcomingModal.name}
        onClose={() => setUpcomingModal({ isOpen: false, name: '' })}
      />
    </>
  );
}
