'use client';

import React, { useCallback, useEffect, useState } from 'react';
import UsersTab from '../admin/UsersTab';
import OverviewTab from './admin/OverviewTab';
import PlacementsTab from './admin/PlacementsTab';
import CampaignsTab from './admin/CampaignsTab';
import AdvertisersTab from './admin/AdvertisersTab';
import ProvidersTab from './admin/ProvidersTab';
import CreativesTab from './admin/CreativesTab';
import AnalyticsTab from './admin/AnalyticsTab';
import SettingsTab from './admin/SettingsTab';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'placements', label: 'Game Ads', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z' },
  { id: 'campaigns', label: 'Campaigns', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
  { id: 'advertisers', label: 'Advertisers', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { id: 'providers', label: 'Ad Providers', icon: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9' },
  { id: 'creatives', label: 'Creative Library', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { id: 'reports', label: 'Reports', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { id: 'users', label: 'Users', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M17 3a4 4 0 0 1 0 8' },
  { id: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
];

export default function AdminAdManagerPanel({ embedded = false }) {
  const [activeNav, setActiveNav] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigateTo = (id) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const [feedback, setFeedback] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  const [overview, setOverview] = useState(null);
  const [stats, setStats] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [upcomingOrExpiring, setUpcomingOrExpiring] = useState([]);
  const [providers, setProviders] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [settings, setSettings] = useState(null);
  const [games, setGames] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [advertisers, setAdvertisers] = useState([]);
  const [creatives, setCreatives] = useState([]);

  const notify = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadAllAdminData = useCallback(async (from = '', to = '') => {
    setDataLoading(true);
    try {
      const qs =
        from || to
          ? `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
          : '';
      const [ovRes, plRes, cmpRes, advRes, crRes] = await Promise.all([
        fetch(`/api/admin/ads/overview${qs}`),
        fetch('/api/admin/ads/placements'),
        fetch('/api/admin/ads/campaigns'),
        fetch('/api/admin/ads/advertisers'),
        fetch('/api/admin/ads/creatives'),
      ]);

      const [ov, pl, cmp, adv, cr] = await Promise.all([
        ovRes.json(),
        plRes.json(),
        cmpRes.json(),
        advRes.json(),
        crRes.json(),
      ]);

      if (!ovRes.ok || !plRes.ok) {
        notify('error', ov.error || pl.error || `Admin API error (${ovRes.status})`);
      }

      setOverview(ov.overview || null);
      setStats(ov.stats || null);
      setWarnings(ov.warnings || []);
      setUpcomingOrExpiring(ov.upcomingOrExpiringCampaigns || []);
      setProviders(ov.providers || []);
      setAuditLog(ov.auditLog || []);
      setSettings(pl.settings || ov.settings || null);
      setGames(pl.games || []);
      setPlacements(pl.placements || []);
      setCampaigns(cmp.campaigns || []);
      setAdvertisers(adv.advertisers || []);
      setCreatives(cr.creatives || []);
    } catch {
      notify('error', 'Failed to load Ad Manager data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleUpdatePlacement = async (payload) => {
    const res = await fetch('/api/admin/ads/placements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to update placement.');
      return false;
    }
    notify('success', 'Placement configuration saved.');
    await loadAllAdminData();
    window.dispatchEvent(new Event('gamiarc-ad-config-updated'));
    return true;
  };

  const handleSaveSettings = async (nextSettings) => {
    const res = await fetch('/api/admin/ads/placements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: nextSettings }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to save settings.');
      return false;
    }
    notify('success', 'Settings updated.');
    await loadAllAdminData();
    window.dispatchEvent(new Event('gamiarc-ad-config-updated'));
    return true;
  };

  const handleCreateCampaign = async (payload) => {
    const res = await fetch('/api/admin/ads/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to create campaign.');
      return false;
    }
    notify('success', 'Campaign saved.');
    await loadAllAdminData();
    window.dispatchEvent(new Event('gamiarc-ad-config-updated'));
    return true;
  };

  const handleUpdateCampaign = async (payload) => {
    const res = await fetch('/api/admin/ads/campaigns', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to update campaign.');
      return false;
    }
    notify('success', 'Campaign updated.');
    await loadAllAdminData();
    window.dispatchEvent(new Event('gamiarc-ad-config-updated'));
    return true;
  };

  const handleCreateAdvertiser = async (payload) => {
    const res = await fetch('/api/admin/ads/advertisers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to create advertiser.');
      return false;
    }
    notify('success', 'Advertiser added.');
    await loadAllAdminData();
    return true;
  };

  const handleUpdateAdvertiser = async (payload) => {
    const res = await fetch('/api/admin/ads/advertisers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to update advertiser.');
      return false;
    }
    notify('success', 'Advertiser updated.');
    await loadAllAdminData();
    return true;
  };

  const handleConfigureProvider = async (payload) => {
    const res = await fetch('/api/admin/ads/providers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to update provider.');
      return false;
    }
    notify('success', 'Provider configuration updated.');
    await loadAllAdminData();
    window.dispatchEvent(new Event('gamiarc-ad-config-updated'));
    return true;
  };

  const handleCreateCreative = async (payload) => {
    const res = await fetch('/api/admin/ads/creatives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify('error', json.error || 'Failed to save creative.');
      return null;
    }
    notify('success', 'Creative saved to library.');
    await loadAllAdminData();
    return json.creative;
  };

  const handleArchiveCreative = async (id) => {
    const res = await fetch('/api/admin/ads/creatives', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'archived' }),
    });
    if (!res.ok) {
      notify('error', 'Failed to archive creative.');
      return;
    }
    notify('success', 'Creative archived.');
    await loadAllAdminData();
  };

  const descriptions = {
    overview: 'Monitor advertising performance, revenue and inventory across GamiArc.',
    placements: 'Manage the existing desktop and mobile ad spaces for each game.',
    campaigns: 'Create and manage direct advertising campaigns, creatives and schedules.',
    advertisers: 'Manage your advertiser records and campaign relationships.',
    creatives: 'Organize banner images and existing advertising creative assets.',
    providers: 'Configure your advertising networks and check delivery and reporting status.',
    reports: 'Review provider-reported earnings and direct campaign activity.',
    users: 'Find player accounts and manage access across devices.',
    settings: 'Manage global delivery modes, game defaults and advertising configuration.',
  };
  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeNav)?.label || 'Overview';

  return (
    <section className="ga-shell" aria-label="GamiArc Ad Manager">
      <aside className={'ga-sidebar' + (mobileMenuOpen ? ' ga-menu-open' : '')} onKeyDown={e => { if (e.key === 'Escape') setMobileMenuOpen(false); }}>
        <div className="ga-brand-row">
        <div className="ga-brand">
          <img src="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp" alt="" />
          <div><strong>GamiArc</strong><small>Admin Center</small></div>
        </div>
        <button type="button" className="ga-mobile-menu" aria-expanded={mobileMenuOpen}
          aria-controls="ga-dashboard-navigation" onClick={() => setMobileMenuOpen(open => !open)}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {mobileMenuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
          <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
        </div>
        <div className="ga-nav-label">Management</div>
        <nav id="ga-dashboard-navigation" className="ga-nav" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} type="button" aria-current={activeNav === item.id ? 'page' : undefined}
              onClick={() => navigateTo(item.id)}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={item.icon} />
              </svg>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="ga-sidebar-footer">
          <span>GamiArc administration</span>
          <a href="/">← View website</a>
        </div>
      </aside>
      <div className="ga-work">
        <header className="ga-topbar">
          <div className="ga-crumb">Admin Center / <strong>{currentNavLabel}</strong></div>
          <div className="ga-actions">
            <button type="button" className="ga-pill ga-test" onClick={async () => {
              const response = await fetch('/api/admin/ads/auth', { method: 'DELETE' });
              if (response.ok) window.location.reload();
              else window.alert('Sign out failed. Please retry.');
            }}>Sign out</button>
            {activeNav !== 'users' && <>
            <span className="ga-pill">{dataLoading ? 'Loading data' : 'Current data'}</span>
            <span className="ga-pill">Mode: {settings?.globalMode || 'Unknown'}</span>
            <button type="button" className="ga-button" disabled={dataLoading} onClick={() => loadAllAdminData()}>
              {dataLoading ? 'Refreshing…' : 'Refresh'}
            </button>
            </>}
            <a className="ga-button" href="/">View website ↗</a>
          </div>
        </header>
        <div className="ga-body">
          <div className="ga-heading">
            <div><h1>{currentNavLabel}</h1><p>{descriptions[activeNav]}</p></div>
          </div>
          {feedback && (
            <div role={feedback.type === 'error' ? 'alert' : 'status'} className={'ga-feedback ' + feedback.type}>{feedback.text}</div>
          )}
          <div className="ga-content" aria-busy={dataLoading}>
            {activeNav === 'overview' && (
              <div className="ga-quick" aria-label="Quick actions">
                <button type="button" onClick={() => navigateTo('placements')}>Manage game ads →</button>
                <button type="button" onClick={() => navigateTo('campaigns')}>View campaigns</button>
                <button type="button" onClick={() => navigateTo('providers')}>Ad providers</button>
              </div>
            )}

            {activeNav === 'users' ? <UsersTab /> : dataLoading && !overview ? (
              <div className="text-xs text-[#94a3b8]">Loading Ad Manager...</div>
            ) : (
              <>
                {activeNav === 'overview' && (
                  <OverviewTab
                    overview={overview}
                    stats={stats}
                    providers={providers}
                    upcomingOrExpiringCampaigns={upcomingOrExpiring}
                    warnings={warnings}
                    auditLog={auditLog}
                    onNavigate={navigateTo}
                    onFilterDateRange={loadAllAdminData}
                  />
                )}
                {activeNav === 'placements' && (
                  <PlacementsTab
                    placements={placements}
                    games={games}
                    campaigns={campaigns}
                    creatives={creatives}
                    providers={providers}
                    onUpdatePlacement={handleUpdatePlacement}
                  />
                )}
                {activeNav === 'campaigns' && (
                  <CampaignsTab
                    campaigns={campaigns}
                    creatives={creatives}
                    advertisers={advertisers}
                    games={games}
                    placements={placements}
                    currency={settings?.reportingCurrency || 'INR'}
                    onCreate={handleCreateCampaign}
                    onUpdate={handleUpdateCampaign}
                    onCreateCreative={handleCreateCreative}
                  />
                )}
                {activeNav === 'advertisers' && (
                  <AdvertisersTab
                    advertisers={advertisers}
                    onCreate={handleCreateAdvertiser}
                    onUpdate={handleUpdateAdvertiser}
                  />
                )}
                {activeNav === 'providers' && (
                  <ProvidersTab
                    providers={providers}
                    onConfigureProvider={handleConfigureProvider}
                  />
                )}
                {activeNav === 'creatives' && (
                  <CreativesTab
                    creatives={creatives}
                    advertisers={advertisers}
                    onCreate={handleCreateCreative}
                    onArchive={handleArchiveCreative}
                  />
                )}
                {activeNav === 'reports' && (
                  <AnalyticsTab
                    overview={overview}
                    games={overview?.gameBreakdown || []}
                    campaigns={campaigns}
                    onRefreshRange={loadAllAdminData}
                  />
                )}
                {activeNav === 'settings' && (
                  <SettingsTab
                    settings={settings}
                    games={games}
                    auditLog={auditLog}
                    onSaveSettings={handleSaveSettings}
                    onToggleGame={(gameId, gameEnabled) =>
                      handleUpdatePlacement({ gameId, gameEnabled })
                    }
                  />
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
