'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { readWebpUpload } from '../../../lib/ads/adImagePolicy';

const EMPTY_WIZARD = {
  name: '',
  advertiserId: '',
  advertiser: '',
  internalNotes: '',
  status: 'draft',
  targetGames: [],
  targetPlacements: [],
  creativeId: '',
  mobileCreativeId: '',
  destinationUrl: '/games',
  altText: 'Sponsored Advertisement',
  startDate: new Date().toISOString().slice(0, 10),
  startTime: '00:00',
  endDate: '',
  endTime: '23:59',
  timezone: 'Asia/Kolkata',
  dailyImpressionCap: 0,
  maxClicks: 0,
  priority: 10,
  commercialModel: 'fixed',
  contractedAmount: 0,
  invoicedAmount: 0,
  collectedAmount: 0,
};

const STEPS = [
  { id: 1, title: 'A. Details' },
  { id: 2, title: 'B. Placements' },
  { id: 3, title: 'C. Creative' },
  { id: 4, title: 'D. Schedule' },
  { id: 5, title: 'E. Pricing' },
  { id: 6, title: 'F. Review' },
];

export default function CampaignsTab({
  campaigns = [],
  creatives = [],
  advertisers = [],
  games = [],
  placements = [],
  currency = 'INR',
  onCreate,
  onUpdate,
  onCreateCreative,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [advertiserFilter, setAdvertiserFilter] = useState('all');
  const [gameFilter, setGameFilter] = useState('all');

  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_WIZARD);
  const [viewingCampaign, setViewingCampaign] = useState(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState(null);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 900px)').matches) return;
    const target = confirmArchiveId ? '.ga-campaign-confirm' : viewingCampaign ? '.ga-campaign-detail' : wizardOpen ? '.ga-campaign-wizard' : null;
    if (target) document.querySelector(target)?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, [wizardOpen, viewingCampaign, confirmArchiveId]);

  // Inline creative upload inside Step C
  const [uploadName, setUploadName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadDimensions, setUploadDimensions] = useState({ width: 160, height: 600 });
  const uploadRequest = useRef(0);
  const [uploadDataUrl, setUploadDataUrl] = useState('');

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (
        advertiserFilter !== 'all' &&
        c.advertiser.toLowerCase() !== advertiserFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        gameFilter !== 'all' &&
        !c.targetGames?.includes('all') &&
        !c.targetGames?.includes(gameFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [campaigns, statusFilter, advertiserFilter, gameFilter]);

  const clearUpload = () => { uploadRequest.current += 1; setUploadName(''); setUploadDataUrl(''); setUploadError(''); };

  const openCreate = () => {
    clearUpload();
    setEditingId(null);
    setForm(EMPTY_WIZARD);
    setStep(1);
    setWizardOpen(true);
  };

  const openEdit = (cmp) => {
    clearUpload();
    setEditingId(cmp.id);
    setForm({
      ...EMPTY_WIZARD,
      ...cmp,
      targetGames: cmp.targetGames?.includes('all') ? [] : cmp.targetGames || [],
      targetPlacements: cmp.targetPlacements || [],
    });
    setStep(1);
    setWizardOpen(true);
  };

  const toggleGameTarget = (gameId) => {
    setForm((prev) => {
      const exists = prev.targetGames.includes(gameId);
      const nextGames = exists
        ? prev.targetGames.filter((g) => g !== gameId)
        : [...prev.targetGames, gameId];
      const validPlacementIds = placements
        .filter((p) => nextGames.includes(p.gameId))
        .map((p) => p.placementId);
      return {
        ...prev,
        targetGames: nextGames,
        targetPlacements: prev.targetPlacements.filter((pid) =>
          validPlacementIds.includes(pid)
        ),
      };
    });
  };

  const togglePlacementTarget = (placementId) => {
    setForm((prev) => {
      const exists = prev.targetPlacements.includes(placementId);
      return {
        ...prev,
        targetPlacements: exists
          ? prev.targetPlacements.filter((id) => id !== placementId)
          : [...prev.targetPlacements, placementId],
      };
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const request = ++uploadRequest.current;
    e.target.value = '';
    setUploadName('');
    setUploadDataUrl('');
    setUploadError('Checking WebP image…');
    try {
      const { dataUrl, width, height } = await readWebpUpload(file);
      if (request !== uploadRequest.current) return;
      setUploadName(file.name);
      setUploadDataUrl(dataUrl);
      setUploadDimensions({ width, height });
      setUploadError('');
    } catch (error) {
      if (request === uploadRequest.current) setUploadError(error.message || 'Unable to read the WebP image.');
    }
  };

  const handleSaveInlineCreative = async () => {
    if (!uploadDataUrl || !uploadName || uploadError) return;
    const created = await onCreateCreative?.({
      filename: uploadName,
      advertiser: form.advertiser,
      format: 'webp',
      width: uploadDimensions.width,
      height: uploadDimensions.height,
      imageUrl: uploadDataUrl,
      destinationUrl: form.destinationUrl || '/games',
      altText: form.altText || 'Sponsored Advertisement',
    });
    if (created?.id) {
      setForm((f) => ({ ...f, creativeId: created.id }));
      setUploadName('');
      setUploadDataUrl('');
    }
  };

  // Conflict check for Step D
  const scheduleConflicts = useMemo(() => {
    const candStart = form.startDate || '0000-01-01';
    const candEnd = form.endDate || '9999-12-31';
    return campaigns.filter((c) => {
      if (editingId && c.id === editingId) return false;
      if (c.status !== 'active' && c.status !== 'scheduled') return false;
      const exStart = c.startDate || '0000-01-01';
      const exEnd = c.endDate || '9999-12-31';
      if (!(candStart <= exEnd && exStart <= candEnd)) return false;
      if (form.targetPlacements.length > 0 && c.targetPlacements?.length > 0) {
        return form.targetPlacements.some((p) => c.targetPlacements.includes(p));
      }
      return false;
    });
  }, [campaigns, editingId, form.startDate, form.endDate, form.targetPlacements]);

  const handleFinalSubmit = async (activateNow) => {
    const payload = {
      ...form,
      status: activateNow ? 'active' : form.status,
      targetGames: form.targetGames.length > 0 ? form.targetGames : ['all'],
    };
    const ok = editingId
      ? await onUpdate({ ...payload, id: editingId })
      : await onCreate(payload);
    if (ok) {
      setWizardOpen(false);
      setEditingId(null);
    }
  };

  const eligiblePlacementsForSelectedGames = placements.filter((p) =>
    form.targetGames.includes(p.gameId)
  );
  const outstanding = Math.max(
    0,
    (Number(form.contractedAmount) || 0) - (Number(form.collectedAmount) || 0)
  );

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
          >
            <option value="all">All Statuses</option>
            {['draft', 'scheduled', 'active', 'paused', 'completed', 'archived'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={advertiserFilter}
            onChange={(e) => setAdvertiserFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
          >
            <option value="all">All Advertisers</option>
            {advertisers.map((a) => (
              <option key={a.id} value={a.name}>{a.name}</option>
            ))}
          </select>
          <select
            value={gameFilter}
            onChange={(e) => setGameFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
          >
            <option value="all">All Games</option>
            {games.map((g) => (
              <option key={g.gameId} value={g.gameId}>{g.name}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white self-start"
        >
          + Create Campaign
        </button>
      </div>

      {/* 6-Step Create / Edit Wizard */}
      {wizardOpen && (
        <div className="ga-campaign-wizard p-6 rounded-xl bg-[#111827] border border-[#8b5cf6]/45 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="text-sm font-bold text-white">
              {editingId ? 'Edit Direct Campaign' : 'Create Direct Campaign'}
            </h3>
            <button
              type="button"
              onClick={() => setWizardOpen(false)}
              className="text-xs text-[#94a3b8] hover:text-white"
            >
              Cancel ✕
            </button>
          </div>

          {/* Step Pills */}
          <div className="flex flex-wrap gap-2">
            {STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  step === s.id
                    ? 'bg-[#8b5cf6] border-[#8b5cf6] text-white'
                    : 'bg-[#0b0f1a] border-white/10 text-[#94a3b8]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          {/* Step A: Campaign Details */}
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Campaign Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Summer Tournament Promo"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Advertiser *</label>
                {advertisers.length > 0 ? (
                  <select
                    value={form.advertiserId}
                    onChange={(e) => {
                      const adv = advertisers.find((a) => a.id === e.target.value);
                      setForm({
                        ...form,
                        advertiserId: e.target.value,
                        advertiser: adv ? adv.name : form.advertiser,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white mb-2"
                  >
                    <option value="">Select from Advertisers or type below</option>
                    {advertisers.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                ) : null}
                <input
                  type="text"
                  value={form.advertiser}
                  onChange={(e) => setForm({ ...form, advertiser: e.target.value })}
                  placeholder="Advertiser / Sponsor Name"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                >
                  {['draft', 'scheduled', 'active', 'paused'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Internal Notes</label>
                <input
                  type="text"
                  value={form.internalNotes}
                  onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
            </div>
          )}

          {/* Step B: Select Existing Placements */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-white mb-2">1. Select Target Games</div>
                <div className="flex flex-wrap gap-2">
                  {games.map((g) => {
                    const selected = form.targetGames.includes(g.gameId);
                    return (
                      <button
                        key={g.gameId}
                        type="button"
                        onClick={() => toggleGameTarget(g.gameId)}
                        className={`px-3 py-1.5 rounded-lg text-xs border ${
                          selected
                            ? 'bg-[#8b5cf6]/20 border-[#8b5cf6] text-white'
                            : 'bg-[#0b0f1a] border-white/10 text-[#94a3b8]'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {eligiblePlacementsForSelectedGames.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-white mb-2">
                    2. Select Specific Existing Placements ({form.targetPlacements.length} selected)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {eligiblePlacementsForSelectedGames.map((pl) => {
                      const checked = form.targetPlacements.includes(pl.placementId);
                      return (
                        <label
                          key={pl.placementId}
                          className={`p-3 rounded-lg border text-xs flex items-center justify-between cursor-pointer ${
                            checked
                              ? 'bg-[#8b5cf6]/15 border-[#8b5cf6]/50 text-white'
                              : 'bg-[#0b0f1a] border-white/10 text-[#cbd5e1]'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">{pl.name}</div>
                            <div className="text-[10px] font-mono text-[#64748b]">
                              {pl.devices.join(', ')} · {pl.formatLabel}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePlacementTarget(pl.placementId)}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step C: Creative */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">
                    Desktop Creative (from Library)
                  </label>
                  <select
                    value={form.creativeId}
                    onChange={(e) => setForm({ ...form, creativeId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  >
                    <option value="">Select creative...</option>
                    {creatives
                      .filter((c) => c.status !== 'archived')
                      .map((cr) => (
                        <option key={cr.id} value={cr.id}>
                          {cr.filename} ({cr.width}×{cr.height})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">
                    Mobile Creative Variant (Optional)
                  </label>
                  <select
                    value={form.mobileCreativeId}
                    onChange={(e) => setForm({ ...form, mobileCreativeId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  >
                    <option value="">Reuse primary creative</option>
                    {creatives
                      .filter((c) => c.status !== 'archived')
                      .map((cr) => (
                        <option key={cr.id} value={cr.id}>
                          {cr.filename} ({cr.width}×{cr.height})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">Destination URL *</label>
                  <input
                    type="text"
                    value={form.destinationUrl}
                    onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">Alt / Sponsored Label</label>
                  <input
                    type="text"
                    value={form.altText}
                    onChange={(e) => setForm({ ...form, altText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f1a] border border-white/10 space-y-2">
                <div className="text-xs font-semibold text-white">Or Upload New WebP Banner (max 1.5 MB)</div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept=".webp,image/webp"
                    onChange={handleFileChange}
                    className="text-xs text-[#94a3b8]"
                  />
                  {uploadError && <p role="alert" className="ga-size-warning">{uploadError}</p>}
                  {uploadDataUrl && !uploadError && (
                    <button
                      type="button"
                      onClick={handleSaveInlineCreative}
                      className="px-3 py-1.5 rounded-lg bg-[#8b5cf6] text-xs font-semibold text-white"
                    >
                      Save &amp; Attach ({uploadName})
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step D: Schedule & Delivery */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">Daily Imp Cap (0=∞)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.dailyImpressionCap}
                    onChange={(e) => setForm({ ...form, dailyImpressionCap: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#94a3b8] mb-1">Priority (1-100)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              {scheduleConflicts.length > 0 && (
                <div className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-500/40 text-xs text-amber-200">
                  Conflict Warning: {scheduleConflicts.length} active/scheduled campaign(s) overlap these placements &amp; dates ({scheduleConflicts.map((c) => c.name).join(', ')}). Priority rules will govern delivery.
                </div>
              )}
            </div>
          )}

          {/* Step E: Pricing & Payments */}
          {step === 5 && (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Pricing Model</label>
                <select
                  value={form.commercialModel}
                  onChange={(e) => setForm({ ...form, commercialModel: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                >
                  <option value="fixed">Fixed Sponsorship</option>
                  <option value="cpm">CPM</option>
                  <option value="cpc">CPC</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Agreed ({currency})</label>
                <input
                  type="number"
                  min={0}
                  value={form.contractedAmount}
                  onChange={(e) => setForm({ ...form, contractedAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Invoiced ({currency})</label>
                <input
                  type="number"
                  min={0}
                  value={form.invoicedAmount}
                  onChange={(e) => setForm({ ...form, invoicedAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Received ({currency})</label>
                <input
                  type="number"
                  min={0}
                  value={form.collectedAmount}
                  onChange={(e) => setForm({ ...form, collectedAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/15 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94a3b8] mb-1">Outstanding ({currency})</label>
                <div className="px-3 py-2 rounded-lg bg-[#0b0f1a] border border-white/10 text-xs font-mono text-amber-300">
                  {outstanding.toFixed(2)}
                </div>
              </div>
            </div>
          )}

          {/* Step F: Review & Activate */}
          {step === 6 && (
            <div className="p-4 rounded-xl bg-[#0b0f1a] border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div><span className="text-[#64748b]">Campaign:</span> <strong className="text-white">{form.name || '—'}</strong></div>
              <div><span className="text-[#64748b]">Advertiser:</span> <strong className="text-white">{form.advertiser || '—'}</strong></div>
              <div><span className="text-[#64748b]">Games:</span> {form.targetGames.length > 0 ? form.targetGames.join(', ') : 'All Games'}</div>
              <div><span className="text-[#64748b]">Placements:</span> {form.targetPlacements.length || 'All eligible'}</div>
              <div><span className="text-[#64748b]">Schedule:</span> {form.startDate} → {form.endDate || 'Ongoing'}</div>
              <div><span className="text-[#64748b]">Pricing:</span> {form.commercialModel.toUpperCase()} · {form.contractedAmount} {currency}</div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="px-3.5 py-1.5 rounded-lg bg-white/5 text-xs text-[#cbd5e1] disabled:opacity-40"
            >
              ← Previous
            </button>
            <div className="flex gap-2">
              {step < 6 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(6, s + 1))}
                  className="px-4 py-1.5 rounded-lg bg-[#8b5cf6] hover:bg-[#7c3aed] text-xs font-semibold text-white"
                >
                  Next →
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleFinalSubmit(false)}
                    className="px-4 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white"
                  >
                    Save as {form.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinalSubmit(true)}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                  >
                    Save &amp; Activate
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Campaign Cards */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filtered.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-[#111827] border border-white/10 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-[11px] text-[#64748b]">{c.advertiser}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-[#cbd5e1] uppercase">
                  {c.status}
                </span>
              </div>
              <div className="text-[11px] text-[#94a3b8]">
                {c.startDate} → {c.endDate || '∞'} · {c.contractedAmount} {currency} ({c.impressions || 0} imp)
              </div>
              <div className="ga-mobile-campaign-actions flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => setViewingCampaign(c)} className="px-2.5 py-1 rounded bg-white/5 text-[#94a3b8]">View</button>
                  <button type="button" onClick={() => onCreate({ ...c, id: undefined, name: c.name + ' (Copy)', status: 'draft' })} className="px-2.5 py-1 rounded bg-white/5 text-[#94a3b8]">Duplicate</button>
                <button type="button" onClick={() => openEdit(c)} className="px-2.5 py-1 rounded bg-[#8b5cf6]/20 text-[#c4b5fd] font-semibold">Edit</button>
                <button type="button" onClick={() => onUpdate({ id: c.id, status: c.status === 'active' ? 'paused' : 'active' })} className="px-2.5 py-1 rounded bg-white/5 text-emerald-300">{c.status === 'active' ? 'Pause' : 'Activate'}</button>
                {c.status !== 'archived' && <button type="button" onClick={() => setConfirmArchiveId(c.id)} className="px-2.5 py-1 rounded bg-white/5 text-amber-300">Archive</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Desktop Campaign Table */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-xl bg-[#111827] border border-dashed border-white/10 text-center">
          <div className="text-xs font-medium text-[#94a3b8]">No campaigns match the current filters</div>
        </div>
      ) : (
        <div className="hidden md:block rounded-xl bg-[#111827] border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0b0f1a] text-[#94a3b8] uppercase text-[10px] tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Model / Value</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Imp / Clicks</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="text-[11px] text-[#64748b]">{c.advertiser}</div>
                  </td>
                  <td className="px-4 py-3 text-[#94a3b8]">
                    {c.targetPlacements?.length
                      ? `${c.targetPlacements.length} placement(s)`
                      : (c.targetGames || ['all']).join(', ')}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#94a3b8]">
                    {c.startDate} → {c.endDate || '∞'}
                  </td>
                  <td className="px-4 py-3 text-[#cbd5e1]">
                    {c.commercialModel?.toUpperCase()} · {c.contractedAmount} {currency}
                    <div className="text-[10px] text-[#64748b]">
                      Received: {c.collectedAmount || 0} {currency}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-[#cbd5e1] uppercase">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-white">
                    {c.impressions || 0} / {c.clicks || 0}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewingCampaign(c)}
                      className="text-[#94a3b8] hover:text-white"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="text-[#a78bfa] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onCreate({ ...c, id: undefined, name: `${c.name} (Copy)`, status: 'draft' })
                      }
                      className="text-[#94a3b8] hover:text-white"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          id: c.id,
                          status: c.status === 'active' ? 'paused' : 'active',
                        })
                      }
                      className="text-emerald-400 hover:underline"
                    >
                      {c.status === 'active' ? 'Pause' : 'Activate'}
                    </button>
                    {c.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => setConfirmArchiveId(c.id)}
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

      {viewingCampaign && (
        <div className="ga-campaign-detail p-5 rounded-xl bg-[#111827] border border-white/15 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white">{viewingCampaign.name}</h4>
            <button
              type="button"
              onClick={() => setViewingCampaign(null)}
              className="text-[#94a3b8] hover:text-white"
            >
              Close ✕
            </button>
          </div>
          <div className="text-[#94a3b8]">
            Advertiser: <span className="text-white">{viewingCampaign.advertiser}</span> · Destination:{' '}
            <span className="font-mono text-[#c4b5fd]">{viewingCampaign.destinationUrl}</span>
          </div>
          {viewingCampaign.internalNotes && (
            <div className="text-[#94a3b8]">Notes: {viewingCampaign.internalNotes}</div>
          )}
        </div>
      )}

      {confirmArchiveId && (
        <div className="ga-campaign-confirm p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between">
          <span className="text-xs text-amber-200">Archive this campaign? Delivery will stop immediately.</span>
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
