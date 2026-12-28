import { requireAdmin, adminError } from "../../../_lib/admin-auth.js";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return adminError("Operations database is unavailable.", 503);

  try {
    const queries = await Promise.all([
      env.DB.prepare("SELECT status, COUNT(*) AS total FROM astro_leads GROUP BY status").all(),
      env.DB.prepare("SELECT status, COUNT(*) AS total FROM astro_approval_queue GROUP BY status").all(),
      env.DB.prepare("SELECT status, COUNT(*) AS total FROM astro_content_queue GROUP BY status").all(),
      env.DB.prepare("SELECT status, COUNT(*) AS total FROM astro_subscriptions GROUP BY status").all(),
      env.DB.prepare("SELECT status, COUNT(*) AS total FROM astro_ops_tasks GROUP BY status").all(),
      env.DB.prepare("SELECT outcome, COUNT(*) AS total FROM astro_ops_events WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days') GROUP BY outcome").all()
    ]);

    const mapRows = result => Object.fromEntries((result.results || []).map(row => [row.status ?? row.outcome, Number(row.total)]));
    return json({
      ok: true,
      generated_at: new Date().toISOString(),
      period: "last_7_days_for_events",
      leads: mapRows(queries[0]),
      approvals: mapRows(queries[1]),
      content: mapRows(queries[2]),
      subscriptions: mapRows(queries[3]),
      tasks: mapRows(queries[4]),
      events_last_7_days: mapRows(queries[5])
    });
  } catch {
    return adminError("Operations summary is unavailable. Confirm the D1 migrations are applied.", 503);
  }
}
