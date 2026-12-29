-- GamiArc / users | Select ONLY the users database before import. Back up first.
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
         WHEN t.table_name IN ('player_profiles','player_game_data','player_achievements') THEN 'Legacy: retain and inspect'
         WHEN t.table_type='VIEW' AND t.table_name IN ('users','user_sessions','user_auth_accounts') THEN 'Compatibility view'
         WHEN plan.object_name IS NULL THEN 'REVIEW: unrelated table'
         WHEN t.table_type <> 'BASE TABLE' OR t.engine <> 'InnoDB' THEN 'REVIEW: storage'
         WHEN k.actual_key IS NULL OR k.actual_key <> plan.expected_key THEN 'REVIEW: primary key'
         ELSE 'Key matches'
       END AS preflight
FROM information_schema.tables AS t
LEFT JOIN (
    SELECT 'gamiarc_players' AS object_name, 'id' AS expected_key
    UNION ALL
    SELECT 'gamiarc_player_sessions' AS object_name, 'token_hash' AS expected_key
    UNION ALL
    SELECT 'gamiarc_player_attempts' AS object_name, 'bucket' AS expected_key
    UNION ALL
    SELECT 'user_auth_tokens' AS object_name, 'user_id,purpose' AS expected_key
    UNION ALL
    SELECT 'user_favorites' AS object_name, 'user_id,game_id' AS expected_key
    UNION ALL
    SELECT 'user_game_records' AS object_name, 'user_id,game_id,category_id' AS expected_key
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
    WHEN 'gamiarc_players' THEN COUNT(CASE WHEN column_name IN ('id', 'display_name', 'email', 'password_hash', 'created_at') THEN 1 END) < 5
    WHEN 'gamiarc_player_sessions' THEN COUNT(CASE WHEN column_name IN ('token_hash', 'player_id', 'expires_at') THEN 1 END) < 3
    WHEN 'gamiarc_player_attempts' THEN COUNT(CASE WHEN column_name IN ('bucket', 'attempts', 'expires_at') THEN 1 END) < 3
    WHEN 'user_auth_tokens' THEN COUNT(CASE WHEN column_name IN ('user_id', 'purpose', 'token_hash', 'expires_at') THEN 1 END) < 4
    WHEN 'user_favorites' THEN COUNT(CASE WHEN column_name IN ('user_id', 'game_id', 'created_at') THEN 1 END) < 3
    WHEN 'user_game_records' THEN COUNT(CASE WHEN column_name IN ('user_id', 'game_id', 'category_id', 'best_value', 'ranking_value', 'best_achieved_at', 'highest_level', 'rules_version', 'updated_at') THEN 1 END) < 9
    ELSE FALSE
END;

-- A same-name index with different semantics cannot be repaired by CREATE INDEX.
SELECT index_name, 'REVIEW: incompatible index' AS preflight
FROM information_schema.statistics
WHERE table_schema = DATABASE() AND table_name = 'gamiarc_players'
  AND index_name = 'uq_player_google_sub'
GROUP BY index_name
HAVING MAX(non_unique) <> 0 OR COUNT(sub_part) > 0
    OR GROUP_CONCAT(column_name ORDER BY seq_in_index) <> 'google_sub';

-- A positive count prevents the unique index. Resolve manually, never delete duplicates automatically.
-- The session variable contains only a SELECT, even when the optional column is absent.
SET @check_sql = IF(
  (SELECT COUNT(*) FROM information_schema.columns
   WHERE table_schema = DATABASE() AND table_name = 'gamiarc_players'
     AND column_name IN ('google_sub')) = 1,
  'SELECT COUNT(*) AS duplicate_groups FROM (SELECT google_sub FROM gamiarc_players WHERE google_sub IS NOT NULL GROUP BY google_sub HAVING COUNT(*) > 1) AS conflicts',
  'SELECT 0 AS duplicate_groups'
);
PREPARE ga_check FROM @check_sql;
EXECUTE ga_check;
DEALLOCATE PREPARE ga_check;
-- END PREFLIGHT. The statements below change the selected database.

-- 1. Definitions and local relationships
SET NAMES utf8mb4;

-- Display name is the profile name. Authentication is independent of optional game data.
CREATE TABLE IF NOT EXISTS gamiarc_players (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(48) NOT NULL,
  email VARCHAR(254) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL UNIQUE,
  password_hash VARCHAR(160) CHARACTER SET ascii NULL,
  google_sub VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
  UNIQUE KEY uq_player_google_sub (google_sub),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS gamiarc_player_sessions (
  token_hash BINARY(32) PRIMARY KEY,
  player_id INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at),
  FOREIGN KEY (player_id) REFERENCES gamiarc_players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gamiarc_player_attempts (
  bucket BINARY(32) PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Single-use challenges. Store only a digest of the emailed token.

CREATE TABLE IF NOT EXISTS user_auth_tokens (
  user_id INT UNSIGNED NOT NULL,
  purpose ENUM('verify','reset') NOT NULL,
  token_hash BINARY(32) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (user_id, purpose),
  INDEX idx_token_expiry (expires_at),
  FOREIGN KEY (user_id) REFERENCES gamiarc_players(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_favorites (
  user_id INT UNSIGNED NOT NULL,
  game_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, game_id),
  FOREIGN KEY (user_id) REFERENCES gamiarc_players(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ranking_value is normalized so both directions use one ascending index.

CREATE TABLE IF NOT EXISTS user_game_records (
  user_id INT UNSIGNED NOT NULL,
  game_id VARCHAR(64) NOT NULL,
  category_id VARCHAR(64) NOT NULL,
  best_value INT UNSIGNED NOT NULL,
  ranking_value BIGINT NOT NULL,
  best_achieved_at DATETIME(3) NOT NULL,
  highest_level SMALLINT UNSIGNED NULL,
  rules_version SMALLINT UNSIGNED NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, game_id, category_id),
  INDEX idx_rank (game_id, category_id, rules_version, ranking_value, best_achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES gamiarc_players(id),
  CHECK (best_value > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Conditional migrations for original tables. No stored routine privileges required.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='google_sub'),
  'ALTER TABLE gamiarc_players ADD COLUMN google_sub VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='password_hash' AND column_type='varchar(160)' AND is_nullable='NO'),
  'ALTER TABLE gamiarc_players MODIFY password_hash VARCHAR(160) CHARACTER SET ascii NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;


-- Account extensions. Random public aliases never derive from player names or email.

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='username'),
  'ALTER TABLE gamiarc_players ADD COLUMN username VARCHAR(32) CHARACTER SET ascii NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='email_verified_at'),
  'ALTER TABLE gamiarc_players ADD COLUMN email_verified_at DATETIME NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='avatar_url'),
  'ALTER TABLE gamiarc_players ADD COLUMN avatar_url VARCHAR(512) NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='status'),
  'ALTER TABLE gamiarc_players ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT ''active''', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='leaderboard_opt_in'),
  'ALTER TABLE gamiarc_players ADD COLUMN leaderboard_opt_in TINYINT(1) NOT NULL DEFAULT 0', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='last_login_at'),
  'ALTER TABLE gamiarc_players ADD COLUMN last_login_at DATETIME NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND column_name='updated_at'),
  'ALTER TABLE gamiarc_players ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

UPDATE gamiarc_players SET username=CONCAT('p_', LOWER(HEX(RANDOM_BYTES(8)))) WHERE username IS NULL;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND index_name='uq_gamiarc_players_username'),
  'CREATE UNIQUE INDEX uq_gamiarc_players_username ON gamiarc_players (username)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='player_game_data'),
  'INSERT IGNORE INTO user_favorites (user_id, game_id) SELECT player_id, game_id FROM player_game_data WHERE favourite=1', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='player_profiles'),
  'UPDATE gamiarc_players p JOIN player_profiles f ON f.player_id=p.id SET p.avatar_url=f.avatar_url WHERE p.avatar_url IS NULL AND f.avatar_url IS NOT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 3. Google identity uniqueness. Other keys are inline above.
SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='gamiarc_players' AND index_name='uq_player_google_sub'),
  'CREATE UNIQUE INDEX uq_player_google_sub ON gamiarc_players (google_sub)', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 4. No default players or game records.


-- Compatibility views share existing records. Do not grant runtime access to password views.

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='users'),
  'CREATE SQL SECURITY INVOKER VIEW users AS SELECT id,username,display_name,email,email_verified_at,password_hash,avatar_url,status,leaderboard_opt_in,last_login_at,created_at,updated_at FROM gamiarc_players', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='user_sessions'),
  'CREATE SQL SECURITY INVOKER VIEW user_sessions AS SELECT token_hash,player_id AS user_id,expires_at FROM gamiarc_player_sessions', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

