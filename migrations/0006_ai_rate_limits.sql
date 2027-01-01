CREATE TABLE IF NOT EXISTS astro_ai_rate_limits (
  visitor_hash TEXT NOT NULL,
  bucket_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (visitor_hash, bucket_start)
);
CREATE INDEX IF NOT EXISTS idx_astro_ai_rate_limits_bucket
  ON astro_ai_rate_limits(bucket_start);
