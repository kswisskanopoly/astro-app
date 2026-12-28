import { requireAdmin, adminError, readJson } from "../../../_lib/admin-auth.js";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

export async function onRequestPatch({ request, env, params }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.DB) return adminError("Operations database is unavailable.", 503);

  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id < 1) return adminError("Invalid approval ID.", 400);

  const parsed = await readJson(request, 2000);
  if (parsed.error) return parsed.error;
  const decision = parsed.value.decision;
  // A client-supplied reviewer name is not an identity proof. This endpoint
  // uses one shared administrator credential, so record that fact honestly.
  const reviewer = "authenticated ASTRO administrator (shared token)";
  const note = typeof parsed.value.note === "string" ? parsed.value.note.trim().slice(0, 1000) : "";

  if (!["approved", "rejected"].includes(decision)) {
    return adminError("Decision must be approved or rejected.", 400);
  }
  if (!reviewer) return adminError("Reviewer identity is required.", 400);

  try {
    const result = await env.DB.prepare(
      "UPDATE astro_approval_queue SET status = ?, reviewed_by = ?, decision_note = ?, reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND status = 'pending'"
    ).bind(decision, reviewer, note || null, id).run();

    if (Number(result.meta?.changes || 0) !== 1) {
      return adminError("Approval not found or it has already been reviewed.", 409);
    }

    let auditRecorded = true;
    try {
      await env.DB.prepare(
        "INSERT INTO astro_ops_events (event_type, entity_type, entity_id, outcome, message, metadata_json) VALUES ('approval.decided', 'approval', ?, 'success', 'An authenticated administrator recorded an approval decision.', ?)"
      ).bind(String(id), JSON.stringify({ decision, reviewer })).run();
    } catch {
      auditRecorded = false;
    }

    return json({ ok: true, id, decision, reviewed_by: reviewer, audit_recorded: auditRecorded });
  } catch {
    return adminError("The decision could not be saved. Please retry or inspect the operations log.", 503);
  }
}
