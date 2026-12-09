'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AD_MODES, AD_PROVIDERS } from '../../lib/ads/adConfig';
import { evaluateAdPlacements, evaluateMobileTopSlot } from '../../lib/ads/adResponsiveRules';
import { useAdManager } from './AdManager';

const GAME_ROUTE_MAP = {
  ludo: '/games/ludo',
  sudoku: '/games/sudoku',
  'tic-tac-toe': '/games/tic-tac-toe',
  nexus: '/games/nexus',
  'gravity-shift': '/games/gravity-shift',
  prism: '/games/prism',
  solitaire: null,
};

const MODE_META = {
  [AD_MODES.TEMPORARY]: {
    title: 'Temporary House Ads',
    badge: 'Live Visuals',
    color: '#06b6d4',
    desc: 'Displays GamiArc house-ad creatives in all reserved desktop & mobile slots with zero external requests.',
  },
  [AD_MODES.DISABLED]: {
    title: 'Standby (Reserved Hidden)',
    badge: 'Invisible',
    color: '#64748b',
    desc: 'Reserves exact DOM containers invisibly for DevTools inspection; zero ad scripts or visible creatives.',
  },
  [AD_MODES.PREVIEW]: {
    title: 'Developer Wireframe',
    badge: 'Dev Only',
    color: '#a855f7',
    desc: 'Renders dashed wireframe boxes with placement IDs, dimensions, and separation metrics.',
  },
  [AD_MODES.ENABLED]: {
    title: 'Production Monetization',
    badge: 'Provider Active',
    color: '#22c55e',
    desc: 'Loads the configured ad provider (AdSense / Custom) into approved, policy-safe slots.',
  },
};

