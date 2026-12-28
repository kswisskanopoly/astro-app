import { requireAdmin, adminError } from "../../_lib/admin-auth.js";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return adminError("Operations database is unavailable.", 503);

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "pending";
  if (!["pending", "approved", "rejected", "expired", "all"].includes(status)) {
    return adminError("Invalid approval status filter.", 400);
  }

  try {
    const result = status === "all"
      ? await env.DB.prepare("SELECT id, action_type, reference_id, summary, status, requested_by, reviewed_by, decision_note, created_at, reviewed_at FROM astro_approval_queue ORDER BY created_at DESC LIMIT 100").all()
      : await env.DB.prepare("SELECT id, action_type, reference_id, summary, status, requested_by, reviewed_by, decision_note, created_at, reviewed_at FROM astro_approval_queue WHERE status = ? ORDER BY created_at ASC LIMIT 100").bind(status).all();

    return json({ ok: true, approvals: result.results || [] });
  } catch {
    return adminError("Approvals inbox is unavailable. Confirm the D1 migrations are applied.", 503);
  }
}
