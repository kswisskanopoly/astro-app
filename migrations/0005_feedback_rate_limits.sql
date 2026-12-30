-- Short-lived feedback abuse controls.
-- Store only a one-way hash of the visitor IP and a 15-minute bucket.
-- The application prunes entries older than 24 hours.
CREATE TABLE IF NOT EXISTS astro_feedback_rate_limits (
  ip_hash TEXT NOT NULL,
  bucket_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (ip_hash, bucket_start)
);
CREATE INDEX IF NOT EXISTS idx_astro_feedback_rate_limits_bucket
  ON astro_feedback_rate_limits(bucket_start);
