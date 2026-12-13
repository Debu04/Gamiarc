'use client';

import React, { useMemo, useState } from 'react';

export default function CreativesTab({
  creatives = [],
  advertisers = [],
  onCreate,
  onArchive,
}) {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('approved');
  const [confirmArchive, setConfirmArchive] = useState(null);
  const [form, setForm] = useState({
    filename: '',
    advertiser: '',
    format: 'webp',
    width: 160,
    height: 600,
    imageUrl: '',
    destinationUrl: '/games',
    altText: 'Sponsored Advertisement',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return creatives.filter((cr) => {
      if (statusFilter !== 'all' && cr.status !== statusFilter) return false;
      if (!q) return true;
      return (
        cr.filename.toLowerCase().includes(q) ||
        (cr.advertiser || '').toLowerCase().includes(q)
      );
    });
  }, [creatives, search, statusFilter]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['png', 'webp', 'jpg', 'jpeg', 'gif'].includes(ext || '')) return;
    if (file.size > 1_500_000) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({
          ...f,
          filename: f.filename || file.name,
          format: ext,
          imageUrl: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onCreate(form);
    if (ok) {
      setShowForm(false);
      setForm({
        filename: '',
        advertiser: '',
        format: 'webp',
        width: 160,
        height: 600,
        imageUrl: '',
        destinationUrl: '/games',
        altText: 'Sponsored Advertisement',
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Creative Library</h3>
          <p className="text-xs text-[#64748b]">
            Shared raster image creatives (PNG, WEBP, JPG, GIF). HTML/JS execution is strictly blocked.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white self-start"
        >
          {showForm ? 'Close' : '+ Upload Creative'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search creatives or advertiser..."
          className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white w-60"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
        >
          <option value="approved">Approved</option>
          <option value="archived">Archived</option>
          <option value="all">All</option>
        </select>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-xl bg-[#111827] border border-[#8b5cf6]/40 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Creative Name *</label>
              <input
                required
                type="text"
                value={form.filename}
                onChange={(e) => setForm({ ...form, filename: e.target.value })}
                placeholder="sponsor-rail.webp"
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Advertiser</label>
              <input
                type="text"
                list="adv-list"
                value={form.advertiser}
                onChange={(e) => setForm({ ...form, advertiser: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
              <datalist id="adv-list">
                {advertisers.map((a) => (
                  <option key={a.id} value={a.name} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Width</label>
                <input
                  type="number"
                  value={form.width}
                  onChange={(e) => setForm({ ...form, width: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Height</label>
                <input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Upload Image (≤1.5 MB)</label>
              <input
                type="file"
                accept="image/png,image/webp,image/jpeg,image/gif"
                onChange={handleFileUpload}
                className="text-xs text-[#94a3b8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Or Image URL (https:// or /)</label>
              <input
                type="text"
                value={form.imageUrl.startsWith('data:') ? '(Uploaded Image)' : form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
            >
              Save Creative
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#111827] border border-dashed border-white/10 text-center text-xs text-[#94a3b8]">
          No creatives found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cr) => (
            <div key={cr.id} className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-3">
              <div className="h-28 rounded-lg bg-[#0b0f1a] border border-white/10 overflow-hidden flex items-center justify-center">
                <img
                  src={cr.imageUrl}
                  alt={cr.altText || cr.filename}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="text-xs">
                <div className="font-semibold text-white truncate">{cr.filename}</div>
                <div className="text-[11px] text-[#64748b]">
                  {cr.advertiser ? `${cr.advertiser} · ` : ''}{cr.width}×{cr.height} · {cr.format.toUpperCase()}
                </div>
                <div className="text-[11px] text-[#94a3b8] mt-0.5">
                  Used in {cr.campaignCount || 0} campaign(s) · Uploaded {cr.createdAt?.slice(0, 10)}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                <span className="text-[11px] text-emerald-400">{cr.status}</span>
                {cr.status !== 'archived' && (
                  <button
                    type="button"
                    onClick={() => setConfirmArchive(cr)}
                    className="text-amber-300 hover:underline text-[11px]"
                  >
                    Archive
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmArchive && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between gap-3">
          <span className="text-xs text-amber-200">
            {confirmArchive.activeCampaignCount > 0
              ? `Warning: "${confirmArchive.filename}" is currently used by ${confirmArchive.activeCampaignCount} active campaign(s). Archive anyway?`
              : `Archive "${confirmArchive.filename}"?`}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmArchive(null)}
              className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await onArchive(confirmArchive.id);
                setConfirmArchive(null);
              }}
              className="px-3 py-1 rounded-lg bg-amber-600 text-xs font-semibold text-white"
            >
              Confirm Archive
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
