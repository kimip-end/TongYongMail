CREATE TABLE IF NOT EXISTS mailboxes (
    id TEXT PRIMARY KEY,
    email_address TEXT NOT NULL COLLATE NOCASE UNIQUE,
    access_token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TEXT,
    is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS emails (
    id TEXT PRIMARY KEY,
    mailbox_id TEXT NOT NULL,
    recipient TEXT NOT NULL COLLATE NOCASE,
    sender TEXT,
    subject TEXT,
    text_body TEXT,
    html_body TEXT,
    message_id TEXT,
    received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read INTEGER NOT NULL DEFAULT 0,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (mailbox_id)
        REFERENCES mailboxes(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_emails_mailbox_received
ON emails(mailbox_id, received_at);

CREATE INDEX IF NOT EXISTS idx_emails_recipient_received
ON emails(recipient, received_at);