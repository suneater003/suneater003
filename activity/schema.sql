-- One number per day. Nothing about who looked: no address, no browser, no time of day.
CREATE TABLE IF NOT EXISTS views (day TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID;
-- How many were counted in the current minute, for the speed limit. Old minutes are deleted.
CREATE TABLE IF NOT EXISTS pace (minute TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID;
-- "since": the day counting began. "contributions": the last good answer from GitHub.
CREATE TABLE IF NOT EXISTS facts (name TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID;
INSERT OR IGNORE INTO facts VALUES ('since', date('now'));
