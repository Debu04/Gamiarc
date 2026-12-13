'use client';

import React, { useState } from 'react';

export default function ProvidersTab({ providers = [], onConfigureProvider }) {
  const [configuringId, setConfiguringId] = useState(null);
  const [pubDraft, setPubDraft] = useState('');
  const [responsiveDraft, setResponsiveDraft] = useState(true);
  const [gamDraft, setGamDraft] = useState('');
  const [confirmDisconnectId, setConfirmDisconnectId] = useState(null);

  const openConfig = (p) => {
    setConfiguringId(p.providerId);
    setPubDraft('');
    setResponsiveDraft(true);
    setGamDraft('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!configuringId) return;
    const ok = await onConfigureProvider({
      providerId: configuringId,
      publisherId: pubDraft,
      responsive: responsiveDraft,
      networkCode: gamDraft,
    });
    if (ok) setConfiguringId(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-white">Ad Providers &amp; Network Adapters</h3>
        <p className="text-xs text-[#64748b]">
          Delivery integration and reporting authorization are tracked separately. Configuring a Publisher ID does not mean the site is approved or serving ads.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {providers.map((p) => (
          <div
            key={p.providerId}
            className="p-5 rounded-xl bg-[#111827] border border-white/10 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#8b5cf6]/15 border border-[#8b5cf6]/30 flex items-center justify-center text-xs font-bold text-[#c4b5fd]">
                    {p.providerId === 'direct' ? 'GA' : p.providerId === 'adsense' ? 'G$' : 'AM'}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{p.name}</div>
                    <div className="text-[11px] font-mono text-[#64748b]">{p.accountRef || 'No ID configured'}</div>
                  </div>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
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

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-[#0b0f1a] border border-white/10">
                  <div className="text-[#64748b]">Configured Units</div>
                  <div className="text-white font-bold mt-0.5">{p.configuredUnitsCount ?? 0}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0b0f1a] border border-white/10">
                  <div className="text-[#64748b]">Last Report Sync</div>
                  <div className="text-white font-bold mt-0.5">
                    {p.lastSyncAt ? p.lastSyncAt.slice(0, 10) : 'Never'}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0b0f1a] border border-white/10">
                  <div className="text-[#64748b]">Delivery</div>
                  <div className="text-[#cbd5e1] mt-0.5">{p.deliveryStatus}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0b0f1a] border border-white/10">
                  <div className="text-[#64748b]">Reporting</div>
                  <div className="text-[#cbd5e1] mt-0.5">{p.reportingStatus}</div>
                </div>
              </div>

              {p.error && (
                <div className="p-2.5 rounded-lg bg-amber-950/25 border border-amber-500/25 text-[11px] text-amber-200">
                  {p.error}
                </div>
              )}
            </div>

            {p.providerId !== 'direct' && (
              <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => openConfig(p)}
                  className="flex-1 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
                >
                  {p.accountRef ? 'Edit' : 'Configure'}
                </button>
                {p.accountRef && (
                  <button
                    type="button"
                    onClick={() => setConfirmDisconnectId(p.providerId)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-red-300"
                  >
                    Disconnect
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {configuringId && (
        <form
          onSubmit={handleSave}
          className="p-5 rounded-xl bg-[#111827] border border-[#8b5cf6]/40 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white">
              Configure {configuringId === 'adsense' ? 'Google AdSense' : 'Google Ad Manager'}
            </h4>
            <button
              type="button"
              onClick={() => setConfiguringId(null)}
              className="text-xs text-[#94a3b8]"
            >
              Cancel
            </button>
          </div>

          {configuringId === 'adsense' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">
                  AdSense Publisher ID (ca-pub-xxxxxxxxxxxxxxxx)
                </label>
                <input
                  type="text"
                  required
                  value={pubDraft}
                  onChange={(e) => setPubDraft(e.target.value)}
                  placeholder="ca-pub-1234567890123456"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#cbd5e1] pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={responsiveDraft}
                  onChange={(e) => setResponsiveDraft(e.target.checked)}
                />
                Allow responsive AdSense formats (recommended)
              </label>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">
                Google Ad Manager Network Code
              </label>
              <input
                type="text"
                required
                value={gamDraft}
                onChange={(e) => setGamDraft(e.target.value)}
                placeholder="e.g. 21783347309"
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white font-mono"
              />
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
            >
              Save Provider Settings
            </button>
          </div>
        </form>
      )}

      {confirmDisconnectId && (
        <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/40 flex items-center justify-between">
          <span className="text-xs text-red-200">
            Disconnect {confirmDisconnectId} delivery configuration?
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmDisconnectId(null)}
              className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await onConfigureProvider({ providerId: confirmDisconnectId, disconnect: true });
                setConfirmDisconnectId(null);
              }}
              className="px-3 py-1 rounded-lg bg-red-600 text-xs font-semibold text-white"
            >
              Confirm Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
