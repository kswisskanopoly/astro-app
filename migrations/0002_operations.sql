-- ASTRO operations foundation (free-tier D1).
-- This migration stores operational records only. Never store payment secrets,
-- card data, bank credentials, or raw Paystack authorization data here.

CREATE TABLE IF NOT EXISTS astro_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source TEXT NOT NULL DEFAULT 'website',
  name TEXT,
  email TEXT,
  phone TEXT,
  interest TEXT,
  plan_interest TEXT CHECK (plan_interest IS NULL OR plan_interest IN ('premium','vip','general')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','qualified','contacted','converted','not_a_fit','closed')),
  consent_to_contact INTEGER NOT NULL DEFAULT 0 CHECK (consent_to_contact IN (0,1)),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_astro_leads_status_created ON astro_leads(status, created_at);

CREATE TABLE IF NOT EXISTS astro_content_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_type TEXT NOT NULL CHECK (content_type IN ('learning_post','social_post','newsletter','product_update','research_note')),
  topic TEXT NOT NULL,
  draft TEXT,
  source_notes TEXT,
  channel TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','needs_review','approved','scheduled','published','rejected')),
  reviewer TEXT,
  reviewed_at TEXT,
  scheduled_at TEXT,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_astro_content_status ON astro_content_queue(status, created_at);

CREATE TABLE IF NOT EXISTS astro_ops_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_type TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','blocked','done','cancelled')),
  due_at TEXT,
  owner TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_astro_ops_tasks_status_due ON astro_ops_tasks(status, due_at);

CREATE TABLE IF NOT EXISTS astro_approval_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action_type TEXT NOT NULL CHECK (action_type IN ('payment_exception','refund','subscription_change','customer_message','content_publish','price_change','account_change','other')),
  reference_id TEXT,
  summary TEXT NOT NULL,
  proposed_payload TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','expired')),
  requested_by TEXT NOT NULL DEFAULT 'system',
  reviewed_by TEXT,
  decision_note TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_astro_approval_status ON astro_approval_queue(status, created_at);

CREATE TABLE IF NOT EXISTS astro_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_email TEXT NOT NULL,
  plan_code TEXT NOT NULL CHECK (plan_code IN ('premium_30d','vip_365d')),
  amount_kobo INTEGER NOT NULL CHECK (amount_kobo > 0),
  currency TEXT NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','expired','cancelled','payment_review')),
  provider TEXT NOT NULL CHECK (provider IN ('paystack','bank_transfer')),
  provider_reference TEXT UNIQUE,
  starts_at TEXT,
  expires_at TEXT,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_astro_subscriptions_customer ON astro_subscriptions(customer_email, status);
CREATE INDEX IF NOT EXISTS idx_astro_subscriptions_expiry ON astro_subscriptions(status, expires_at);

CREATE TABLE IF NOT EXISTS astro_ops_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('success','failure','needs_review','info')),
  message TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_astro_ops_events_created ON astro_ops_events(created_at);
