'use client';

import React, { useState } from 'react';
import { AD_MODES } from '../../../lib/ads/adConfig';

export default function SettingsTab({
  settings,
  games = [],
  auditLog = [],
  onSaveSettings,
  onToggleGame,
}) {
  const [draft, setDraft] = useState(settings || {});
  const isProd = process.env.NODE_ENV === 'production';

  const handleSave = async (e) => {
    e.preventDefault();
    await onSaveSettings(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-5 rounded-xl bg-[#111827] border border-white/10 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Global Advertising Mode</h3>
          <p className="text-xs text-[#64748b]">
            Controls whether ads are off, showing demo/preview placeholders, or serving live configured sources.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              id: AD_MODES.TEMPORARY,
              title: 'Temporary Demo Ads',
              desc: 'Shows GamiArc sample demo ads in existing game positions for local testing.',
            },
            {
              id: AD_MODES.DISABLED,
              title: 'Disabled',
              desc: 'No ad scripts, requests, direct delivery, or empty reserved areas.',
            },
            {
              id: AD_MODES.PREVIEW,
              title: 'Preview (Dev/Admin)',
              desc: 'Outlines slot boundaries and dimensions; zero network requests or tracking.',
              disabled: isProd,
            },
            {
              id: AD_MODES.ENABLED,
              title: 'Enabled',
              desc: 'Serves configured Ad Networks and active Direct Campaigns per placement.',
            },
          ].map((opt) => {
            const active = draft.globalMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={opt.disabled}
                onClick={() => setDraft({ ...draft, globalMode: opt.id })}
                className={`p-4 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-[#8b5cf6]/15 border-[#8b5cf6]/60'
                    : 'bg-[#0b0f1a] border-white/10 hover:border-white/25'
                } ${opt.disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
              >
                <div className="text-xs font-bold text-white">{opt.title}</div>
                <div className="text-[11px] text-[#94a3b8] mt-1">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-[#111827] border border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white">New Game Defaults &amp; Safety</h3>
          <label className="flex items-center gap-2.5 text-xs text-[#cbd5e1] cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.newGameDefaultEnabled)}
              onChange={(e) =>
                setDraft({ ...draft, newGameDefaultEnabled: e.target.checked })
              }
            />
            Auto-enable placements for newly registered games (off by default)
          </label>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">
              Minimum Game-to-Ad Separation (px)
            </label>
            <input
              type="number"
              min={0}
              max={400}
              value={draft.minGameSeparationPx ?? 150}
              onChange={(e) =>
                setDraft({ ...draft, minGameSeparationPx: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">
              Desktop Side Rail Breakpoint (px)
            </label>
            <input
              type="number"
              min={1024}
              max={2560}
              value={draft.desktopRailMinPx ?? 1200}
              onChange={(e) =>
                setDraft({ ...draft, desktopRailMinPx: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#111827] border border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white">Reporting &amp; Privacy</h3>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">Default Currency</label>
            <select
              value={draft.reportingCurrency || 'INR'}
              onChange={(e) => setDraft({ ...draft, reportingCurrency: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">Reporting Timezone</label>
            <input
              type="text"
              value={draft.reportingTimezone || 'Asia/Kolkata'}
              onChange={(e) => setDraft({ ...draft, reportingTimezone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white font-mono"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#cbd5e1] pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(draft.consent?.requireConsentForPersonalizedAds)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  consent: {
                    ...(draft.consent || {}),
                    requireConsentForPersonalizedAds: e.target.checked,
                  },
                })
              }
            />
            Require consent before personalized ad requests
          </label>
        </div>
      </div>

      {/* Per-Game Master Switches */}
      <div className="p-5 rounded-xl bg-[#111827] border border-white/10">
        <h3 className="text-sm font-semibold text-white mb-3">Per-Game Master Controls</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {games.map((g) => (
            <div
              key={g.gameId}
              className="p-3 rounded-lg bg-[#0b0f1a] border border-white/10 flex items-center justify-between text-xs"
            >
              <span className="font-medium text-white">{g.name}</span>
              <button
                type="button"
                onClick={() => onToggleGame(g.gameId, !g.enabled)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                  g.enabled
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-[#94a3b8]'
                }`}
              >
                {g.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
        >
          Save Global Settings
        </button>
      </div>

      {/* Audit History */}
      <div className="p-5 rounded-xl bg-[#111827] border border-white/10">
        <h3 className="text-sm font-semibold text-white mb-3">Activity &amp; Audit History</h3>
        {auditLog.length === 0 ? (
          <div className="text-xs text-[#64748b]">No audit entries yet.</div>
        ) : (
          <div className="overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[#64748b] border-b border-white/10">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Target</th>
                  <th className="py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLog.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2 pr-4 font-mono text-[11px] text-[#94a3b8]">
                      {e.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2 pr-4 text-[#cbd5e1]">{e.actor}</td>
                    <td className="py-2 pr-4 text-white">{e.action}</td>
                    <td className="py-2 pr-4 font-mono text-[11px] text-[#c4b5fd]">{e.target}</td>
                    <td className="py-2 text-[#94a3b8]">{e.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </form>
  );
}
