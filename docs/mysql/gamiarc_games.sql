-- GamiArc / games | Select ONLY the games database before import. Back up first.
-- Existing database: copy ONLY the SQL inside the comment block to the SQL tab.
-- After review, reselect the games database and import this file via Import.
-- Review customized columns and keys before importing. DDL commits implicitly.

-- 0. READ-ONLY PREFLIGHT | Existing installation? Run just this section first.
-- No rows in the inventory means the database is empty. Check the selected name.
-- STOP on REVIEW, an unexpected table or an incompatible custom definition.
-- A matching primary key alone does not establish full schema compatibility.
/*
SELECT DATABASE() AS selected_database, VERSION() AS server_version;
SELECT t.table_name, t.engine, t.table_collation,
       k.actual_key, plan.expected_key,
       CASE
         WHEN t.table_name IN ('game_versions','game_levels','game_definitions','game_settings','game_daily_stats') THEN 'Legacy: retain and inspect'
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
    SELECT 'leaderboard_categories' AS object_name, 'game_id,category_key' AS expected_key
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
    WHEN 'leaderboard_categories' THEN COUNT(CASE WHEN column_name IN ('game_id', 'category_key', 'metric', 'direction', 'eligibility', 'rules_version', 'active') THEN 1 END) < 7
    ELSE FALSE
END;
*/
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


-- Artwork paths stay in the static registry. Never modify existing catalogue rows here.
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
  ('prism','rush','score','desc');

-- Score submission checks these rules against lib/records/categories.mjs.
-- Generate 1..50 without routines, temporary tables or recursive CTEs.
INSERT IGNORE INTO leaderboard_categories (game_id,category_key,metric,direction)
SELECT r.game_id, CONCAT(r.prefix, seq.n), r.metric, r.direction
FROM (
  SELECT 'gravity-shift' AS game_id, 'level-' AS prefix, 48 AS last_n, 'time_ms' AS metric, 'asc' AS direction
  UNION ALL SELECT 'nexus', 'journey-', 30, 'moves', 'asc'
  UNION ALL SELECT 'prism', 'classic-', 20, 'score', 'desc'
) AS r
JOIN (
  SELECT 10 * tens.d + units.d + 1 AS n
  FROM (SELECT 0 AS d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4) AS tens
  CROSS JOIN (SELECT 0 AS d UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
              UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) AS units
) AS seq ON seq.n <= r.last_n;

-- 5. Verification
SELECT DATABASE(), VERSION();
SHOW TABLES;
SELECT status, COUNT(*) AS titles FROM games GROUP BY status;

SELECT game_id, COUNT(*) AS ranking_rules FROM leaderboard_categories GROUP BY game_id;

-- 6. Optional cleanup proposals ONLY. Never part of an import.

-- game_settings and game_daily_stats are no longer created. Check external consumers and export before retirement.
-- Never retire custom content until exported and checked against the shipped game code.
-- DROP TABLE game_levels; -- archive authored levels first
-- DROP TABLE game_versions; -- after levels and any dynamic settings migration
-- DROP TABLE game_definitions; -- preserve achievement and challenge references first
