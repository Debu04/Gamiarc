-- Read-only verification: select the GamiArc database first.
SELECT VERSION() AS db_version, DATABASE() AS selected_database, @@max_allowed_packet AS max_packet;
SELECT table_name FROM information_schema.tables WHERE table_schema=DATABASE() ORDER BY table_name;
SELECT table_name,column_name,column_type FROM information_schema.columns
WHERE table_schema=DATABASE() AND table_name IN ('game_ad_placements','ad_creatives','ad_image_assets','direct_campaigns','game_ad_settings','ad_advertisers','ad_provider_connections','ad_events')
ORDER BY table_name,ordinal_position;
SELECT COUNT(*) AS registered_games FROM game_ad_settings;
SELECT COUNT(*) AS registered_slots FROM game_ad_placements;
SELECT game_id,COUNT(*) AS slots,SUM(enabled) AS enabled_slots FROM game_ad_placements GROUP BY game_id ORDER BY game_id;
SELECT COUNT(*) AS stored_images,COALESCE(SUM(byte_size),0) AS total_bytes FROM ad_image_assets;
