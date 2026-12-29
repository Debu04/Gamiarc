-- GamiArc / admin | Select ONLY the admin database before import. Back up first.
-- First run section 0 separately. Import the complete file only after review.
-- Review customized columns and keys before importing. DDL commits implicitly.

-- 0. READ-ONLY PREFLIGHT | Existing installation? Run just this section first.
-- No rows in the inventory means the database is empty. Check the selected name.
-- STOP on REVIEW, an unexpected table or an incompatible custom definition.
-- A matching primary key alone does not establish full schema compatibility.
SELECT DATABASE() AS selected_database, VERSION() AS server_version;
SELECT t.table_name, t.engine, t.table_collation,
       k.actual_key, plan.expected_key,
       CASE
         WHEN t.table_name IN ('ad_image_assets') THEN 'Legacy: retain and inspect'
         WHEN t.table_type='VIEW' AND t.table_name IN ('admin_users','ad_campaigns','ad_placements','ad_assignments','platform_settings','admin_audit_logs') THEN 'Compatibility view'
         WHEN plan.object_name IS NULL THEN 'REVIEW: unrelated table'
         WHEN t.table_type <> 'BASE TABLE' OR t.engine <> 'InnoDB' THEN 'REVIEW: storage'
         WHEN k.actual_key IS NULL OR k.actual_key <> plan.expected_key THEN 'REVIEW: primary key'
         ELSE 'Key matches'
       END AS preflight
FROM information_schema.tables AS t
LEFT JOIN (
    SELECT 'admin_accounts' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'admin_settings' AS object_name, 'setting_key' AS expected_key
    UNION ALL
    SELECT 'ad_provider_connections' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'game_ad_placements' AS object_name, 'placement_id' AS expected_key
    UNION ALL
    SELECT 'ad_creatives' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'direct_campaigns' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'campaign_targets' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'ad_events' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'provider_report_imports' AS object_name, 'import_key' AS expected_key
    UNION ALL
    SELECT 'admin_audit_log' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'ad_advertisers' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'game_ad_settings' AS object_name, 'game_id' AS expected_key
    UNION ALL
    SELECT 'admin_sessions' AS object_name, 'token_hash' AS expected_key
    UNION ALL
    SELECT 'ad_daily_stats' AS object_name, 'stat_date,game_id,placement_id,source_id,device_type' AS expected_key
) AS plan ON plan.object_name = t.table_name
LEFT JOIN (
    SELECT table_name, GROUP_CONCAT(column_name ORDER BY seq_in_index) AS actual_key
    FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND index_name = 'PRIMARY'
    GROUP BY table_name
) AS k ON k.table_name = t.table_name
WHERE t.table_schema = DATABASE()
ORDER BY t.table_name;

