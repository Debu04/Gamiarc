-- MariaDB: idempotent indexes. Existing indexes are retained.
CREATE INDEX IF NOT EXISTS idx_placements_game ON game_ad_placements (game_id, enabled);
CREATE INDEX IF NOT EXISTS idx_placements_asset ON game_ad_placements (image_asset_id);
CREATE INDEX IF NOT EXISTS idx_creatives_asset ON ad_creatives (image_asset_id);
CREATE INDEX IF NOT EXISTS idx_targets_campaign ON campaign_targets (campaign_id, target_type);
CREATE INDEX IF NOT EXISTS idx_campaigns_status_dates ON direct_campaigns (status, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_campaigns_advertiser ON direct_campaigns (advertiser_id);
CREATE INDEX IF NOT EXISTS idx_events_date_game ON ad_events (event_date, game_id, event_type);
CREATE INDEX IF NOT EXISTS idx_events_campaign ON ad_events (campaign_id, event_date);
CREATE INDEX IF NOT EXISTS idx_imports_date_provider ON provider_report_imports (report_date, provider_id, game_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_log (created_at);
