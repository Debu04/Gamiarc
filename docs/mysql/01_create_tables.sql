-- ============================================================================
-- GamiArc Admin & Advertising Management Center
-- Hostinger MySQL / MariaDB Schema (InnoDB, utf8mb4)
-- File 01: full 12-table schema. For existing installs, also run 04.
-- ============================================================================

SET NAMES utf8mb4;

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
  `target_value` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_target_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `direct_campaigns`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ad_events` (
  `id` VARCHAR(64) NOT NULL,
  `event_date` DATE NOT NULL,
  `event_type` VARCHAR(16) NOT NULL COMMENT 'impression | click',
  `campaign_id` VARCHAR(64) NOT NULL,
  `game_id` VARCHAR(64) NOT NULL,
  `placement_id` VARCHAR(128) NOT NULL,
  `device_type` VARCHAR(16) NOT NULL,
  `position` VARCHAR(32) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_event_campaign` FOREIGN KEY (`campaign_id`) REFERENCES `direct_campaigns`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

-- Immutable, content-addressed image bytes. New uploads are WebP only.
CREATE TABLE IF NOT EXISTS ad_image_assets (
  asset_id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(64) NOT NULL DEFAULT 'image/webp',
  width INT UNSIGNED NOT NULL,
  height INT UNSIGNED NOT NULL,
  byte_size INT UNSIGNED NOT NULL,
  image_data MEDIUMBLOB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (asset_id),
  CONSTRAINT chk_ad_asset_webp CHECK (mime_type = 'image/webp'),
  CONSTRAINT chk_ad_asset_size CHECK (byte_size > 0 AND byte_size <= 1500000 AND byte_size = OCTET_LENGTH(image_data)),
  CONSTRAINT chk_ad_asset_dimensions CHECK (width > 0 AND height > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
