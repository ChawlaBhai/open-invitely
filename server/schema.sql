-- Times are milliseconds. Keys and links are kept only as SHA-256.
-- There is no column for a guest's phone number, and none may be added: see docs/PRIVACY.md.
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL UNIQUE,      -- hash of the host's secret key
  data TEXT NOT NULL,                 -- as cleaned by web/src/shared/fields.mjs
  slips TEXT NOT NULL DEFAULT '{}',   -- corrections, written only by the server
  rev INTEGER NOT NULL DEFAULT 1,
  open TEXT NOT NULL DEFAULT '{"n":0,"on":false,"fns":[]}',   -- the open link: which one, running or stopped, which functions
  open_hash TEXT UNIQUE,              -- hash of its random part, empty while it is stopped
  made INTEGER NOT NULL,
  keep_until INTEGER NOT NULL         -- deleted by itself after this
);
CREATE INDEX IF NOT EXISTS events_keep ON events (keep_until);

CREATE TABLE IF NOT EXISTS helpers (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  made INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS helpers_event ON helpers (event);

CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  hash TEXT NOT NULL UNIQUE,          -- hash of the random part of the family's link
  helper TEXT,                        -- the helper who added them, if one did
  walkin INTEGER NOT NULL DEFAULT 0,  -- wrote their own name through the open link
  name TEXT NOT NULL,
  whole INTEGER NOT NULL DEFAULT 1,   -- "and family" after the name
  seats INTEGER NOT NULL DEFAULT 0,   -- 0: however many come
  fns TEXT NOT NULL,                  -- the ids of the functions they are invited to
  lang TEXT NOT NULL DEFAULT '',
  sent INTEGER,
  nudged INTEGER,
  told INTEGER,
  made INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS families_event ON families (event);

CREATE TABLE IF NOT EXISTS replies (
  family TEXT PRIMARY KEY REFERENCES families (id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  at INTEGER NOT NULL
);

-- Every stored file: photos, the picture a chat app shows ("face"), story images and PDFs.
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  kind TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  pos INTEGER NOT NULL DEFAULT 0,
  made INTEGER NOT NULL,
  until INTEGER
);
CREATE INDEX IF NOT EXISTS files_event ON files (event, kind);

CREATE TABLE IF NOT EXISTS store (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);   -- 'bytes': all files together
INSERT OR IGNORE INTO store (k) VALUES ('bytes');
CREATE TABLE IF NOT EXISTS daily (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, who));   -- `who` is a keyed hash that changes every day, never an address
CREATE TABLE IF NOT EXISTS trash (file TEXT PRIMARY KEY);   -- files whose delete failed, tried again every day
