'use client';

import React, { useState } from 'react';

function fmtCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined) return 'Unavailable';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}

export default function OverviewTab({
  overview,
  stats,
  providers,
  upcomingOrExpiringCampaigns = [],
  warnings = [],
  auditLog = [],
  onNavigate,
  onFilterDateRange,
}) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const currency = overview?.currency || 'INR';
  const pr = overview?.providerReported || {};
  const dc = overview?.directCampaigns || {};
  const traffic = overview?.combinedTraffic || {};
  const trend = overview?.trend || [];
  const maxImp = Math.max(1, ...trend.map((t) => Number(t.impressions) || 0));

  const totalReportedRevenue =
    (pr.sourceLabel === 'provider-reported' ? pr.revenue || 0 : 0) + (dc.collected || 0);

  return (
    <div className="space-y-6">
      {overview?.isDemoModeData && (
        <div className="p-3.5 rounded-xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-[#e2e8f0]">
            <strong className="text-[#c4b5fd]">Demo Data Active:</strong> Sample advertisers, campaigns, and delivery metrics are loaded so you can explore how GamiArc Ad Manager works. Click <strong>Clear Demo Data</strong> in the top bar before going live.
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#8b5cf6]/25 text-[#c4b5fd] self-start sm:self-center">
            Demo Mode
          </span>
        </div>
      )}

      {/* Date Filter Bar */}
      <div className="flex flex-wrap items-end justify-between gap-3 p-4 rounded-xl bg-[#111827] border border-white/10">
        <div>
          <h3 className="text-sm font-semibold text-white">Performance &amp; Revenue Summary</h3>
          <p className="text-[11px] text-[#64748b]">
            Provider-reported earnings and direct campaign figures are tracked separately.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-2.5">
          <div>
            <label className="block text-[10px] text-[#94a3b8] mb-1">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#94a3b8] mb-1">To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => onFilterDateRange?.(dateFrom, dateTo)}
            className="px-3 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
          >
            Apply
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#94a3b8]">Total Reported Revenue</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[#94a3b8]">
              combined
            </span>
          </div>
          <div className="text-xl font-bold text-white mt-2">
            {fmtCurrency(totalReportedRevenue, currency)}
          </div>
          <div className="text-[11px] text-[#64748b] mt-1">
            Network: {pr.sourceLabel === 'unavailable' ? 'Unavailable' : fmtCurrency(pr.revenue, currency)} · Direct: {fmtCurrency(dc.collected || 0, currency)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#94a3b8]">Direct Campaign Revenue</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#8b5cf6]/15 text-[#c4b5fd]">
              direct-calculated
            </span>
          </div>
          <div className="text-xl font-bold text-white mt-2">
            {fmtCurrency(dc.collected || 0, currency)} <span className="text-[11px] font-normal text-[#94a3b8]">received</span>
          </div>
          <div className="text-[11px] text-[#94a3b8] mt-1">
            Contracted: {fmtCurrency(dc.contracted || 0, currency)} · Invoiced: {fmtCurrency(dc.invoiced || 0, currency)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#94a3b8]">Impressions, Clicks &amp; CTR</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[#94a3b8]">
              tracked
            </span>
          </div>
          <div className="text-xl font-bold text-white mt-2">
            {(traffic.impressions || 0).toLocaleString()} <span className="text-xs font-normal text-[#94a3b8]">imp</span>
          </div>
          <div className="text-[11px] text-[#94a3b8] mt-1">
            Clicks: {(traffic.clicks || 0).toLocaleString()} · CTR: {traffic.ctr === null || traffic.ctr === undefined ? 'N/A' : `${traffic.ctr.toFixed(2)}%`} · eCPM: {traffic.ecpm === null || traffic.ecpm === undefined ? 'N/A' : fmtCurrency(traffic.ecpm, currency)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#94a3b8]">Active Inventory</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
              live config
            </span>
          </div>
          <div className="text-xl font-bold text-white mt-2">
            {stats?.activePlacementsCount ?? 0} <span className="text-xs font-normal text-[#94a3b8]">/ {stats?.totalPlacementsCount ?? 0} placements</span>
          </div>
          <div className="text-[11px] text-[#94a3b8] mt-1">
            Active Campaigns: <strong className="text-white">{stats?.activeCampaignsCount ?? 0}</strong>
          </div>
        </div>
      </div>

      {/* Warnings & Expiring Campaigns */}
      {(warnings.length > 0 || upcomingOrExpiringCampaigns.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#111827] border border-amber-500/25 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-amber-300">
                Placement Configuration Warnings ({warnings.length})
              </h4>
              <button
                type="button"
                onClick={() => onNavigate('placements')}
                className="text-[11px] text-[#a78bfa] hover:underline"
              >
                Fix in Game Placements →
              </button>
            </div>
            {warnings.length === 0 ? (
              <div className="text-xs text-[#64748b]">No placement configuration warnings.</div>
            ) : (
              <ul className="space-y-1.5 text-xs text-amber-200/90">
                {warnings.map((w) => (
                  <li key={w.id}>• {w.message}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-white">
                Campaigns Starting or Expiring Soon ({upcomingOrExpiringCampaigns.length})
              </h4>
              <button
                type="button"
                onClick={() => onNavigate('campaigns')}
                className="text-[11px] text-[#a78bfa] hover:underline"
              >
                View Campaigns →
              </button>
            </div>
            {upcomingOrExpiringCampaigns.length === 0 ? (
              <div className="text-xs text-[#64748b]">No campaigns starting or expiring in the next 7 days.</div>
            ) : (
              <ul className="space-y-1.5 text-xs text-[#cbd5e1]">
                {upcomingOrExpiringCampaigns.map((c) => (
                  <li key={c.id} className="flex items-center justify-between">
                    <span>{c.name} ({c.advertiser})</span>
                    <span className="text-[11px] font-mono text-[#94a3b8]">
                      {c.status === 'scheduled' ? `Starts ${c.startDate}` : `Ends ${c.endDate}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Trend Chart + Provider Connection Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#111827] border border-white/10">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Delivery &amp; Performance Trend</h3>
            <p className="text-xs text-[#64748b]">Daily tracked impressions across active games</p>
          </div>
          {trend.length === 0 ? (
            <div className="h-40 rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-4">
              <div className="text-xs font-medium text-[#94a3b8]">No performance data recorded yet</div>
              <div className="text-[11px] text-[#64748b] mt-1">
                Enable a placement with a Direct Campaign or Ad Provider to begin tracking.
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-end gap-2 pt-4">
              {trend.map((pt) => {
                const hPct = Math.max(6, Math.round(((pt.impressions || 0) / maxImp) * 100));
                return (
                  <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                    <div
                      className="w-full max-w-[30px] rounded-t bg-[#8b5cf6]/75"
                      style={{ height: `${hPct}%` }}
                      title={`${pt.date}: ${pt.impressions} imp, ${pt.clicks} clicks`}
                    />
                    <span className="text-[10px] text-[#64748b] truncate w-full text-center">
                      {pt.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-5 rounded-xl bg-[#111827] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Provider Status</h3>
            <button
              type="button"
              onClick={() => onNavigate('providers')}
              className="text-xs text-[#a78bfa] hover:underline"
            >
              Configure →
            </button>
          </div>
          <div className="space-y-2.5">
            {(providers || []).map((p) => (
              <div key={p.providerId} className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{p.name}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      p.state === 'connected'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : p.state === 'partial_credentials'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-white/5 text-[#94a3b8]'
                    }`}
                  >
                    {p.state === 'connected'
                      ? 'Ready'
                      : p.state === 'partial_credentials'
                        ? 'Partial'
                        : 'Not configured'}
                  </span>
                </div>
                <div className="text-[11px] text-[#64748b] mt-1">
                  Delivery: {p.deliveryStatus} · Reporting: {p.reportingStatus}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="p-5 rounded-xl bg-[#111827] border border-white/10">
        <h3 className="text-sm font-semibold text-white mb-3">Recent Activity</h3>
        {auditLog.length === 0 ? (
          <div className="text-xs text-[#64748b]">No changes logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[#64748b] border-b border-white/10">
                <tr>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Target</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLog.slice(0, 6).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2 pr-4 font-mono text-[11px] text-[#94a3b8]">
                      {entry.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2 pr-4 text-white">{entry.action}</td>
                    <td className="py-2 pr-4 font-mono text-[11px] text-[#c4b5fd]">{entry.target}</td>
                    <td className="py-2 text-[#94a3b8]">{entry.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
