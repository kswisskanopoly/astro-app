-- Store only the customer's selected WhatsApp language against a one-way hash of the sender number.
-- Do not store raw phone numbers, message bodies, health details or religious consultation content.
CREATE TABLE IF NOT EXISTS astro_whatsapp_preferences (
  customer_key TEXT PRIMARY KEY,
  language TEXT NOT NULL CHECK (language IN ('en','ha','ar','fr')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