export default function AdminAdManagerPanel() {
  const {
    mode,
    config,
    viewport,
    updateAdOverrides,
    resetAdOverrides,
  } = useAdManager();

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const isProd = process.env.NODE_ENV === 'production';

  const setGlobalMode = (nextMode) => {
    updateAdOverrides((prev) => ({ ...prev, globalMode: nextMode }));
  };

  const setProviderField = (field, value) => {
    updateAdOverrides((prev) => ({
      ...prev,
      provider: { ...(prev.provider || {}), [field]: value },
    }));
  };

  const setAdsensePublisherId = (publisherId) => {
    updateAdOverrides((prev) => ({
      ...prev,
      provider: {
        ...(prev.provider || {}),
        adsense: { ...(prev.provider?.adsense || {}), publisherId },
      },
    }));
  };

  const setCustomScriptUrl = (scriptUrl) => {
    updateAdOverrides((prev) => ({
      ...prev,
      provider: {
        ...(prev.provider || {}),
        custom: { ...(prev.provider?.custom || {}), scriptUrl },
      },
    }));
  };

  const setSafetyField = (field, value) => {
    const num = Math.max(0, Math.min(400, Number(value) || 0));
    updateAdOverrides((prev) => ({
      ...prev,
      safety: { ...(prev.safety || {}), [field]: num },
    }));
  };

  const setDesktopRailMin = (px) => {
    const num = Math.max(1024, Math.min(2560, Number(px) || 1440));
    updateAdOverrides((prev) => ({
      ...prev,
      breakpoints: { ...(prev.breakpoints || {}), desktopRailMin: num },
    }));
  };

  const toggleGameEnabled = (gameId, currentEnabled) => {
    updateAdOverrides((prev) => ({
      ...prev,
      games: {
        ...(prev.games || {}),
        [gameId]: { ...(prev.games?.[gameId] || {}), enabled: !currentEnabled },
      },
    }));
  };

  const toggleGamePlacement = (gameId, slotKey, currentEnabled) => {
    updateAdOverrides((prev) => ({
      ...prev,
      games: {
        ...(prev.games || {}),
        [gameId]: {
          ...(prev.games?.[gameId] || {}),
          placements: {
            ...(prev.games?.[gameId]?.placements || {}),
            [slotKey]: {
              ...(prev.games?.[gameId]?.placements?.[slotKey] || {}),
              enabled: !currentEnabled,
            },
          },
        },
      },
    }));
  };

  const gamesList = useMemo(() => Object.values(config.games || {}), [config.games]);

  const diagnostics = useMemo(() => {
    const vw = viewport.width || 1440;
    const vh = viewport.height || 900;
    return gamesList.map((game) => {
      const desk = evaluateAdPlacements({
        gameId: game.gameId,
        mode,
        viewportWidth: vw,
        viewportHeight: vh,
        gameWidth: Math.min(1200, vw),
        isFullscreen: false,
        config,
      });
      const mob = evaluateMobileTopSlot({
        gameId: game.gameId,
        mode,
        viewportWidth: vw,
        viewportHeight: vh,
        isFullscreen: false,
        config,
      });
      return { game, desk, mob };
    });
  }, [gamesList, mode, viewport.width, viewport.height, config]);

  const enabledGamesCount = gamesList.filter((g) => g.enabled).length;
  const activeSlotsCount = diagnostics.reduce((acc, d) => {
    let n = 0;
    if (d.desk.leftRail) n += 1;
    if (d.desk.rightRail) n += 1;
    if (d.desk.bottom) n += 1;
    if (d.desk.top) n += 1;
    if (d.mob) n += 1;
    return acc + n;
  }, 0);

  const filteredDiagnostics = diagnostics.filter(({ game }) =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    game.gameId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentModeInfo = MODE_META[mode] || MODE_META[AD_MODES.TEMPORARY];

  const handleCopyConsoleCmd = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('window.__GAMIARC_ADS__.getReservedSlots()');
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    }
  };

  return (
    <section className="max-w-6xl mx-auto mb-14" aria-label="GamiArc AdManager Console">
      <div className="rounded-3xl bg-[#0b1120]/90 border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Enterprise Top Header */}
        <div className="px-6 sm:px-8 py-6 border-b border-white/10 bg-gradient-to-r from-[#0f172a] via-[#0b1120] to-[#111827] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 font-black text-lg flex-shrink-0">
              ⚡
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  GamiArc AdManager
                </h2>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                  style={{
                    backgroundColor: `${currentModeInfo.color}18`,
                    borderColor: `${currentModeInfo.color}45`,
                    color: currentModeInfo.color,
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: currentModeInfo.color }}
                  />
                  {currentModeInfo.title}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#94a3b8] mt-1">
                Centralized monetization, placement governance, and responsive inventory console.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setGlobalMode(AD_MODES.TEMPORARY)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                mode === AD_MODES.TEMPORARY
                  ? 'bg-cyan-500 text-[#06101c] border-cyan-400'
                  : 'bg-white/5 text-[#cbd5e1] border-white/10 hover:bg-white/10'
              }`}
            >
              Show Temporary Ads
            </button>
            <button
              type="button"
              onClick={() => setGlobalMode(AD_MODES.DISABLED)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                mode === AD_MODES.DISABLED
                  ? 'bg-slate-600 text-white border-slate-400'
                  : 'bg-white/5 text-[#cbd5e1] border-white/10 hover:bg-white/10'
              }`}
            >
              Hide (Reserved)
            </button>
            <button
              type="button"
              onClick={resetAdOverrides}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#94a3b8] transition-colors"
            >
              Reset Defaults
            </button>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border-b border-white/10">
          <div className="bg-[#0b1120] p-4 sm:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Operating Mode
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white mt-1">
              {currentModeInfo.badge}
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5">
              Provider: <span className="font-mono text-cyan-400">{config.provider?.type}</span>
            </div>
          </div>

          <div className="bg-[#0b1120] p-4 sm:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Active Game Profiles
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white mt-1">
              {enabledGamesCount} / {gamesList.length} Games
            </div>
            <div className="text-[11px] text-emerald-400 mt-0.5">
              6 Live · 1 Upcoming
            </div>
          </div>

          <div className="bg-[#0b1120] p-4 sm:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Viewport Slots Active
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white mt-1">
              {activeSlotsCount} Slots
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5">
              At {viewport.width || '—'} × {viewport.height || '—'} px
            </div>
          </div>

          <div className="bg-[#0b1120] p-4 sm:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Policy Guardrails
            </div>
            <div className="text-base sm:text-lg font-extrabold text-white mt-1">
              {config.safety?.minGameSeparationPx ?? 150}px / {config.safety?.compactRailSeparationPx ?? 24}px
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5">
              Fullscreen Auto-Suppress: ON
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 sm:px-8 pt-4 border-b border-white/10 flex flex-wrap gap-2 bg-[#0b1120]">
          {[
            { id: 'overview', label: 'Overview & Modes' },
            { id: 'placements', label: 'Placements Matrix' },
            { id: 'policy', label: 'Provider & Policy' },
            { id: 'inspector', label: 'Live Slot Inspector' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
                  active
                    ? 'border-cyan-400 text-white bg-white/[0.04]'
                    : 'border-transparent text-[#94a3b8] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8 bg-[#0b1120]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-3">
                  Select Global Operating Mode
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[AD_MODES.TEMPORARY, AD_MODES.DISABLED, AD_MODES.PREVIEW, AD_MODES.ENABLED].map(
                    (id) => {
                      const meta = MODE_META[id];
                      const active = mode === id;
                      const locked = id === AD_MODES.PREVIEW && isProd;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={locked}
                          onClick={() => setGlobalMode(id)}
                          className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                            active
                              ? 'bg-white/[0.06] border-cyan-400/60 shadow-[0_0_24px_rgba(6,182,212,0.12)]'
                              : 'bg-white/[0.02] border-white/10 hover:border-white/25'
                          } ${locked ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: `${meta.color}20`,
                                  color: meta.color,
                                }}
                              >
                                {meta.badge}
                              </span>
                              {active && (
                                <span className="text-xs text-cyan-400 font-bold">● Active</span>
                              )}
                            </div>
                            <div className="text-sm font-bold text-white mb-1">{meta.title}</div>
                            <p className="text-xs text-[#94a3b8] leading-relaxed">{meta.desc}</p>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                    Desktop Layout Architecture (1440px+)
                  </div>
                  <ul className="text-xs text-[#cbd5e1] space-y-2 leading-relaxed">
                    <li>• <strong>Neon Ludo:</strong> Left side rail only (<code className="text-cyan-400">160×600</code>) — right side stays clear for dice &amp; match log.</li>
                    <li>• <strong>All 5 Other Games:</strong> Dual left &amp; right side rails (<code className="text-cyan-400">160×600</code>) in outer empty margins.</li>
                    <li>• <strong>Narrower Desktop (&lt;1440px):</strong> Falls back to a centered <code className="text-cyan-400">728×90</code> slot below the game.</li>
                  </ul>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                    Mobile Layout Architecture (&le;767px)
                  </div>
                  <ul className="text-xs text-[#cbd5e1] space-y-2 leading-relaxed">
                    <li>• <strong>No Sidebars:</strong> Side rails are strictly suppressed on mobile &amp; tablet.</li>
                    <li>• <strong>Top Banner Slot:</strong> Reserved <code className="text-cyan-400">320×50</code> / <code className="text-cyan-400">320×100</code> slot placed cleanly between each game&apos;s top bar and playable board.</li>
                    <li>• <strong>Zero Overflow:</strong> Protected against horizontal scrolling, board shrinking, or fullscreen overlap.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'placements' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                  Game Inventory &amp; Slot Controls ({filteredDiagnostics.length})
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter games (e.g. ludo, sudoku)..."
                  className="px-3.5 py-2 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white placeholder-[#475569] w-full sm:w-64"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDiagnostics.map(({ game, desk, mob }) => {
                  const railEnabled = Boolean(game.placements?.sideRail?.enabled);
                  const bottomEnabled = Boolean(game.placements?.bottom?.enabled);
                  const topEnabled = Boolean(game.placements?.top?.enabled);
                  const route = GAME_ROUTE_MAP[game.gameId];
                  const isLeftOnly = game.placements?.sideRail?.side === 'left';

                  return (
                    <div
                      key={game.gameId}
                      className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">{game.name}</span>
                            {route ? (
                              <Link
                                href={route}
                                className="text-[11px] font-semibold text-cyan-400 hover:underline"
                              >
                                Inspect Live →
                              </Link>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#64748b]">
                                Upcoming
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#64748b] mt-1">
                            Desktop: <span className="text-[#cbd5e1]">{isLeftOnly ? 'Left Rail Only' : 'Left + Right Rails'}</span> · Mobile: <span className="text-[#cbd5e1]">Top Banner</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleGameEnabled(game.gameId, game.enabled)}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                            game.enabled
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : 'bg-white/5 border-white/15 text-[#94a3b8]'
                          }`}
                        >
                          {game.enabled ? 'Active' : 'Paused'}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleGamePlacement(game.gameId, 'sideRail', railEnabled)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                            railEnabled
                              ? 'bg-blue-500/15 border-blue-500/35 text-blue-300'
                              : 'bg-white/[0.02] border-white/10 text-[#64748b]'
                          }`}
                        >
                          {isLeftOnly ? 'Left Rail (160×600)' : 'Dual Rails (160×600)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleGamePlacement(game.gameId, 'top', topEnabled)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                            topEnabled
                              ? 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                              : 'bg-white/[0.02] border-white/10 text-[#64748b]'
                          }`}
                        >
                          Mobile Top (320×50)
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleGamePlacement(game.gameId, 'bottom', bottomEnabled)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                            bottomEnabled
                              ? 'bg-purple-500/15 border-purple-500/35 text-purple-300'
                              : 'bg-white/[0.02] border-white/10 text-[#64748b]'
                          }`}
                        >
                          Desktop Fallback (728×90)
                        </button>
                      </div>

                      <div className="pt-2 border-t border-white/5 text-[11px] text-[#94a3b8]">
                        Current Viewport:{' '}
                        {desk.active || mob
                          ? [
                              desk.leftRail && 'Left Rail',
                              desk.rightRail && 'Right Rail',
                              desk.bottom && 'Bottom Fallback',
                              mob && 'Mobile Top',
                            ]
                              .filter(Boolean)
                              .join(' · ')
                          : `Suppressed (${desk.suppressedReasons.join(', ')})`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'policy' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                  Ad Network Provider
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Provider Adapter
                  </label>
                  <select
                    value={config.provider?.type || AD_PROVIDERS.NONE}
                    onChange={(e) => setProviderField('type', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white"
                  >
                    <option value={AD_PROVIDERS.NONE}>None (House / Standby)</option>
                    <option value={AD_PROVIDERS.ADSENSE}>Google AdSense</option>
                    <option value={AD_PROVIDERS.CUSTOM}>Custom Network</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    AdSense Publisher ID
                  </label>
                  <input
                    type="text"
                    placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                    value={config.provider?.adsense?.publisherId || ''}
                    onChange={(e) => setAdsensePublisherId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white placeholder-[#475569]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Custom Network Script URL
                  </label>
                  <input
                    type="text"
                    placeholder="https://cdn.example-ad-network.com/tag.js"
                    value={config.provider?.custom?.scriptUrl || ''}
                    onChange={(e) => setCustomScriptUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white placeholder-[#475569]"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#cbd5e1] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={Boolean(config.provider?.supportsResponsiveFormat)}
                    onChange={(e) =>
                      setProviderField('supportsResponsiveFormat', e.target.checked)
                    }
                    className="rounded"
                  />
                  Allow fluid/responsive formats when provider supports them
                </label>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                  Spacing &amp; Policy Thresholds
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    AdSense Minimum Game Separation (px)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={400}
                    value={config.safety?.minGameSeparationPx ?? 150}
                    onChange={(e) => setSafetyField('minGameSeparationPx', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white"
                  />
                  <p className="text-[11px] text-[#64748b] mt-1">
                    Recommended 150px minimum gap for Google AdSense content ads on gameplay pages.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Compact Rail Separation (1440px–1850px) (px)
                  </label>
                  <input
                    type="number"
                    min={8}
                    max={150}
                    value={config.safety?.compactRailSeparationPx ?? 24}
                    onChange={(e) => setSafetyField('compactRailSeparationPx', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Desktop Side Rail Breakpoint (px)
                  </label>
                  <input
                    type="number"
                    min={1024}
                    max={2560}
                    value={config.breakpoints?.desktopRailMin ?? 1440}
                    onChange={(e) => setDesktopRailMin(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b14] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inspector' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                <div className="text-xs text-[#94a3b8]">
                  Run in browser DevTools Console to inspect live DOM slot rects:
                  <code className="ml-2 px-2 py-1 rounded bg-[#070b14] text-cyan-400">
                    window.__GAMIARC_ADS__.getReservedSlots()
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyConsoleCmd}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white flex-shrink-0"
                >
                  {copiedCmd ? 'Copied ✓' : 'Copy Command'}
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[#94a3b8] uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Game</th>
                      <th className="px-4 py-3">Left Rail</th>
                      <th className="px-4 py-3">Right Rail</th>
                      <th className="px-4 py-3">Mobile Top</th>
                      <th className="px-4 py-3">Desktop Fallback</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {diagnostics.map(({ game, desk, mob }) => (
                      <tr key={game.gameId} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-bold text-white">{game.name}</td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          {desk.leftRail ? (
                            <span className="text-emerald-400">{desk.leftRail.placementId}</span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          {desk.rightRail ? (
                            <span className="text-emerald-400">{desk.rightRail.placementId}</span>
                          ) : (
                            <span className="text-[#475569]">
                              {game.gameId === 'ludo' ? 'Disabled (Dice)' : '—'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          {mob ? (
                            <span className="text-cyan-400">{mob.placementId}</span>
                          ) : (
                            <span className="text-[#475569]">Mobile Only</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          {desk.bottom ? (
                            <span className="text-purple-400">{desk.bottom.placementId}</span>
                          ) : (
                            <span className="text-[#475569]">Standby</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