-- Only existing tables are checked here. New tables and known additive columns
-- are handled below. An empty result means no required baseline fields are missing.
SELECT table_name, 'REVIEW: missing baseline columns' AS preflight
FROM information_schema.columns
WHERE table_schema = DATABASE()
GROUP BY table_name
HAVING CASE table_name
    WHEN 'admin_accounts' THEN COUNT(CASE WHEN column_name IN ('id', 'email', 'password_hash', 'role', 'enabled', 'created_at') THEN 1 END) < 6
    WHEN 'admin_settings' THEN COUNT(CASE WHEN column_name IN ('setting_key', 'setting_value', 'updated_at') THEN 1 END) < 3
    WHEN 'ad_provider_connections' THEN COUNT(CASE WHEN column_name IN ('id', 'provider_type', 'account_ref', 'state', 'last_sync_at', 'last_error', 'created_at', 'updated_at') THEN 1 END) < 8
    WHEN 'game_ad_placements' THEN COUNT(CASE WHEN column_name IN ('placement_id', 'game_id', 'name', 'position', 'devices_json', 'format_id', 'provider_unit_id', 'enabled', 'priority', 'fallback_position', 'created_at', 'updated_at') THEN 1 END) < 12
    WHEN 'ad_creatives' THEN COUNT(CASE WHEN column_name IN ('id', 'filename', 'width', 'height', 'image_url', 'destination_url', 'alt_text', 'status', 'created_at') THEN 1 END) < 9
    WHEN 'direct_campaigns' THEN COUNT(CASE WHEN column_name IN ('id', 'name', 'advertiser', 'advertiser_contact', 'status', 'creative_id', 'destination_url', 'start_date', 'end_date', 'timezone', 'priority', 'commercial_model', 'contracted_amount', 'invoiced_amount', 'collected_amount', 'invoice_status', 'created_at', 'updated_at') THEN 1 END) < 18
    WHEN 'campaign_targets' THEN COUNT(CASE WHEN column_name IN ('id', 'campaign_id', 'target_type', 'target_value') THEN 1 END) < 4
    WHEN 'ad_events' THEN COUNT(CASE WHEN column_name IN ('id', 'event_date', 'event_type', 'campaign_id', 'game_id', 'placement_id', 'device_type', 'created_at') THEN 1 END) < 8
    WHEN 'provider_report_imports' THEN COUNT(CASE WHEN column_name IN ('import_key', 'provider_id', 'report_date', 'game_id', 'placement_id', 'currency', 'revenue', 'impressions', 'clicks', 'imported_at') THEN 1 END) < 10
    WHEN 'admin_audit_log' THEN COUNT(CASE WHEN column_name IN ('id', 'actor', 'action', 'target', 'details', 'created_at') THEN 1 END) < 6
    WHEN 'ad_advertisers' THEN COUNT(CASE WHEN column_name IN ('id', 'name', 'contact_name', 'contact_email', 'notes', 'status', 'created_at', 'updated_at') THEN 1 END) < 8
    WHEN 'game_ad_settings' THEN COUNT(CASE WHEN column_name IN ('game_id', 'enabled', 'updated_at') THEN 1 END) < 3
    WHEN 'admin_sessions' THEN COUNT(CASE WHEN column_name IN ('token_hash', 'admin_id', 'expires_at') THEN 1 END) < 3
    WHEN 'ad_daily_stats' THEN COUNT(CASE WHEN column_name IN ('stat_date', 'game_id', 'placement_id', 'source_id', 'device_type', 'impressions', 'clicks') THEN 1 END) < 7
    ELSE FALSE
END;

-- A same-name index with different semantics cannot be repaired by CREATE INDEX.
SELECT index_name, 'REVIEW: incompatible index' AS preflight
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND table_name = 'ad_events'
  AND index_name = 'uq_receipt_type'
GROUP BY index_name
HAVING MAX(non_unique) <> 0 OR COUNT(sub_part) > 0
    OR GROUP_CONCAT(column_name ORDER BY seq_in_index) <> 'receipt_id,event_type';

-- A positive count prevents the unique index. Resolve manually, never delete duplicates automatically.
-- The session variable contains only a SELECT, even when the optional column is absent.
SET @check_sql = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = DATABASE() AND table_name = 'ad_events'
     AND column_name IN ('receipt_id', 'event_type')) = 2,
  'SELECT COUNT(*) AS duplicate_groups FROM (SELECT receipt_id, event_type FROM ad_events WHERE receipt_id IS NOT NULL GROUP BY receipt_id, event_type HAVING COUNT(*) > 1) AS conflicts',
  'SELECT 0 AS duplicate_groups'
);
PREPARE ga_check FROM @check_sql;
EXECUTE ga_check;
DEALLOCATE PREPARE ga_check;
-- END PREFLIGHT. The statements below change the selected database.

-- 1. Definitions and local relationships
SET NAMES utf8mb4;

-- Current environment-based admin login remains independent. No default credentials.
-- One role per administrator. Role enforcement is reserved for a future SQL adapter.
CREATE TABLE IF NOT EXISTS admin_accounts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
  password_hash VARCHAR(255) CHARACTER SET ascii NOT NULL,
  role ENUM('owner','admin','ad_manager','analyst') NOT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- admin_settings holds both platform and delivery settings. Game IDs are external slugs.