SET @ddl = IF(NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='user_auth_accounts'),
  'CREATE SQL SECURITY INVOKER VIEW user_auth_accounts AS SELECT id AS user_id,''google'' AS provider,google_sub AS provider_account_id FROM gamiarc_players WHERE google_sub IS NOT NULL', 'DO 0');
PREPARE ga_step FROM @ddl;
EXECUTE ga_step;
DEALLOCATE PREPARE ga_step;

-- 5. Verification
SELECT DATABASE(), VERSION();
SELECT table_name FROM information_schema.tables WHERE table_schema=DATABASE() ORDER BY table_name;
SHOW COLUMNS FROM gamiarc_players;
SHOW INDEX FROM gamiarc_players;

-- Optional daily maintenance ONLY. Never run during installation or upgrade.
-- DELETE FROM gamiarc_player_sessions WHERE expires_at <= UTC_TIMESTAMP();
-- DELETE FROM gamiarc_player_attempts WHERE expires_at <= UTC_TIMESTAMP();

-- 6. Optional cleanup proposals ONLY. Never part of an import.

-- Retain legacy data. Prior application code never populated snapshots or achievements.
-- If custom writers existed, inspect exported JSON and map only comparable verified
-- metrics through the same improvement rules before retiring anything.
-- SELECT player_id,game_id,game_version,statistics_json,progress_json FROM player_game_data;
-- DROP TABLE player_game_data; -- only after verified best/favourite migration and backup
-- DROP TABLE player_profiles; -- first preserve preferences and verify private avatar paths
-- DROP TABLE player_achievements; -- only after independent archival of earned awards
-- Daily maintenance under a separate maintenance user:
-- DELETE FROM user_auth_tokens WHERE expires_at <= UTC_TIMESTAMP();
