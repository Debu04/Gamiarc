-- GamiArc Advertising Management Center — Relational Schema (PostgreSQL / MySQL compatible)
-- Current deployment uses the zero-dependency file store (.gamiarc-data/ads-db.json)
-- via lib/ads/server/adStore.js; apply this schema when upgrading to a managed SQL database.

CREATE TABLE IF NOT EXISTS ad_provider_connections (
  id VARCHAR(64) PRIMARY KEY,
  provider_type VARCHAR(32) NOT NULL, -- 'direct', 'adsense', 'gam'
  account_ref VARCHAR(128),
  state VARCHAR(32) NOT NULL DEFAULT 'not_configured',
  last_sync_at TIMESTAMP NULL,
  last_error TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_ad_placements (
  placement_id VARCHAR(128) PRIMARY KEY,
  game_id VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  position VARCHAR(32) NOT NULL, -- 'top', 'bottom', 'left-rail', 'right-rail'
  devices_json TEXT NOT NULL,
  format_id VARCHAR(64) NOT NULL,
  provider_unit_id VARCHAR(128),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  priority INT NOT NULL DEFAULT 1,
  fallback_position VARCHAR(32),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_placements_game ON game_ad_placements(game_id);

CREATE TABLE IF NOT EXISTS ad_creatives (
  id VARCHAR(64) PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(64) NOT NULL,
  width INT,
  height INT,
  image_url TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  alt_text VARCHAR(255),
  status VARCHAR(32) NOT NULL DEFAULT 'approved',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS direct_campaigns (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  advertiser VARCHAR(160) NOT NULL,
  advertiser_contact VARCHAR(160),
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  creative_id VARCHAR(64) REFERENCES ad_creatives(id),
  destination_url TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  priority INT NOT NULL DEFAULT 10,
  commercial_model VARCHAR(16) NOT NULL DEFAULT 'fixed', -- 'fixed', 'cpm', 'cpc'
  contracted_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  invoiced_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  collected_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  invoice_status VARCHAR(32) NOT NULL DEFAULT 'unbilled',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS campaign_targets (
  id VARCHAR(64) PRIMARY KEY,
  campaign_id VARCHAR(64) NOT NULL REFERENCES direct_campaigns(id) ON DELETE CASCADE,
  target_type VARCHAR(32) NOT NULL, -- 'game', 'position', 'device'
  target_value VARCHAR(64) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_targets_campaign ON campaign_targets(campaign_id);

CREATE TABLE IF NOT EXISTS ad_events (
  id VARCHAR(64) PRIMARY KEY,
  event_date DATE NOT NULL,
  event_type VARCHAR(16) NOT NULL, -- 'impression', 'click'
  campaign_id VARCHAR(64) NOT NULL REFERENCES direct_campaigns(id) ON DELETE CASCADE,
  game_id VARCHAR(64) NOT NULL,
  placement_id VARCHAR(128) NOT NULL,
  device_type VARCHAR(16) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_events_date_game ON ad_events(event_date, game_id);

CREATE TABLE IF NOT EXISTS provider_report_imports (
  import_key VARCHAR(128) PRIMARY KEY, -- Idempotent report key
  provider_id VARCHAR(32) NOT NULL,
  report_date DATE NOT NULL,
  game_id VARCHAR(64),
  placement_id VARCHAR(128),
  currency VARCHAR(8) NOT NULL DEFAULT 'INR',
  revenue DECIMAL(12,4) NOT NULL DEFAULT 0,
  impressions INT NOT NULL DEFAULT 0,
  clicks INT NOT NULL DEFAULT 0,
  imported_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_audit_log (
  id VARCHAR(64) PRIMARY KEY,
  actor VARCHAR(64) NOT NULL,
  action VARCHAR(64) NOT NULL,
  target VARCHAR(128),
  details TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
