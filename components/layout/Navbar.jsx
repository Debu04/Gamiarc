'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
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
              onClick={(e) => openUpcoming(e, 'Leaderboards')}
              className={`text-sm font-medium transition-colors ${
                isLinkActive('/leaderboards') ? 'text-white' : 'text-[#666] hover:text-white'
              }`}
            >
              Leaderboards
            </button>
            <button
              type="button"
              onClick={(e) => openUpcoming(e, 'Community Hub')}
              className={`text-sm font-medium transition-colors ${
                isLinkActive('/community') ? 'text-white' : 'text-[#666] hover:text-white'
              }`}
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
            <button
              type="button"
              className="hidden md:block px-5 py-2 bg-white hover:bg-white/85 text-black font-semibold text-sm rounded-full transition-colors flex-shrink-0"
            >
              Sign In
            </button>
            <div
              className="md:hidden w-8 h-8 rounded-full bg-gradient-to-br from-[#d4956a] to-[#b5723a] border border-[#8a5a2a]/60 flex items-center justify-center overflow-hidden hover:opacity-80 transition-opacity cursor-pointer"
              title="Profile"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M14.5 5.5 C14.5 3.5 13 2 11.5 2 C9.5 2 8 3.8 8.5 6 C8.8 7.5 9.5 8.5 10.5 9.2 C9 9.8 7.5 10.8 6.5 12.5 C5.5 14 5 16 5 18 L5 22 L18 22 L18 18 C18 15.5 17 13 15.5 11.5 C14.5 10.5 13.5 10 12.5 9.5 C13.8 8.5 14.5 7.2 14.5 5.5 Z"
                  fill="rgba(255,220,180,0.9)"
                />
              </svg>
            </div>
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
