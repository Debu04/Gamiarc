'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import PlayerAccount from '../accounts/PlayerAccount';
import UpcomingModal from '../common/UpcomingModal';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [upcomingModal, setUpcomingModal] = useState({ isOpen: false, name: '' });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/games?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const openUpcoming = (e, name) => {
    e.preventDefault();
    setUpcomingModal({ isOpen: true, name });
  };

  const isLinkActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/[0.06]">
        <div className="w-full px-6 h-16 flex items-center justify-between md:grid md:grid-cols-3">
          {/* LEFT: Logo */}
          <Link href="/" className="flex items-center gap-[0.2rem] group">
            <Image
              src="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp"
              alt="Gamiarc official logo by Subhra Prakash Mohanty (AI Artz) - Free Browser Games Platform"
              width={32}
              height={32}
              priority
              className="w-8 h-8 rounded-lg object-contain transition-transform group-hover:scale-105"
            />
            <span className="font-black text-white text-[1.1rem] tracking-tight">
              GAMIARC
            </span>
          </Link>

          {/* CENTER: Nav Links */}
          <nav className="hidden md:flex items-center justify-center gap-8">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors ${
                isLinkActive('/') ? 'text-white' : 'text-[#666] hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              href="/games"
              className={`text-sm font-medium transition-colors ${
                isLinkActive('/games') ? 'text-white' : 'text-[#666] hover:text-white'
              }`}
            >
              Games
            </Link>
            <button
              type="button"
              onClick={(e) => {
                if (process.env.NEXT_PUBLIC_LEADERBOARDS !== '1') return openUpcoming(e, 'Leaderboards');
                const game = window.location.pathname.split('/')[2] || '';
                window.location.assign('/leaderboards?game=' + encodeURIComponent(game));
              }}
              className="text-sm font-medium transition-colors text-[#666] hover:text-white"
            >
              Leaderboards
            </button>
            <button
              type="button"
              onClick={(e) => openUpcoming(e, 'Community Hub')}
              className="text-sm font-medium transition-colors text-[#666] hover:text-white"
            >
              Community
            </button>
          </nav>

          {/* RIGHT: Search, Sign In (Desktop), Profile (Mobile) */}
          <div className="flex items-center justify-end gap-3.5">
            <form onSubmit={handleSearchSubmit} className="hidden md:block relative">
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-[#64748b]"
                style={{ paddingLeft: '20px' }}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search games..."
                style={{ paddingLeft: '50px' }}
                className="bg-white/[0.05] border border-white/10 rounded-full py-2 pr-4 text-sm text-white focus:outline-none focus:border-[#2563eb]/60 focus:bg-white/[0.08] transition-all w-52 lg:w-60 placeholder:text-[#64748b] font-sans"
              />
            </form>
            <PlayerAccount />

          </div>
        </div>
      </header>

      <UpcomingModal
        isOpen={upcomingModal.isOpen}
        featureName={upcomingModal.name}
        onClose={() => setUpcomingModal({ isOpen: false, name: '' })}
      />
    </>
  );
}
