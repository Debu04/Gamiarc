-- GamiArc / games | Select ONLY the games database before import. Back up first.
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
         WHEN t.table_name IN ('game_versions','game_levels','game_definitions') THEN 'Legacy: retain and inspect'
         WHEN plan.object_name IS NULL THEN 'REVIEW: unrelated table'
         WHEN t.table_type <> 'BASE TABLE' OR t.engine <> 'InnoDB' THEN 'REVIEW: storage'
         WHEN k.actual_key IS NULL OR k.actual_key <> plan.expected_key THEN 'REVIEW: primary key'
         ELSE 'Key matches'
       END AS preflight
FROM information_schema.tables AS t
LEFT JOIN (
    SELECT 'games' AS object_name, 'game_id' AS expected_key
    UNION ALL
    SELECT 'game_categories' AS object_name, 'category' AS expected_key
    UNION ALL
    SELECT 'game_settings' AS object_name, 'game_id,setting_key' AS expected_key
    UNION ALL
    SELECT 'leaderboard_categories' AS object_name, 'game_id,category_key' AS expected_key
    UNION ALL
    SELECT 'game_daily_stats' AS object_name, 'stat_date,game_id' AS expected_key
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
    WHEN 'games' THEN COUNT(CASE WHEN column_name IN ('game_id', 'name', 'category', 'status') THEN 1 END) < 4
    WHEN 'game_categories' THEN COUNT(CASE WHEN column_name IN ('category') THEN 1 END) < 1
    WHEN 'game_settings' THEN COUNT(CASE WHEN column_name IN ('game_id', 'setting_key', 'value_json', 'updated_at') THEN 1 END) < 4
    WHEN 'leaderboard_categories' THEN COUNT(CASE WHEN column_name IN ('game_id', 'category_key', 'metric', 'direction', 'eligibility', 'rules_version', 'active') THEN 1 END) < 7
    WHEN 'game_daily_stats' THEN COUNT(CASE WHEN column_name IN ('stat_date', 'game_id', 'plays', 'completions') THEN 1 END) < 4
    ELSE FALSE
END;
-- END PREFLIGHT. The statements below change the selected database.

-- 1. Definitions and local relationships
SET NAMES utf8mb4;

-- The current catalogue and SEO source is lib/games.js. No assets or engines here.
-- One category label per game as in the registry. Game IDs are stable slugs.
CREATE TABLE IF NOT EXISTS games (
  game_id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  status ENUM('coming-soon','published','hidden','archived') NOT NULL DEFAULT 'coming-soon',
  INDEX idx_catalogue (status, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS game_categories (
  category VARCHAR(64) PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS game_settings (
  game_id VARCHAR(64) NOT NULL,
  setting_key VARCHAR(64) NOT NULL,
  value_json JSON NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (game_id, setting_key),
  FOREIGN KEY (game_id) REFERENCES games(game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leaderboard_categories (
  game_id VARCHAR(64) NOT NULL,
  category_key VARCHAR(64) NOT NULL,
  metric VARCHAR(32) NOT NULL,
  direction ENUM('asc','desc') NOT NULL,
  eligibility VARCHAR(32) NOT NULL DEFAULT 'unverified',
  rules_version SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (game_id, category_key),
  FOREIGN KEY (game_id) REFERENCES games(game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS game_daily_stats (
  stat_date DATE NOT NULL,
  game_id VARCHAR(64) NOT NULL,
  plays BIGINT UNSIGNED NOT NULL DEFAULT 0,
  completions BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (stat_date, game_id),
  FOREIGN KEY (game_id) REFERENCES games(game_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Existing catalogue extensions.

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='slug'),
  'ALTER TABLE games ADD COLUMN slug VARCHAR(64) GENERATED ALWAYS AS (game_id) VIRTUAL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='title'),
  'ALTER TABLE games ADD COLUMN title VARCHAR(160) GENERATED ALWAYS AS (name) VIRTUAL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='version'),
  'ALTER TABLE games ADD COLUMN version VARCHAR(64) NOT NULL DEFAULT ''1''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='thumbnail_path'),
  'ALTER TABLE games ADD COLUMN thumbnail_path VARCHAR(512) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='published_at'),
  'ALTER TABLE games ADD COLUMN published_at DATETIME NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='games' AND column_name='updated_at'),
  'ALTER TABLE games ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 3. All indexes are inline above.
-- 4. Missing registry rows only. No fabricated versions, levels or awards.
INSERT IGNORE INTO games (game_id, name, category, status) VALUES
  ('tic-tac-toe', 'Neon Tic-Tac-Toe', 'Strategy', 'published'),
  ('ludo', 'Neon Ludo', 'Board Game', 'published'),
  ('sudoku', 'Zen Sudoku', 'Logic', 'published'),
  ('nexus', 'Nexus – Energy Network', 'Puzzle', 'published'),
  ('gravity-shift', 'Gravity Shift', 'Puzzle', 'published'),
  ('prism', 'Prism – Color Fusion', 'Puzzle', 'published'),
  ('solitaire', 'Crystal Solitaire', 'Cards', 'coming-soon'),
  ('neon-shadow', 'Neon Shadow', 'Action', 'coming-soon'),
  ('cyber-drift', 'Cyber Drift', 'Sports', 'coming-soon'),
  ('glitch-protocol', 'Glitch Protocol', 'Strategy', 'coming-soon'),
  ('void-runner', 'Void Runner', 'RPG', 'coming-soon'),
  ('neural-link', 'Neural Link', 'Puzzle', 'coming-soon'),
  ('data-breach', 'Data Breach', 'Action', 'coming-soon');


-- Set initial artwork references only. Files remain in public/images.
UPDATE games SET thumbnail_path = CASE game_id
  WHEN 'tic-tac-toe' THEN '/images/gamiarc-tic-tac-toe-cover-by-ai-artz.webp'
  WHEN 'ludo' THEN '/images/gamiarc-ludo-game-cover-by-ai-artz.webp'
  WHEN 'sudoku' THEN '/images/zen-sudoku-gamiarc-game-cover-by-aiartz.webp'
  WHEN 'nexus' THEN '/images/nexus-energy-network-game-by-aiartz.webp'
  WHEN 'gravity-shift' THEN '/images/gravity-shift-game-cover-by-aiartz.webp'
  WHEN 'prism' THEN '/images/prism-color-fusion-cover.webp'
  ELSE thumbnail_path END WHERE thumbnail_path IS NULL;

INSERT IGNORE INTO game_categories (category) SELECT DISTINCT category FROM games;
INSERT IGNORE INTO leaderboard_categories (game_id,category_key,metric,direction) VALUES
  ('tic-tac-toe','bot-easy','streak','desc'),
  ('tic-tac-toe','bot-medium','streak','desc'),
  ('tic-tac-toe','bot-hard','streak','desc'),
  ('sudoku','easy','time_ms','asc'),
  ('sudoku','medium','time_ms','asc'),
  ('sudoku','hard','time_ms','asc'),
  ('sudoku','expert','time_ms','asc'),
  ('sudoku','master','time_ms','asc'),
  ('gravity-shift','campaign','level','desc'),
  ('gravity-shift','level-1','time_ms','asc'),
  ('gravity-shift','level-2','time_ms','asc'),
  ('gravity-shift','level-3','time_ms','asc'),
  ('gravity-shift','level-4','time_ms','asc'),
  ('gravity-shift','level-5','time_ms','asc'),
  ('gravity-shift','level-6','time_ms','asc'),
  ('gravity-shift','level-7','time_ms','asc'),
  ('gravity-shift','level-8','time_ms','asc'),
  ('gravity-shift','level-9','time_ms','asc'),
  ('gravity-shift','level-10','time_ms','asc'),
  ('gravity-shift','level-11','time_ms','asc'),
  ('gravity-shift','level-12','time_ms','asc'),
  ('gravity-shift','level-13','time_ms','asc'),
  ('gravity-shift','level-14','time_ms','asc'),
  ('gravity-shift','level-15','time_ms','asc'),
  ('gravity-shift','level-16','time_ms','asc'),
  ('gravity-shift','level-17','time_ms','asc'),
  ('gravity-shift','level-18','time_ms','asc'),
  ('gravity-shift','level-19','time_ms','asc'),
  ('gravity-shift','level-20','time_ms','asc'),
  ('gravity-shift','level-21','time_ms','asc'),
  ('gravity-shift','level-22','time_ms','asc'),
  ('gravity-shift','level-23','time_ms','asc'),
  ('gravity-shift','level-24','time_ms','asc'),
  ('gravity-shift','level-25','time_ms','asc'),
  ('gravity-shift','level-26','time_ms','asc'),
  ('gravity-shift','level-27','time_ms','asc'),
  ('gravity-shift','level-28','time_ms','asc'),
  ('gravity-shift','level-29','time_ms','asc'),
  ('gravity-shift','level-30','time_ms','asc'),
  ('gravity-shift','level-31','time_ms','asc'),
  ('gravity-shift','level-32','time_ms','asc'),
  ('gravity-shift','level-33','time_ms','asc'),
  ('gravity-shift','level-34','time_ms','asc'),
  ('gravity-shift','level-35','time_ms','asc'),
  ('gravity-shift','level-36','time_ms','asc'),
  ('gravity-shift','level-37','time_ms','asc'),
  ('gravity-shift','level-38','time_ms','asc'),
  ('gravity-shift','level-39','time_ms','asc'),
  ('gravity-shift','level-40','time_ms','asc'),
  ('gravity-shift','level-41','time_ms','asc'),
  ('gravity-shift','level-42','time_ms','asc'),
  ('gravity-shift','level-43','time_ms','asc'),
  ('gravity-shift','level-44','time_ms','asc'),
  ('gravity-shift','level-45','time_ms','asc'),
  ('gravity-shift','level-46','time_ms','asc'),
  ('gravity-shift','level-47','time_ms','asc'),
  ('gravity-shift','level-48','time_ms','asc'),
  ('nexus','journey-1','moves','asc'),
  ('nexus','journey-2','moves','asc'),
  ('nexus','journey-3','moves','asc'),
  ('nexus','journey-4','moves','asc'),
  ('nexus','journey-5','moves','asc'),
  ('nexus','journey-6','moves','asc'),
  ('nexus','journey-7','moves','asc'),
  ('nexus','journey-8','moves','asc'),
  ('nexus','journey-9','moves','asc'),
  ('nexus','journey-10','moves','asc'),
  ('nexus','journey-11','moves','asc'),
  ('nexus','journey-12','moves','asc'),
  ('nexus','journey-13','moves','asc'),
  ('nexus','journey-14','moves','asc'),
  ('nexus','journey-15','moves','asc'),
  ('nexus','journey-16','moves','asc'),
  ('nexus','journey-17','moves','asc'),
  ('nexus','journey-18','moves','asc'),
  ('nexus','journey-19','moves','asc'),
  ('nexus','journey-20','moves','asc'),
  ('nexus','journey-21','moves','asc'),
  ('nexus','journey-22','moves','asc'),
  ('nexus','journey-23','moves','asc'),
  ('nexus','journey-24','moves','asc'),
  ('nexus','journey-25','moves','asc'),
  ('nexus','journey-26','moves','asc'),
  ('nexus','journey-27','moves','asc'),
  ('nexus','journey-28','moves','asc'),
  ('nexus','journey-29','moves','asc'),
  ('nexus','journey-30','moves','asc'),
  ('prism','rush','score','desc'),
  ('prism','classic-1','score','desc'),
  ('prism','classic-2','score','desc'),
  ('prism','classic-3','score','desc'),
  ('prism','classic-4','score','desc'),
  ('prism','classic-5','score','desc'),
  ('prism','classic-6','score','desc'),
  ('prism','classic-7','score','desc'),
  ('prism','classic-8','score','desc'),
  ('prism','classic-9','score','desc'),
  ('prism','classic-10','score','desc'),
  ('prism','classic-11','score','desc'),
  ('prism','classic-12','score','desc'),
  ('prism','classic-13','score','desc'),
  ('prism','classic-14','score','desc'),
  ('prism','classic-15','score','desc'),
  ('prism','classic-16','score','desc'),
  ('prism','classic-17','score','desc'),
  ('prism','classic-18','score','desc'),
  ('prism','classic-19','score','desc'),
  ('prism','classic-20','score','desc');

-- 5. Verification
SELECT DATABASE(), VERSION();
SELECT table_name FROM information_schema.tables WHERE table_schema=DATABASE() ORDER BY table_name;
SELECT status, COUNT(*) AS titles FROM games GROUP BY status;

-- 6. Optional cleanup proposals ONLY. Never part of an import.

-- Never retire custom content until exported and checked against the shipped game code.
-- DROP TABLE game_levels; -- archive authored levels first
-- DROP TABLE game_versions; -- after levels and any dynamic settings migration
-- DROP TABLE game_definitions; -- preserve achievement and challenge references first
