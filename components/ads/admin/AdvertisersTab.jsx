'use client';

import React, { useState } from 'react';

export default function AdvertisersTab({ advertisers = [], onCreate, onUpdate }) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    contactName: '',
    contactEmail: '',
    notes: '',
  });

  const filtered = advertisers.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    (a.contactEmail || '').toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', contactName: '', contactEmail: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (adv) => {
    setEditingId(adv.id);
    setForm({
      name: adv.name,
      contactName: adv.contactName || '',
      contactEmail: adv.contactEmail || '',
      notes: adv.notes || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = editingId
      ? await onUpdate({ ...form, id: editingId })
      : await onCreate(form);
    if (ok) {
      setShowForm(false);
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Advertisers Directory</h3>
          <p className="text-xs text-[#64748b]">
            Manage direct-sold sponsors and link them to Direct Campaigns.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search advertisers..."
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white placeholder-[#64748b] w-52"
          />
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
          >
            + Add Advertiser
          </button>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-xl bg-[#111827] border border-[#8b5cf6]/40 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Advertiser / Brand Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Contact Person</label>
              <input
                type="text"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-[#94a3b8] mb-1">Internal Notes</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-xs text-[#94a3b8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
            >
              {editingId ? 'Save Advertiser' : 'Create Advertiser'}
            </button>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#111827] border border-dashed border-white/10 text-center">
          <div className="text-xs font-medium text-[#94a3b8]">No advertisers added yet</div>
          <div className="text-[11px] text-[#64748b] mt-1">
            Add an advertiser to track direct sponsorship deals and payment totals.
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
          <table className="ga-mobile-table w-full text-left text-xs">
            <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Advertiser</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Campaigns</th>
                <th className="px-4 py-3">Contracted / Received</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td data-label="Advertiser" className="px-4 py-3 font-semibold text-white">{a.name}</td>
                  <td data-label="Contact" className="px-4 py-3 text-[#94a3b8]">
                    {a.contactName || '—'} {a.contactEmail ? `(${a.contactEmail})` : ''}
                  </td>
                  <td data-label="Campaigns" className="px-4 py-3 font-mono text-white">{a.campaignCount || 0}</td>
                  <td data-label="Contracted / Received" className="px-4 py-3 font-mono text-[#cbd5e1]">
                    {a.contractedTotal || 0} / {a.collectedTotal || 0}
                  </td>
                  <td data-label="Status" className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-[#cbd5e1]">
                      {a.status}
                    </span>
                  </td>
                  <td data-label="Actions" className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="text-[#a78bfa] hover:underline"
                    >
                      Edit
                    </button>
                    {a.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => setConfirmArchiveId(a.id)}
                        className="text-amber-300 hover:underline"
                      >
                        Archive
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmArchiveId && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between">
          <span className="text-xs text-amber-200">Archive this advertiser?</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmArchiveId(null)}
              className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await onUpdate({ id: confirmArchiveId, status: 'archived' });
                setConfirmArchiveId(null);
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
