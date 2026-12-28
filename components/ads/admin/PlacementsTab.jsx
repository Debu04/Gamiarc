'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { readWebpUpload, adImageReferenceError } from '../../../lib/ads/adImagePolicy';
import PlacementLayoutPreview, { PlacementCreativePreview } from './PlacementLayoutPreview';

function extractAdSenseSlotFromSnippet(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const match = raw.match(/data-ad-slot=["']?(\d{6,20})["']?/i);
  return match ? match[1] : '';
}

export default function PlacementsTab({
  placements = [],
  games = [],
  campaigns = [],
  creatives = [],
  providers = [],
  onUpdatePlacement,
}) {
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [search, setSearch] = useState('');
  const [releaseFilter, setReleaseFilter] = useState('published');
  const [activePlacement, setActivePlacement] = useState(null);
  const [draft, setDraft] = useState(null);
  const [snippetInput, setSnippetInput] = useState('');
  const [snippetMsg, setSnippetMsg] = useState('');
  const [imageError, setImageError] = useState('');
  const imageRequest = useRef(0);

  useEffect(() => {
    if (!activePlacement) return;
    const drawer = document.querySelector('.ga-admin .ga-placement-editor');
    const previous = document.activeElement;
    const getFocusable = () => Array.from(drawer?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
    ) || []).filter(el => el.getClientRects().length);
    getFocusable()[0]?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setActivePlacement(null);
        setDraft(null);
      } else if (event.key === 'Tab') {
        const items = getFocusable();
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !drawer?.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !drawer?.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      if (previous?.isConnected) previous.focus();
    };
  }, [activePlacement]);
  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = releaseFilter === 'all' ? games : games.filter(g => g.status === releaseFilter);
    if (!q) return filtered;
    return filtered.filter(
      (g) => g.name.toLowerCase().includes(q) || g.gameId.toLowerCase().includes(q)
    );
  }, [games, search, releaseFilter]);

  const selectedGame = games.find((g) => g.gameId === selectedGameId) || null;

  const gamePlacements = useMemo(() => {
    if (!selectedGameId) return [];
    return placements.filter((p) => p.gameId === selectedGameId);
  }, [placements, selectedGameId]);

  const desktopPlacements = gamePlacements.filter((p) => p.devices.includes('desktop'));
  const mobilePlacements = gamePlacements.filter(
    (p) => !p.devices.includes('desktop') && p.devices.includes('mobile')
  );

  const openPlacementPanel = (pl) => {
    imageRequest.current += 1;
    setImageError('');
    setActivePlacement(pl);
    setSnippetInput('');
    setSnippetMsg('');
    setDraft({
      slotEnabled: pl.slotEnabled,
      source: pl.source || 'none',
      providerId: pl.providerId && pl.providerId !== 'none' ? pl.providerId : 'adsense',
      providerUnitId: pl.providerUnitId || '',
      directCampaignId: pl.directCampaignId || '',
      customBanner: {
        imageUrl: pl.customBanner?.imageUrl || '',
        destinationUrl: pl.customBanner?.destinationUrl || '/games',
        altText: pl.customBanner?.altText || 'Sponsored Advertisement',
        title: pl.customBanner?.title || '',
        subtitle: pl.customBanner?.subtitle || '',
        ctaText: pl.customBanner?.ctaText || 'Open',
        accentColor: pl.customBanner?.accentColor || '#06b6d4',
      },
      customCode: {
        htmlCode: pl.customCode?.htmlCode || '',
        label: pl.customCode?.label || 'Custom Ad Code',
      },
      priorityOrder: pl.priorityOrder || ['direct', 'network', 'secondary', 'none'],
      fallback: pl.fallback || 'none',
    });
  };

  const handleBannerFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const request = ++imageRequest.current;
    e.target.value = '';
    setImageError('Checking WebP image…');
    try {
      const { dataUrl } = await readWebpUpload(file);
      if (request !== imageRequest.current) return;
      setDraft(d => d ? ({ ...d, customBanner: { ...d.customBanner, imageUrl: dataUrl, title: d.customBanner.title || file.name } }) : d);
      setImageError('');
    } catch (error) {
      if (request === imageRequest.current) setImageError(error.message || 'Unable to read the WebP image.');
    }
  };

  const handleParseSnippet = () => {
    const slotId = extractAdSenseSlotFromSnippet(snippetInput);
    if (slotId) {
      setDraft((d) => ({ ...d, providerUnitId: slotId }));
      setSnippetMsg(`Extracted AdSense Slot ID: ${slotId}`);
    } else {
      setSnippetMsg('Could not find data-ad-slot="..." in snippet. Enter the numeric Slot ID directly.');
    }
  };

  const handleSavePlacement = async (overrideEnabled = null) => {
    if (!activePlacement || !draft) return;
    if (draft.source === 'direct') {
      if (imageError) return;
      const imageUrl = draft.customBanner?.imageUrl || '';
      if (imageUrl !== (activePlacement.customBanner?.imageUrl || '')) {
        const error = adImageReferenceError(imageUrl, { allowEmpty: true });
        if (error) { setImageError(error); return; }
      }
    }
    const payload = {
      placementId: activePlacement.placementId,
      gameId: activePlacement.gameId,
      slotKey: activePlacement.slotKey,
      slotEnabled: overrideEnabled !== null ? overrideEnabled : draft.slotEnabled,
      source: draft.source,
      providerId: draft.source === 'network' ? draft.providerId : 'none',
      providerUnitId: draft.source === 'network' ? draft.providerUnitId : '',
      directCampaignId: draft.source === 'direct' ? draft.directCampaignId : '',
      customBanner:
        draft.source === 'direct'
          ? draft.customBanner
          : { imageUrl: '', destinationUrl: '/games', altText: '', title: '', subtitle: '', ctaText: 'Open', accentColor: '#06b6d4' },
      customCode:
        draft.source === 'code'
          ? draft.customCode
          : { htmlCode: '', label: 'Custom Ad Code' },
      priorityOrder: draft.priorityOrder,
      fallback: draft.fallback,
    };
    const ok = await onUpdatePlacement(payload);
    if (ok) {
      setActivePlacement(null);
      setDraft(null);
    }
  };

  // ===== VIEW 1: GAME LIST =====
  if (!selectedGame) {
    return (
      <div className="space-y-5">
        {/* Clear Step-by-Step Guide */}
        <div className="p-4 rounded-xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/30 text-xs text-[#e2e8f0]">
          <div className="font-bold text-[#c4b5fd] mb-1">
            How to Put an Ad in Any Game Space
          </div>
          <div className="text-[#cbd5e1] leading-relaxed">
            <strong>1.</strong> Tap <strong>Manage</strong> on a game below →{' '}
            <strong>2.</strong> Choose a Desktop Rail or Mobile Top space →{' '}
            <strong>3.</strong> Upload a <strong>Custom Banner + Link</strong> OR paste an{' '}
            <strong>AdSense Slot ID / Code Block</strong> → <strong>4.</strong> Click{' '}
            <strong>Save &amp; Activate</strong>.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Game inventory ({filteredGames.length})</h3>
            <p className="text-xs text-[#64748b]">
              Existing desktop &amp; mobile ad spaces are automatically listed from the placement registry.
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search games..."
            className="px-3.5 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white placeholder-[#64748b] w-full sm:w-60"
          />
        </div>


        <div className="ga-game-filter" aria-label="Filter games by release">
          {[
            ['published', 'Published', games.filter(g => g.status === 'published').length],
            ['coming-soon', 'Upcoming', games.filter(g => g.status === 'coming-soon').length],
            ['all', 'All games', games.length],
          ].map(([id, label, count]) => (
            <button type="button" key={id} aria-pressed={releaseFilter === id}
              onClick={() => setReleaseFilter(id)}>{label} ({count})</button>
          ))}
        </div>
        {!filteredGames.length && <p className="p-4 rounded-xl bg-[#111827] border border-white/10">No games match your filters.</p>}

        {/* Mobile Cards (Phone friendly) */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filteredGames.map((g) => (
            <div
              key={g.gameId}
              className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {g.thumbnail ? (
                    <img
                      src={g.thumbnail}
                      alt={g.name}
                      className="w-10 h-10 rounded-lg object-cover border border-white/10 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-[#94a3b8] flex-shrink-0">
                      {g.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-white truncate">{g.name}</div>
                    <div className="text-[11px] text-[#64748b]">
                      {g.enabledPlacementsCount}/{g.totalPlacements} spaces active · {g.status === 'published' ? 'Published' : 'Upcoming'}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 ${
                    g.enabled
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                      : 'bg-white/5 border-white/15 text-[#94a3b8]'
                  }`}
                >
                  {g.enabled ? 'Active' : 'Paused'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGameId(g.gameId)}
                className="w-full py-2.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
              >
                Manage Ad Spaces
              </button>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Game</th>
                <th className="px-4 py-3">Release</th>
                <th className="px-4 py-3">Total Spaces</th>
                <th className="px-4 py-3">Enabled / Paused</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredGames.map((g) => (
                <tr key={g.gameId} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {g.thumbnail ? (
                        <img
                          src={g.thumbnail}
                          alt={g.name}
                          className="w-9 h-9 rounded-lg object-cover border border-white/10 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-[#94a3b8]">
                          {g.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-white">{g.name}</div>
                        <div className="text-[11px] font-mono text-[#64748b]">{g.gameId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-[#cbd5e1]">
                      {g.status === 'published' ? 'Published' : 'Upcoming'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-white">{g.totalPlacements}</td>
                  <td className="px-4 py-3 font-mono text-[#cbd5e1]">
                    <span className="text-emerald-400">{g.enabledPlacementsCount}</span> /{' '}
                    <span className="text-[#64748b]">{g.disabledPlacementsCount}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        g.enabled
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-white/5 border-white/15 text-[#94a3b8]'
                      }`}
                    >
                      {g.enabled ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedGameId(g.gameId)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ===== VIEW 2: INDIVIDUAL GAME DETAIL & PLACEMENT CONFIG =====
  const eligibleCampaigns = campaigns.filter(
    (c) =>
      c.status !== 'archived' &&
      (c.targetGames?.includes('all') || c.targetGames?.includes(selectedGame.gameId))
  );

  const renderPlacementGroup = (title, list) => (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">{title}</h4>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-2.5 md:hidden">
        {list.map((pl) => {
          const sourceLabel =
            pl.source === 'direct'
              ? pl.customBanner?.imageUrl
                ? 'Custom Banner'
                : pl.customBanner?.title ? 'House ad: ' + pl.customBanner.title : 'Direct Campaign'
              : pl.source === 'network'
                ? `Ad Network (${pl.providerId})`
                : 'No Ad';
          return (
            <div key={pl.placementId} className="p-3.5 rounded-xl bg-[#111827] border border-white/10 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-white">{pl.name}</div>
                  <div className="text-[11px] font-mono text-[#64748b] mt-0.5">{pl.formatLabel}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    pl.enabled
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                      : 'bg-white/5 border-white/15 text-[#94a3b8]'
                  }`}
                >
                  {pl.enabled ? 'Active' : 'Paused'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
                <span>Source: <strong className="text-white">{sourceLabel}</strong></span>
                <button
                  type="button"
                  onClick={() => openPlacementPanel(pl)}
                  className="px-3 py-1.5 rounded-lg bg-[#8b5cf6] text-xs font-semibold text-white"
                >
                  Configure
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
            <tr>
              <th className="px-4 py-3">Placement</th>
              <th className="px-4 py-3">Device</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {list.map((pl) => {
              const sourceLabel =
                pl.source === 'code'
                  ? `Ad Code: ${pl.customCode?.label || 'HTML/Embed'}`
                  : pl.source === 'direct'
                    ? pl.customBanner?.imageUrl
                      ? `Image Banner: ${pl.customBanner.title || 'Custom'}`
                      : pl.customBanner?.title
                        ? `House Ad: ${pl.customBanner.title}`
                        : 'Direct Campaign'
                    : pl.source === 'network'
                      ? `Ad Network (${pl.providerId})`
                      : 'No Ad';
              return (
                <tr key={pl.placementId} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{pl.name}</div>
                    <div className="text-[11px] font-mono text-[#64748b]">
                      {pl.placementId} · {pl.formatLabel}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#cbd5e1] capitalize">{pl.devices.join(', ')}</td>
                  <td className="px-4 py-3 text-[#cbd5e1]">{sourceLabel}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        pl.enabled
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-white/5 border-white/15 text-[#94a3b8]'
                      }`}
                    >
                      {pl.enabled ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openPlacementPanel(pl)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#c4b5fd]"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-5 rounded-xl bg-[#111827] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => {
              setSelectedGameId(null);
              setActivePlacement(null);
            }}
            className="text-xs text-[#a78bfa] hover:underline mb-1"
          >
            ← Back to All Games
          </button>
          <h3 className="text-base font-bold text-white">{selectedGame.name} — Ad Spaces</h3>
          <p className="text-xs text-[#64748b]">
            Master switch pauses/resumes all spaces for this game without erasing your individual settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdatePlacement({
              gameId: selectedGame.gameId,
              gameEnabled: !selectedGame.enabled,
            })
          }
          className={`px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors ${
            selectedGame.enabled
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-white/5 border-white/15 text-[#cbd5e1]'
          }`}
        >
          Master Switch: {selectedGame.enabled ? 'ON (Active)' : 'OFF (Paused)'}
        </button>
      </div>

      <PlacementLayoutPreview game={selectedGame} placements={gamePlacements} onConfigure={openPlacementPanel} />

      {desktopPlacements.length > 0 && renderPlacementGroup('Desktop Positions', desktopPlacements)}
      {mobilePlacements.length > 0 && renderPlacementGroup('Mobile Positions', mobilePlacements)}

      {/* Placement Configuration Panel */}
      {activePlacement && draft && (
        <>
        <div className="ga-editor-backdrop" aria-hidden="true" onClick={() => { setActivePlacement(null); setDraft(null); }} />
        <div role="dialog" aria-modal="true" aria-label="Configure ad space" className="ga-placement-editor p-4 sm:p-6 rounded-xl bg-[#111827] border border-[#8b5cf6]/50 space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#a78bfa] font-semibold">
                Configure Ad Space
              </div>
              <h4 className="text-base font-bold text-white mt-0.5">{activePlacement.name}</h4>
              <div className="text-[11px] font-mono text-[#64748b] mt-0.5 break-all">
                {activePlacement.placementId} · {activePlacement.formatLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePlacement(null)}
              className="text-xs text-[#94a3b8] hover:text-white px-2 py-1"
            >
              Close ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
            <div className="space-y-4">
              {/* Ad Source */}
              <div>
                <label className="block text-xs font-semibold text-white mb-1">
                  1. Choose Ad Source for This Space
                </label>
                <p className="text-[11px] text-[#64748b] mb-2">
                  Serve your own banner image + link, connect an ad network (AdSense), or leave empty.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {[
                    { id: 'direct', label: 'Image Banner / Campaign' },
                    { id: 'code', label: 'Custom Ad Code' },
                    { id: 'network', label: 'Ad Network (AdSense)' },
                    { id: 'none', label: 'No Ad (Off)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, source: opt.id })}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                        draft.source === opt.id
                          ? 'bg-[#8b5cf6]/20 border-[#8b5cf6] text-white'
                          : 'bg-[#0b0f1a] border-white/10 text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Ad Code Block Editor */}
              {draft.source === 'code' && (
                <div className="p-4 rounded-xl bg-[#0b0f1a] border border-white/10 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Ad Code Label (for your reference)
                    </label>
                    <input
                      type="text"
                      value={draft.customCode?.label || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          customCode: { ...draft.customCode, label: e.target.value },
                        })
                      }
                      placeholder="e.g. AdSense 160x600 or Custom HTML Banner"
                      className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Ad HTML / AdSense Code Block
                    </label>
                    <p className="text-[10px] text-[#94a3b8] mb-1.5">
                      Paste or edit the ad code for this game space. To show an image instead of code, switch to &ldquo;Image Banner / Campaign&rdquo; above.
                    </p>
                    <textarea
                      rows={5}
                      value={draft.customCode?.htmlCode || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          customCode: { ...draft.customCode, htmlCode: e.target.value },
                        })
                      }
                      placeholder='<ins class="adsbygoogle" ...></ins> or <a href="..."><img src="..." /></a>'
                      className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-[11px] text-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Network / Code Block Options */}
              {draft.source === 'network' && (
                <div className="p-4 rounded-xl bg-[#0b0f1a] border border-white/10 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-[#94a3b8] mb-1">Ad Provider</label>
                      <select
                        value={draft.providerId}
                        onChange={(e) => setDraft({ ...draft, providerId: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                      >
                        {providers
                          .filter((p) => p.providerId !== 'direct')
                          .map((p) => (
                            <option key={p.providerId} value={p.providerId}>
                              {p.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#94a3b8] mb-1">
                        AdSense Slot ID (numeric)
                      </label>
                      <input
                        type="text"
                        value={draft.providerUnitId}
                        onChange={(e) => setDraft({ ...draft, providerUnitId: e.target.value })}
                        placeholder="e.g. 1234567890"
                        className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Safe Code Block Extractor */}
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <label className="block text-[11px] font-semibold text-[#cbd5e1]">
                      Or Paste AdSense &lt;ins&gt; Code Block (Safely Extracts Slot ID)
                    </label>
                    <textarea
                      rows={2}
                      value={snippetInput}
                      onChange={(e) => setSnippetInput(e.target.value)}
                      placeholder='<ins class="adsbygoogle" data-ad-slot="1234567890" ...></ins>'
                      className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-[11px] text-white font-mono"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleParseSnippet}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                      >
                        Extract Slot ID
                      </button>
                      {snippetMsg && (
                        <span className="text-[11px] text-[#c4b5fd]">{snippetMsg}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Direct Campaign OR Inline Custom Banner + Link */}
              {draft.source === 'direct' && (
                <div className="p-4 rounded-xl bg-[#0b0f1a] border border-white/10 space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      House ad · Use a text banner or upload an image
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                      <div>
                        <label className="block text-[10px] text-[#94a3b8] mb-1">
                          Upload WebP Banner (max 1.5 MB)
                        </label>
                        <input
                          type="file"
                          accept=".webp,image/webp"
                          onChange={handleBannerFile}
                          className="text-xs text-[#94a3b8] w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#94a3b8] mb-1">
                          Or Paste Direct WebP Image URL
                        </label>
                        <input
                          type="text"
                          value={
                            draft.customBanner.imageUrl.startsWith('data:')
                              ? '(Uploaded Image Ready)'
                              : draft.customBanner.imageUrl
                          }
                          onChange={(e) => {
                            imageRequest.current += 1;
                            setImageError('');
                            setDraft({ ...draft, customBanner: { ...draft.customBanner, imageUrl: e.target.value } });
                          }}
                          placeholder="https://... or /images/banner.webp"
                          className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#94a3b8] mb-1">
                          Destination Click URL *
                        </label>
                        <input
                          type="text"
                          value={draft.customBanner.destinationUrl}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              customBanner: {
                                ...draft.customBanner,
                                destinationUrl: e.target.value,
                              },
                            })
                          }
                          placeholder="https://example.com or /games"
                          className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#94a3b8] mb-1">
                          Banner Title / Alt Label
                        </label>
                        <input
                          type="text"
                          value={draft.customBanner.title}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              customBanner: {
                                ...draft.customBanner,
                                title: e.target.value,
                                altText: e.target.value,
                              },
                            })
                          }
                          placeholder="e.g. Sponsor Name"
                          className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {!draft.customBanner.imageUrl && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries({ subtitle: 'Subtitle', ctaText: 'Button text', accentColor: 'Accent color' }).map(([key, label]) => (
                        <label key={key} className="block text-xs">
                          {label}
                          <input className="block w-full mt-1 p-2 rounded-lg" type={key === 'accentColor' ? 'color' : 'text'}
                            value={draft.customBanner[key]}
                            onChange={event => setDraft({ ...draft, customBanner: { ...draft.customBanner, [key]: event.target.value } })} />
                        </label>
                      ))}
                    </div>
                  )}
                  {imageError && <p role="alert" className="ga-size-warning">{imageError}</p>}
                  <p className="text-[11px] text-[#64748b]">WebP only, up to 1.5 MB. Convert PNG/JPG/GIF artwork to WebP first.</p>
                  <div className="pt-3 border-t border-white/10">
                    <label className="block text-[11px] font-semibold text-white mb-1">
                      Scheduled campaign · Clear the banner title and image to use a campaign
                    </label>
                    <select
                      value={draft.directCampaignId}
                      onChange={(e) => setDraft({ ...draft, directCampaignId: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-white/15 text-xs text-white"
                    >
                      <option value="">Auto-select highest priority active campaign</option>
                      {eligibleCampaigns.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.advertiser} — {c.status})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="ga-placement-actions flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleSavePlacement(true)}
                  className="px-4 py-2.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
                >
                  Save &amp; Activate
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePlacement(null)}
                  className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePlacement(false)}
                  className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-[#cbd5e1]"
                >
                  Pause Space
                </button>
              </div>
            </div>

            <PlacementCreativePreview key={activePlacement.placementId} placement={activePlacement} draft={draft} campaigns={campaigns} creatives={creatives} />
          </div>
        </div>
        </>
      )}
    </div>
  );
}
