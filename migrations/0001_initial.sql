-- ASTRO D1 initial schema
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL CHECK (category IN ('suggestion', 'correction', 'accessibility', 'other')),
  name TEXT,
  email TEXT,
  message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 2000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
