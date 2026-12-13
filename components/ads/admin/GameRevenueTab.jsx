'use client';

import React, { useMemo, useState } from 'react';

export default function GameRevenueTab({ games = [], currency = 'INR' }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return games
      .filter((g) => g.name.toLowerCase().includes(q) || g.gameId.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sortBy === 'impressions') return (b.impressions || 0) - (a.impressions || 0);
        if (sortBy === 'clicks') return (b.clicks || 0) - (a.clicks || 0);
        if (sortBy === 'revenue') return (b.providerRevenue || 0) - (a.providerRevenue || 0);
        return a.name.localeCompare(b.name);
      });
  }, [games, search, sortBy]);

  const selectedGame = games.find((g) => g.gameId === selectedGameId) || null;
  const comparedGames = games.filter((g) => compareIds.includes(g.gameId));

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-2), id]
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search games..."
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white placeholder-[#64748b] w-56"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
          >
            <option value="name">Sort: Name</option>
            <option value="impressions">Sort: Impressions</option>
            <option value="clicks">Sort: Clicks</option>
            <option value="revenue">Sort: Revenue</option>
          </select>
        </div>

        <a
          href="/api/admin/ads/reports?format=csv"
          className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 self-start"
        >
          Export CSV
        </a>
      </div>

      <div className="rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
            <tr>
              <th className="px-4 py-3">Compare</th>
              <th className="px-4 py-3">Game</th>
              <th className="px-4 py-3">Provider Revenue ({currency})</th>
              <th className="px-4 py-3">Impressions</th>
              <th className="px-4 py-3">Clicks</th>
              <th className="px-4 py-3">CTR</th>
              <th className="px-4 py-3">RPM</th>
              <th className="px-4 py-3">Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((g) => (
              <tr
                key={g.gameId}
                className="hover:bg-white/[0.02] cursor-pointer"
                onClick={() => setSelectedGameId(g.gameId)}
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={compareIds.includes(g.gameId)}
                    onChange={() => toggleCompare(g.gameId)}
                    aria-label={`Compare ${g.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{g.name}</div>
                  <div className="text-[11px] font-mono text-[#64748b]">{g.gameId}</div>
                </td>
                <td className="px-4 py-3 text-[#cbd5e1]">
                  {g.providerRevenue === null ? 'Not available at game level' : g.providerRevenue.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-white font-mono">{g.impressions.toLocaleString()}</td>
                <td className="px-4 py-3 text-white font-mono">{g.clicks.toLocaleString()}</td>
                <td className="px-4 py-3 text-[#cbd5e1]">
                  {g.ctr === null ? 'N/A' : `${g.ctr.toFixed(2)}%`}
                </td>
                <td className="px-4 py-3 text-[#cbd5e1]">
                  {g.rpm === null ? 'Unavailable' : g.rpm.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#94a3b8]">
                    {g.providerCoverage}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Comparison Strip */}
      {comparedGames.length > 0 && (
        <div className="p-4 rounded-xl bg-[#111827] border border-[#8b5cf6]/30">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-white">Game Comparison ({comparedGames.length})</h4>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-[11px] text-[#94a3b8] hover:text-white"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {comparedGames.map((cg) => (
              <div key={cg.gameId} className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10 text-xs">
                <div className="font-bold text-white mb-1">{cg.name}</div>
                <div className="text-[#94a3b8]">Impressions: {cg.impressions}</div>
                <div className="text-[#94a3b8]">Clicks: {cg.clicks}</div>
                <div className="text-[#94a3b8]">
                  Provider Rev: {cg.providerRevenue === null ? 'Unavailable' : cg.providerRevenue.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Game Detail Card */}
      {selectedGame && (
        <div className="p-5 rounded-xl bg-[#111827] border border-white/15 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">{selectedGame.name} — Revenue &amp; Delivery Detail</h3>
              <p className="text-xs text-[#64748b]">
                Game ID: <span className="font-mono">{selectedGame.gameId}</span> · Coverage: {selectedGame.providerCoverage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedGameId(null)}
              className="text-xs text-[#94a3b8] hover:text-white"
            >
              Close ✕
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10">
              <div className="text-[#64748b]">Direct Impressions</div>
              <div className="text-base font-bold text-white mt-0.5">{selectedGame.directImpressions}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10">
              <div className="text-[#64748b]">Direct Clicks</div>
              <div className="text-base font-bold text-white mt-0.5">{selectedGame.directClicks}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10">
              <div className="text-[#64748b]">Provider Revenue</div>
              <div className="text-base font-bold text-white mt-0.5">
                {selectedGame.providerRevenue === null ? 'Unavailable' : `${currency} ${selectedGame.providerRevenue.toFixed(2)}`}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10">
              <div className="text-[#64748b]">CTR</div>
              <div className="text-base font-bold text-white mt-0.5">
                {selectedGame.ctr === null ? 'N/A' : `${selectedGame.ctr.toFixed(2)}%`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
