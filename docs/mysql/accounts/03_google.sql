-- Run once after 01_create.sql. Existing email accounts remain password-only.
ALTER TABLE gamiarc_players
  MODIFY password_hash VARCHAR(160) CHARACTER SET ascii NULL,
  ADD COLUMN google_sub VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
  ADD UNIQUE INDEX uq_player_google_sub (google_sub);
