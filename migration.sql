-- Admin username/password authentication. Passwords are PBKDF2 hashes; sessions store only SHA-256 token hashes.
CREATE TABLE IF NOT EXISTS admin_users (
    username TEXT PRIMARY KEY COLLATE NOCASE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    password_iterations INTEGER NOT NULL DEFAULT 310000,
    must_change_password INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (username) REFERENCES admin_users(username) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
    id TEXT PRIMARY KEY,
    ip_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_login_attempts_ip_time ON admin_login_attempts(ip_hash, created_at);

CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at);

-- Remove old public-signup rate-limit data; this build no longer offers public self-signup.
DROP TABLE IF EXISTS signup_events;

-- Enforce the requested 48-hour retention immediately.
DELETE FROM emails WHERE received_at < datetime('now', '-2 days');

-- Permanently clean legacy mailboxes that the previous dashboard only marked inactive.
DELETE FROM emails WHERE mailbox_id IN (SELECT id FROM mailboxes WHERE is_active = 0);
DELETE FROM mailboxes WHERE is_active = 0;
