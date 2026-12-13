'use client';

import React, { useState } from 'react';
import AdminAdManagerPanel from '../ads/AdminAdManagerPanel';
import { GAMES } from '../../lib/games';

const ADMIN_FUNCTIONS = [
  {
    id: 'ad-manager',
    label: 'Ad Manager',
    desc: 'Placements, Direct Campaigns, AdSense & Analytics',
  },
  {
    id: 'platform-games',
    label: 'Games Registry',
    desc: 'Published & upcoming GamiArc titles',
  },
  {
    id: 'database',
    label: 'Hostinger MySQL',
    desc: 'Schema scripts & persistence status',
  },
  {
    id: 'security',
    label: 'Security & Gateway',
    desc: 'Auth status & production checklist',
  },
];

export default function AdminCenterShell() {
  const [activeFunction, setActiveFunction] = useState('ad-manager');

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Admin Center Header */}
      <header className="p-5 sm:p-6 rounded-2xl bg-[#0b0f1a] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-[#a78bfa]">
            GamiArc Administration
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-0.5">
            Admin Center
          </h1>
          <p className="text-xs text-[#94a3b8] mt-0.5">
            Select an administrative function below.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-semibold text-amber-300 self-start sm:self-center">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          Local Testing Mode (Login Gate Removed)
        </span>
      </header>

      {/* Admin Center Function Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ADMIN_FUNCTIONS.map((fn) => {
          const active = activeFunction === fn.id;
          return (
            <button
              key={fn.id}
              type="button"
              onClick={() => setActiveFunction(fn.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-[#8b5cf6]/15 border-[#8b5cf6]/50 text-white'
                  : 'bg-[#0b0f1a] border-white/10 text-[#94a3b8] hover:border-white/25 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-white">{fn.label}</div>
              <div className="text-[11px] text-[#64748b] mt-1">{fn.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Active Function View */}
      {activeFunction === 'ad-manager' && <AdminAdManagerPanel embedded />}

      {activeFunction === 'platform-games' && (
        <section className="p-6 rounded-2xl bg-[#0b0f1a] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Games Registry ({GAMES.length})</h2>
              <p className="text-xs text-[#94a3b8]">
                Games registered in lib/games.js are automatically indexed by the Ad Placement Registry.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0e1526] text-[#94a3b8] uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Game</th>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {GAMES.map((g) => (
                  <tr key={g.id}>
                    <td className="px-4 py-3 font-semibold text-white">{g.name}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#c4b5fd]">{g.id}</td>
                    <td className="px-4 py-3 text-[#94a3b8]">{g.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          g.status === 'published'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-white/5 text-[#94a3b8]'
                        }`}
                      >
                        {g.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#94a3b8]">{g.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeFunction === 'database' && (
        <section className="p-6 rounded-2xl bg-[#0b0f1a] border border-white/10 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Hostinger MySQL &amp; Persistence</h2>
            <p className="text-xs text-[#94a3b8] mt-1">
              Separate SQL scripts are ready in <code className="text-[#c4b5fd]">docs/mysql/</code> for Hostinger phpMyAdmin.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
              <div className="font-mono font-bold text-[#c4b5fd]">01_create_tables.sql</div>
              <p className="text-[#94a3b8] mt-1">
                Creates all 9 InnoDB tables (settings, providers, placements, creatives, campaigns, targets, events, imports, audit log).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
              <div className="font-mono font-bold text-[#c4b5fd]">02_indexes.sql</div>
              <p className="text-[#94a3b8] mt-1">
                Adds composite indexes for fast game, campaign, and date-range reporting queries.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#111827] border border-white/10">
              <div className="font-mono font-bold text-[#c4b5fd]">03_seed_games_and_placements.sql</div>
              <p className="text-[#94a3b8] mt-1">
                Seeds default disabled/INR settings, provider entries, and all initial game placements.
              </p>
            </div>
          </div>
        </section>
      )}

      {activeFunction === 'security' && (
        <section className="p-6 rounded-2xl bg-[#0b0f1a] border border-white/10 space-y-4">
          <h2 className="text-base font-bold text-white">Security &amp; Production Checklist</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white">Local Mode (Current)</div>
              <div className="text-[#94a3b8]">
                Admin Center UI login gate is removed for local testing and inspection. API routes bypass auth in{' '}
                <code className="font-mono">NODE_ENV !== &apos;production&apos;</code>.
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white">Before Production</div>
              <div className="text-[#94a3b8]">
                Restore the login gate in <code className="font-mono">AdminCenterShell.jsx</code> and set{' '}
                <code className="font-mono">GAMIARC_ADMIN_SECRET</code> +{' '}
                <code className="font-mono">GAMIARC_ADMIN_PASSWORD</code> on Hostinger.
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
