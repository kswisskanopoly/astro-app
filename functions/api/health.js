const REQUIRED_TABLES = [
  "feedback",
  "astro_leads",
  "astro_content_queue",
  "astro_ops_tasks",
  "astro_approval_queue",
  "astro_subscriptions",
  "astro_ops_events",
  "astro_whatsapp_events",
  "astro_whatsapp_preferences",
  "astro_feedback_rate_limits",
  "astro_ai_rate_limits"
];

export async function onRequestGet({ env }) {
  let databaseReady = false;

  if (env.DB) {
    try {
      const placeholders = REQUIRED_TABLES.map(() => "?").join(", ");
      const result = await env.DB.prepare(
        `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN (${placeholders})`
      ).bind(...REQUIRED_TABLES).all();
      const found = new Set((result.results || []).map(row => row.name));
      databaseReady = REQUIRED_TABLES.every(name => found.has(name));
    } catch {
      // Keep health output generic; never expose database errors or schema details.
      databaseReady = false;
    }
  }

  return Response.json(
    {
      app: "ASTRO: YAHAYA ABDULLAHI",
      status: databaseReady ? "ok" : "degraded",
      database_configured: Boolean(env.DB),
      database_ready: databaseReady
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "Pragma": "no-cache",
        "X-Content-Type-Options": "nosniff"
      }
    }
  );
}
