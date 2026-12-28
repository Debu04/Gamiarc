-- Schedule daily. Expired sessions are already rejected by the API.
DELETE FROM gamiarc_player_sessions WHERE expires_at <= UTC_TIMESTAMP();
DELETE FROM gamiarc_player_attempts WHERE expires_at <= UTC_TIMESTAMP();