-- direct_campaigns owns the schedule. campaign_targets holds assignments.
-- A placement can also pin one direct campaign. Preserve legacy optional IDs.
-- Historical house events use banner_id. Archive campaigns to retain legacy history.
CREATE TABLE IF NOT EXISTS `admin_settings` (
  `setting_key` VARCHAR(64) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ad_provider_connections` (
  `id` VARCHAR(64) NOT NULL,
  `provider_type` VARCHAR(32) NOT NULL COMMENT 'direct | adsense | gam',
  `account_ref` VARCHAR(128) NULL,
  `state` VARCHAR(32) NOT NULL DEFAULT 'not_configured',
  `config_json` TEXT NULL,
  `last_sync_at` DATETIME NULL,
  `last_error` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `game_ad_placements` (
  `placement_id` VARCHAR(128) NOT NULL,
  `game_id` VARCHAR(64) NOT NULL,
  `slot_key` VARCHAR(32) NOT NULL COMMENT 'sideRail | top | bottom',
  `name` VARCHAR(128) NOT NULL,
  `position` VARCHAR(32) NOT NULL COMMENT 'left-rail | right-rail | top | bottom',
  `devices_json` VARCHAR(128) NOT NULL,
  `format_id` VARCHAR(64) NOT NULL,
  `source` VARCHAR(24) NOT NULL DEFAULT 'none' COMMENT 'none | direct | code | network',
  `provider_id` VARCHAR(32) NOT NULL DEFAULT 'none' COMMENT 'none | adsense | gam',
  `provider_unit_id` VARCHAR(128) NULL,
  `direct_campaign_id` VARCHAR(64) NULL,
  `custom_banner_json` LONGTEXT NULL COMMENT 'JSON: title, subtitle, ctaText, imageUrl, destinationUrl, altText, accentColor',
  `custom_code_html` LONGTEXT NULL COMMENT 'Custom HTML or AdSense <ins> code block for this placement',
  `custom_code_label` VARCHAR(255) NULL,
  `priority_order_json` TEXT NULL,
  `image_asset_id` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `priority` INT NOT NULL DEFAULT 1,
  `fallback_position` VARCHAR(32) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`placement_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ad_creatives` (
  `id` VARCHAR(64) NOT NULL,
  `filename` VARCHAR(255) NOT NULL,
  `format` VARCHAR(16) NOT NULL DEFAULT 'webp' COMMENT 'New uploads WebP; preserve legacy metadata',
  `advertiser` VARCHAR(160) NOT NULL DEFAULT '',
  `width` INT NOT NULL DEFAULT 160,
  `height` INT NOT NULL DEFAULT 600,
  `image_url` LONGTEXT NOT NULL,
  `image_asset_id` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `destination_url` TEXT NOT NULL,
  `alt_text` VARCHAR(255) NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `direct_campaigns` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `advertiser` VARCHAR(160) NOT NULL,
  `advertiser_contact` VARCHAR(160) NULL,
  `advertiser_id` VARCHAR(64) NULL,
  `internal_notes` TEXT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'draft' COMMENT 'draft | scheduled | active | paused | completed | archived',
  `creative_id` VARCHAR(64) NULL,
  `mobile_creative_id` VARCHAR(64) NULL,
  `destination_url` TEXT NOT NULL,
  `alt_text` VARCHAR(255) NULL,
  `start_date` DATE NOT NULL,
  `start_time` TIME NOT NULL DEFAULT '00:00:00',
  `end_date` DATE NULL,
  `end_time` TIME NOT NULL DEFAULT '23:59:00',
  `timezone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  `priority` INT NOT NULL DEFAULT 10,
  `daily_impression_cap` INT NOT NULL DEFAULT 0,
  `max_clicks` INT UNSIGNED NOT NULL DEFAULT 0,
  `impressions` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `clicks` BIGINT UNSIGNED NOT NULL DEFAULT 0,
  `commercial_model` VARCHAR(16) NOT NULL DEFAULT 'fixed' COMMENT 'fixed | cpm | cpc',
  `contracted_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `invoiced_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `collected_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `invoice_status` VARCHAR(32) NOT NULL DEFAULT 'unbilled',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_campaign_creative` FOREIGN KEY (`creative_id`) REFERENCES `ad_creatives`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `campaign_targets` (
  `id` VARCHAR(64) NOT NULL,
  `campaign_id` VARCHAR(64) NOT NULL,
  `target_type` VARCHAR(32) NOT NULL COMMENT 'game | placement | position | device',
  `target_value` VARCHAR(128) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_target_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `direct_campaigns`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Existing ad_events installations are upgraded below. New installations use daily totals only.

CREATE TABLE IF NOT EXISTS `provider_report_imports` (
  `import_key` VARCHAR(128) NOT NULL,
  `provider_id` VARCHAR(32) NOT NULL,
  `report_date` DATE NOT NULL,
  `game_id` VARCHAR(64) NULL,
  `placement_id` VARCHAR(128) NULL,
  `currency` VARCHAR(8) NOT NULL DEFAULT 'INR',
  `revenue` DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
  `impressions` INT NOT NULL DEFAULT 0,
  `clicks` INT NOT NULL DEFAULT 0,
  `imported_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`import_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `admin_audit_log` (
  `id` VARCHAR(64) NOT NULL,
  `actor` VARCHAR(64) NOT NULL,
  `action` VARCHAR(64) NOT NULL,
  `target` VARCHAR(128) NULL,
  `details` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Media stays outside SQL. Retain legacy asset IDs for migration only.

CREATE TABLE IF NOT EXISTS ad_advertisers (
  id VARCHAR(64) NOT NULL,
  name VARCHAR(160) NOT NULL,
  contact_name VARCHAR(160) NULL,
  contact_email VARCHAR(255) NULL,
  notes TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS game_ad_settings (
  game_id VARCHAR(64) NOT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash BINARY(32) PRIMARY KEY,
  admin_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX idx_admin_expiry (expires_at),
  FOREIGN KEY (admin_id) REFERENCES admin_accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ad_daily_stats (
  stat_date DATE NOT NULL,
  game_id VARCHAR(64) NOT NULL,
  placement_id VARCHAR(128) NOT NULL,
  source_id VARCHAR(64) NOT NULL,
  device_type VARCHAR(16) NOT NULL,
  impressions BIGINT UNSIGNED NOT NULL DEFAULT 0,
  clicks BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (stat_date, game_id, placement_id, source_id, device_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Conditional migrations for original tables. No stored routine privileges required.

-- 2a. Original eight-table release. Backfill only newly added fields.
-- Keep uncertain positions and MIME types NULL for review instead of guessing.
SET @new_slot = NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='slot_key');
SET @ddl = IF(@new_slot,
  'ALTER TABLE game_ad_placements ADD COLUMN slot_key VARCHAR(32) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@new_slot,
  'UPDATE game_ad_placements SET slot_key = CASE WHEN position IN (''left-rail'',''right-rail'') THEN ''sideRail'' WHEN position IN (''top'',''bottom'') THEN position END, updated_at = updated_at WHERE slot_key IS NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @new_format = NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='format');
SET @ddl = IF(@new_format,
  'ALTER TABLE ad_creatives ADD COLUMN format VARCHAR(16) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@new_format AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='mime_type'),
  'UPDATE ad_creatives SET format = LOWER(SUBSTRING_INDEX(mime_type, ''/'', -1)) WHERE format IS NULL AND LOWER(mime_type) IN (''image/png'',''image/jpeg'',''image/webp'',''image/gif'')', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='alt_text'),
  'ALTER TABLE direct_campaigns ADD COLUMN alt_text VARCHAR(255) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='daily_impression_cap'),
  'ALTER TABLE direct_campaigns ADD COLUMN daily_impression_cap INT NOT NULL DEFAULT 0', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 2b. Delivery sources, creative references and campaign options.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='source'),
  'ALTER TABLE game_ad_placements ADD COLUMN source VARCHAR(24) NOT NULL DEFAULT ''none''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='provider_id'),
  'ALTER TABLE game_ad_placements ADD COLUMN provider_id VARCHAR(32) NOT NULL DEFAULT ''none''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='direct_campaign_id'),
  'ALTER TABLE game_ad_placements ADD COLUMN direct_campaign_id VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='image_url' AND data_type='text' AND is_nullable='NO'),
  'ALTER TABLE ad_creatives MODIFY image_url LONGTEXT NOT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='format' AND column_type='varchar(16)' AND column_default IS NULL),
  'ALTER TABLE ad_creatives ALTER COLUMN format SET DEFAULT ''webp''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 2c. Placement overrides and image references. Existing creative URLs remain valid.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='custom_banner_json'),
  'ALTER TABLE game_ad_placements ADD COLUMN custom_banner_json LONGTEXT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='custom_code_html'),
  'ALTER TABLE game_ad_placements ADD COLUMN custom_code_html LONGTEXT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='custom_code_label'),
  'ALTER TABLE game_ad_placements ADD COLUMN custom_code_label VARCHAR(255) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='priority_order_json'),
  'ALTER TABLE game_ad_placements ADD COLUMN priority_order_json TEXT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='image_asset_id'),
  'ALTER TABLE game_ad_placements ADD COLUMN image_asset_id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='image_asset_id'),
  'ALTER TABLE ad_creatives ADD COLUMN image_asset_id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='advertiser'),
  'ALTER TABLE ad_creatives ADD COLUMN advertiser VARCHAR(160) NOT NULL DEFAULT ''''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 2d. Campaign ownership, schedule precision, caps and cumulative counters.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='advertiser_id'),
  'ALTER TABLE direct_campaigns ADD COLUMN advertiser_id VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='mobile_creative_id'),
  'ALTER TABLE direct_campaigns ADD COLUMN mobile_creative_id VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='internal_notes'),
  'ALTER TABLE direct_campaigns ADD COLUMN internal_notes TEXT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='start_time'),
  'ALTER TABLE direct_campaigns ADD COLUMN start_time TIME NOT NULL DEFAULT ''00:00:00''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='end_time'),
  'ALTER TABLE direct_campaigns ADD COLUMN end_time TIME NOT NULL DEFAULT ''23:59:00''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='max_clicks'),
  'ALTER TABLE direct_campaigns ADD COLUMN max_clicks INT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='impressions'),
  'ALTER TABLE direct_campaigns ADD COLUMN impressions BIGINT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND column_name='clicks'),
  'ALTER TABLE direct_campaigns ADD COLUMN clicks BIGINT UNSIGNED NOT NULL DEFAULT 0', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @legacy_events = EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='ad_events');

-- 2e. Provider configuration, event receipts and optional campaign attribution.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_provider_connections' AND column_name='config_json'),
  'ALTER TABLE ad_provider_connections ADD COLUMN config_json TEXT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_events' AND column_name='position'),
  'ALTER TABLE ad_events ADD COLUMN position VARCHAR(32) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_events' AND column_name='banner_id'),
  'ALTER TABLE ad_events ADD COLUMN banner_id VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_events' AND column_name='receipt_id'),
  'ALTER TABLE ad_events ADD COLUMN receipt_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_events' AND column_name='campaign_id' AND column_type='varchar(64)' AND is_nullable='NO'),
  'ALTER TABLE ad_events MODIFY campaign_id VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='campaign_targets' AND column_name='target_value' AND column_type='varchar(64)'),
  'ALTER TABLE campaign_targets MODIFY target_value VARCHAR(128) NOT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;


SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='admin_accounts' AND column_name='username'),
  'ALTER TABLE admin_accounts ADD COLUMN username VARCHAR(64) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='admin_accounts' AND column_name='name'),
  'ALTER TABLE admin_accounts ADD COLUMN name VARCHAR(160) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='admin_accounts' AND column_name='last_login_at'),
  'ALTER TABLE admin_accounts ADD COLUMN last_login_at DATETIME NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='admin_accounts' AND column_name='updated_at'),
  'ALTER TABLE admin_accounts ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='admin_accounts' AND index_name='uq_admin_accounts_username'),
  'CREATE UNIQUE INDEX uq_admin_accounts_username ON admin_accounts (username)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND column_name='media_path'),
  'ALTER TABLE ad_creatives ADD COLUMN media_path VARCHAR(512) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND column_name='media_path'),
  'ALTER TABLE game_ad_placements ADD COLUMN media_path VARCHAR(512) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 3. Secondary indexes. Keep legacy indexes, even when a shorter index used the same name.
-- The unique receipt/type pair allows an impression and a click, each recorded once.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND index_name='idx_placements_game'),
  'CREATE INDEX idx_placements_game ON game_ad_placements (game_id, enabled)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='game_ad_placements' AND index_name='idx_placements_asset'),
  'CREATE INDEX idx_placements_asset ON game_ad_placements (image_asset_id)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='ad_creatives' AND index_name='idx_creatives_asset'),
  'CREATE INDEX idx_creatives_asset ON ad_creatives (image_asset_id)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='campaign_targets' AND index_name='idx_targets_campaign'),
  'CREATE INDEX idx_targets_campaign ON campaign_targets (campaign_id, target_type)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND index_name='idx_campaigns_status_dates'),
  'CREATE INDEX idx_campaigns_status_dates ON direct_campaigns (status, start_date, end_date)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='direct_campaigns' AND index_name='idx_campaigns_advertiser'),
  'CREATE INDEX idx_campaigns_advertiser ON direct_campaigns (advertiser_id)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='ad_events' AND index_name='idx_events_date_game'),
  'CREATE INDEX idx_events_date_game ON ad_events (event_date, game_id, event_type)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='ad_events' AND index_name='idx_events_campaign'),
  'CREATE INDEX idx_events_campaign ON ad_events (campaign_id, event_date)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='provider_report_imports' AND index_name='idx_imports_date_provider'),
  'CREATE INDEX idx_imports_date_provider ON provider_report_imports (report_date, provider_id, game_id)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='admin_audit_log' AND index_name='idx_audit_created'),
  'CREATE INDEX idx_audit_created ON admin_audit_log (created_at)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(@legacy_events AND NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='ad_events' AND index_name='uq_receipt_type'),
  'CREATE UNIQUE INDEX uq_receipt_type ON ad_events (receipt_id, event_type)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 4. Defaults for missing keys only. No sample campaigns or simulated events.
-- GamiArc: idempotent registry and settings seed generated from lib/ads.
-- 13 games / 45 slots. Existing primary keys and configuration remain untouched.
SET NAMES utf8mb4;
INSERT IGNORE INTO admin_settings (setting_key,setting_value) VALUES
  ('globalMode','disabled'),('activeProvider','none'),
  ('providerPriority','["direct","adsense","gam"]'),('newGameDefaultEnabled','false'),
  ('reportingCurrency','INR'),('reportingTimezone','Asia/Kolkata'),('dataRetentionDays','365'),
  ('minGameSeparationPx','150'),('desktopRailMinPx','1200'),
  ('consent','{"requireConsentForPersonalizedAds":true,"gdprAppliesDefault":false,"ccpaAppliesDefault":false}'),
  ('adsensePublisherId',''),('adsenseResponsive','true'),('isDemoModeData','false');
INSERT IGNORE INTO ad_provider_connections (id,provider_type,account_ref,state) VALUES
  ('direct','direct','first-party-builtin','connected'),('adsense','adsense',NULL,'not_configured'),('gam','gam',NULL,'not_configured');
INSERT IGNORE INTO game_ad_settings (game_id,enabled) VALUES
  ('tic-tac-toe',1),
  ('ludo',1),
  ('sudoku',1),
  ('nexus',1),
  ('gravity-shift',1),
  ('prism',1),
  ('solitaire',0),
  ('neon-shadow',0),
  ('cyber-drift',0),
  ('glitch-protocol',0),
  ('void-runner',0),
  ('neural-link',0),
  ('data-breach',0);
INSERT IGNORE INTO game_ad_placements
  (placement_id,game_id,slot_key,name,position,devices_json,format_id,enabled,priority,fallback_position)
VALUES
  ('gamiarc-ttt-desktop-rail-left','tic-tac-toe','sideRail','Neon Tic-Tac-Toe — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-ttt-desktop-rail-right','tic-tac-toe','sideRail','Neon Tic-Tac-Toe — Right Side Rail','right-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-ttt-mobile-top','tic-tac-toe','top','Neon Tic-Tac-Toe — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-ttt-desktop-bottom','tic-tac-toe','bottom','Neon Tic-Tac-Toe — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-ludo-desktop-rail','ludo','sideRail','Neon Ludo — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-ludo-mobile-top','ludo','top','Neon Ludo — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-ludo-desktop-bottom','ludo','bottom','Neon Ludo — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-sudoku-desktop-rail-left','sudoku','sideRail','Zen Sudoku — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-sudoku-desktop-rail-right','sudoku','sideRail','Zen Sudoku — Right Side Rail','right-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-sudoku-mobile-top','sudoku','top','Zen Sudoku — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-sudoku-desktop-bottom','sudoku','bottom','Zen Sudoku — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-nexus-desktop-rail-left','nexus','sideRail','Nexus – Energy Network — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-nexus-desktop-rail-right','nexus','sideRail','Nexus – Energy Network — Right Side Rail','right-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-nexus-mobile-top','nexus','top','Nexus – Energy Network — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-nexus-desktop-bottom','nexus','bottom','Nexus – Energy Network — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-gravity-desktop-rail-left','gravity-shift','sideRail','Gravity Shift — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-gravity-desktop-rail-right','gravity-shift','sideRail','Gravity Shift — Right Side Rail','right-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-gravity-mobile-top','gravity-shift','top','Gravity Shift — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-gravity-desktop-bottom','gravity-shift','bottom','Gravity Shift — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-prism-desktop-rail-left','prism','sideRail','Prism – Color Fusion — Left Side Rail','left-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-prism-desktop-rail-right','prism','sideRail','Prism – Color Fusion — Right Side Rail','right-rail','["desktop"]','skyscraper',1,1,'bottom'),
  ('gamiarc-prism-mobile-top','prism','top','Prism – Color Fusion — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',1,1,'none'),
  ('gamiarc-prism-desktop-bottom','prism','bottom','Prism – Color Fusion — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',1,2,'none'),
  ('gamiarc-solitaire-desktop-rail-left','solitaire','sideRail','Crystal Solitaire — Left Side Rail','left-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-solitaire-desktop-rail-right','solitaire','sideRail','Crystal Solitaire — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-solitaire-mobile-top','solitaire','top','Crystal Solitaire — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,1,'none'),
  ('gamiarc-solitaire-desktop-bottom','solitaire','bottom','Crystal Solitaire — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-neon-shadow-desktop-rail','neon-shadow','sideRail','Neon Shadow — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-neon-shadow-mobile-top','neon-shadow','top','Neon Shadow — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-neon-shadow-desktop-bottom','neon-shadow','bottom','Neon Shadow — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-cyber-drift-desktop-rail','cyber-drift','sideRail','Cyber Drift — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-cyber-drift-mobile-top','cyber-drift','top','Cyber Drift — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-cyber-drift-desktop-bottom','cyber-drift','bottom','Cyber Drift — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-glitch-protocol-desktop-rail','glitch-protocol','sideRail','Glitch Protocol — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-glitch-protocol-mobile-top','glitch-protocol','top','Glitch Protocol — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-glitch-protocol-desktop-bottom','glitch-protocol','bottom','Glitch Protocol — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-void-runner-desktop-rail','void-runner','sideRail','Void Runner — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-void-runner-mobile-top','void-runner','top','Void Runner — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-void-runner-desktop-bottom','void-runner','bottom','Void Runner — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-neural-link-desktop-rail','neural-link','sideRail','Neural Link — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-neural-link-mobile-top','neural-link','top','Neural Link — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-neural-link-desktop-bottom','neural-link','bottom','Neural Link — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none'),
  ('gamiarc-data-breach-desktop-rail','data-breach','sideRail','Data Breach — Right Side Rail','right-rail','["desktop"]','skyscraper',0,1,'bottom'),
  ('gamiarc-data-breach-mobile-top','data-breach','top','Data Breach — Mobile Top Banner','top','["mobile","tablet"]','mobileBannerCompact',0,3,'none'),
  ('gamiarc-data-breach-desktop-bottom','data-breach','bottom','Data Breach — Desktop Below-Game Fallback','bottom','["desktop","tablet"]','leaderboard',0,2,'none');


-- Compatibility views share existing records. Do not grant runtime access to password views.

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='admin_users'),
  'CREATE SQL SECURITY INVOKER VIEW admin_users AS SELECT id, username, name, email, password_hash, role, IF(enabled=1,''active'',''disabled'') AS status, last_login_at, created_at, updated_at FROM admin_accounts', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='ad_campaigns'),
  'CREATE SQL SECURITY INVOKER VIEW ad_campaigns AS SELECT * FROM direct_campaigns', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='ad_placements'),
  'CREATE SQL SECURITY INVOKER VIEW ad_placements AS SELECT * FROM game_ad_placements', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='ad_assignments'),
  'CREATE SQL SECURITY INVOKER VIEW ad_assignments AS SELECT * FROM campaign_targets', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='platform_settings'),
  'CREATE SQL SECURITY INVOKER VIEW platform_settings AS SELECT * FROM admin_settings', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='admin_audit_logs'),
  'CREATE SQL SECURITY INVOKER VIEW admin_audit_logs AS SELECT * FROM admin_audit_log', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 5. Verification
-- Read-only verification: select the GamiArc database first.
SELECT VERSION() AS db_version, DATABASE() AS selected_database, @@max_allowed_packet AS max_packet;
SELECT table_name FROM information_schema.tables WHERE table_schema=DATABASE() ORDER BY table_name;
SELECT table_name,column_name,column_type FROM information_schema.columns
WHERE table_schema=DATABASE() AND table_name IN ('game_ad_placements','ad_creatives','ad_image_assets','direct_campaigns','game_ad_settings','ad_advertisers','ad_provider_connections','ad_events')
ORDER BY table_name,ordinal_position;
SELECT COUNT(*) AS registered_games FROM game_ad_settings;
SELECT COUNT(*) AS registered_slots FROM game_ad_placements;
SELECT game_id,COUNT(*) AS slots,SUM(enabled) AS enabled_slots FROM game_ad_placements GROUP BY game_id ORDER BY game_id;

SELECT index_name FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='ad_events';

-- Unmapped legacy values need manual review before any future SQL ad cutover.
SELECT COUNT(*) AS unmapped_slots FROM game_ad_placements WHERE slot_key IS NULL;
SELECT COUNT(*) AS unmapped_formats FROM ad_creatives WHERE format IS NULL;

-- 6. Optional cleanup proposals ONLY. Never part of an import.

-- Legacy image bytes must be exported, verified and linked by media_path first.
-- DROP TABLE ad_image_assets; -- only after all legacy asset references are resolved
-- Keep historical ad_events until totals are reconciled. For closed days only:
-- INSERT IGNORE INTO ad_daily_stats (stat_date,game_id,placement_id,source_id,device_type,impressions,clicks)
-- SELECT event_date,game_id,placement_id,COALESCE(campaign_id,banner_id,'unknown'),device_type,
-- SUM(event_type='impression'),SUM(event_type='click') FROM ad_events WHERE event_date < UTC_DATE()
-- GROUP BY event_date,game_id,placement_id,COALESCE(campaign_id,banner_id,'unknown'),device_type;
-- DROP TABLE ad_events; -- only after verified archive, cutover and expiry of receipt deduplication
