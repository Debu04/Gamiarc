'use client';

import React, { useState } from 'react';

export default function AnalyticsTab({ overview, games = [], campaigns = [], onRefreshRange }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [gameFilter, setGameFilter] = useState('all');

  const currency = overview?.currency || 'INR';
  const timezone = overview?.timezone || 'Asia/Kolkata';

  const visibleGames =
    gameFilter === 'all' ? games : games.filter((g) => g.gameId === gameFilter);

  const exportUrl = `/api/admin/ads/reports?format=csv${
    dateFrom ? `&from=${encodeURIComponent(dateFrom)}` : ''
  }${dateTo ? `&to=${encodeURIComponent(dateTo)}` : ''}`;

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#111827] border border-white/10 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">Game</label>
            <select
              value={gameFilter}
              onChange={(e) => setGameFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            >
              <option value="all">All Games</option>
              {games.map((g) => (
                <option key={g.gameId} value={g.gameId}>{g.name}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onRefreshRange(dateFrom, dateTo)}
            className="px-3.5 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
          >
            Apply Filters
          </button>
        </div>

        <a
          href={exportUrl}
          className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white"
        >
          Export CSV
        </a>
      </div>

      <div className="text-[11px] text-[#94a3b8]">
        Currency: <span className="text-white font-mono">{currency}</span> · Timezone:{' '}
        <span className="text-white font-mono">{timezone}</span> · Provider-reported revenue and direct-campaign figures are never double-counted or allocated by traffic share.
      </div>

      {/* Revenue by Game */}
      <div className="rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
        <div className="px-4 py-3 border-b border-white/10 text-xs font-semibold text-white">
          Performance by Game
        </div>
        <table className="ga-mobile-table w-full text-left text-xs">
          <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
            <tr>
              <th className="px-4 py-3">Game</th>
              <th className="px-4 py-3">Provider Revenue ({currency})</th>
              <th className="px-4 py-3">Direct Impressions</th>
              <th className="px-4 py-3">Direct Clicks</th>
              <th className="px-4 py-3">CTR</th>
              <th className="px-4 py-3">Source Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {visibleGames.map((g) => (
              <tr key={g.gameId}>
                <td data-label="Game" className="px-4 py-3 font-semibold text-white">{g.name}</td>
                <td data-label="Provider revenue" className="px-4 py-3 text-[#cbd5e1]">
                  {g.providerRevenue === null ? 'Not available at game level' : g.providerRevenue.toFixed(2)}
                </td>
                <td data-label="Direct impressions" className="px-4 py-3 font-mono text-white">{g.directImpressions}</td>
                <td data-label="Direct clicks" className="px-4 py-3 font-mono text-white">{g.directClicks}</td>
                <td data-label="CTR" className="px-4 py-3 text-[#cbd5e1]">
                  {g.ctr === null ? 'N/A' : `${g.ctr.toFixed(2)}%`}
                </td>
                <td data-label="Source" className="px-4 py-3 text-[#94a3b8]">{g.providerCoverage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Direct Campaign Performance */}
      <div className="rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
        <div className="px-4 py-3 border-b border-white/10 text-xs font-semibold text-white">
          Direct Campaign Performance (Directly Calculated)
        </div>
        {campaigns.length === 0 ? (
          <div className="p-6 text-xs text-[#64748b] text-center">No direct campaigns recorded.</div>
        ) : (
          <table className="ga-mobile-table w-full text-left text-xs">
            <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Advertiser</th>
                <th className="px-4 py-3">Impressions</th>
                <th className="px-4 py-3">Clicks</th>
                <th className="px-4 py-3">Contracted / Received ({currency})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td data-label="Campaign" className="px-4 py-3 font-semibold text-white">{c.name}</td>
                  <td data-label="Advertiser" className="px-4 py-3 text-[#94a3b8]">{c.advertiser}</td>
                  <td data-label="Impressions" className="px-4 py-3 font-mono text-white">{c.impressions || 0}</td>
                  <td data-label="Clicks" className="px-4 py-3 font-mono text-white">{c.clicks || 0}</td>
                  <td data-label="Contracted / received" className="px-4 py-3 font-mono text-[#cbd5e1]">
                    {c.contractedAmount || 0} / {c.collectedAmount || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
