-- ============================================================================
-- GamiArc Admin & Advertising Management Center
-- Hostinger MySQL / MariaDB Seed Data
-- File 3 of 3: Default Settings, Providers, and Game Placements
-- ============================================================================

INSERT IGNORE INTO `admin_settings` (`setting_key`, `setting_value`) VALUES
  ('globalMode', 'disabled'),
  ('activeProvider', 'none'),
  ('reportingCurrency', 'INR'),
  ('reportingTimezone', 'Asia/Kolkata'),
  ('minGameSeparationPx', '150'),
  ('desktopRailMinPx', '1440'),
  ('dataRetentionDays', '365');

INSERT IGNORE INTO `ad_provider_connections` (`id`, `provider_type`, `account_ref`, `state`) VALUES
  ('direct', 'direct', 'first-party-builtin', 'connected'),
  ('adsense', 'adsense', NULL, 'not_configured'),
  ('gam', 'gam', NULL, 'not_configured');

INSERT IGNORE INTO `game_ad_placements`
  (`placement_id`, `game_id`, `slot_key`, `name`, `position`, `devices_json`, `format_id`, `enabled`, `priority`, `fallback_position`)
VALUES
  -- Neon Ludo (left rail only on desktop; right side has dice)
  ('gamiarc-ludo-desktop-rail', 'ludo', 'sideRail', 'Neon Ludo — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-ludo-mobile-top', 'ludo', 'top', 'Neon Ludo — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-ludo-desktop-bottom', 'ludo', 'bottom', 'Neon Ludo — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Zen Sudoku (dual desktop rails + mobile top)
  ('gamiarc-sudoku-desktop-rail-left', 'sudoku', 'sideRail', 'Zen Sudoku — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-sudoku-desktop-rail-right', 'sudoku', 'sideRail', 'Zen Sudoku — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-sudoku-mobile-top', 'sudoku', 'top', 'Zen Sudoku — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-sudoku-desktop-bottom', 'sudoku', 'bottom', 'Zen Sudoku — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Neon Tic-Tac-Toe
  ('gamiarc-ttt-desktop-rail-left', 'tic-tac-toe', 'sideRail', 'Neon Tic-Tac-Toe — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-ttt-desktop-rail-right', 'tic-tac-toe', 'sideRail', 'Neon Tic-Tac-Toe — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-ttt-mobile-top', 'tic-tac-toe', 'top', 'Neon Tic-Tac-Toe — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-ttt-desktop-bottom', 'tic-tac-toe', 'bottom', 'Neon Tic-Tac-Toe — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Nexus
  ('gamiarc-nexus-desktop-rail-left', 'nexus', 'sideRail', 'Nexus — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-nexus-desktop-rail-right', 'nexus', 'sideRail', 'Nexus — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-nexus-mobile-top', 'nexus', 'top', 'Nexus — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-nexus-desktop-bottom', 'nexus', 'bottom', 'Nexus — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Gravity Shift
  ('gamiarc-gravity-desktop-rail-left', 'gravity-shift', 'sideRail', 'Gravity Shift — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-gravity-desktop-rail-right', 'gravity-shift', 'sideRail', 'Gravity Shift — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-gravity-mobile-top', 'gravity-shift', 'top', 'Gravity Shift — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-gravity-desktop-bottom', 'gravity-shift', 'bottom', 'Gravity Shift — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Prism
  ('gamiarc-prism-desktop-rail-left', 'prism', 'sideRail', 'Prism — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-prism-desktop-rail-right', 'prism', 'sideRail', 'Prism — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-prism-mobile-top', 'prism', 'top', 'Prism — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-prism-desktop-bottom', 'prism', 'bottom', 'Prism — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none'),

  -- Crystal Solitaire (coming soon)
  ('gamiarc-solitaire-desktop-rail-left', 'solitaire', 'sideRail', 'Crystal Solitaire — Left Side Rail', 'left-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-solitaire-desktop-rail-right', 'solitaire', 'sideRail', 'Crystal Solitaire — Right Side Rail', 'right-rail', '["desktop"]', 'skyscraper', 1, 1, 'bottom'),
  ('gamiarc-solitaire-mobile-top', 'solitaire', 'top', 'Crystal Solitaire — Mobile Top Banner', 'top', '["mobile","tablet"]', 'mobileBannerCompact', 1, 1, 'none'),
  ('gamiarc-solitaire-desktop-bottom', 'solitaire', 'bottom', 'Crystal Solitaire — Desktop Below-Game Fallback', 'bottom', '["desktop","tablet"]', 'leaderboard', 1, 2, 'none');
