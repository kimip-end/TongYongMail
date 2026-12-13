CREATE TABLE IF NOT EXISTS storage_capacity_lock (
  lock_id INTEGER PRIMARY KEY CHECK (lock_id = 1),
  owner_token TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
