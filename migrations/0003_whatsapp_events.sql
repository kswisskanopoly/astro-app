-- WhatsApp Cloud API webhook deduplication.
-- Store only provider message IDs and timestamps; do not retain message text or phone numbers.
CREATE TABLE IF NOT EXISTS astro_whatsapp_events (
  message_id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_astro_whatsapp_events_received
  ON astro_whatsapp_events(received_at);
