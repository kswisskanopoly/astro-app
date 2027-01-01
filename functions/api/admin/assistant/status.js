import { requireAdmin, adminError } from "../../../_lib/admin-auth.js";

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const configured = typeof env.GEMINI_API_KEY === "string" && env.GEMINI_API_KEY.length > 0;
  const enabled = env.ASTRO_AI_ENABLED !== "false";
  return Response.json({
    ok: true,
    provider: "Gemini",
    model: env.GEMINI_MODEL || "gemini-2.5-flash-lite",
    configured,
    enabled,
    website_endpoint: "/api/assistant/respond",
    whatsapp_webhook: "/api/whatsapp/webhook",
    status: configured && enabled ? "available" : enabled ? "missing_provider_key" : "disabled",
    note: "The provider key is never returned. Enable/disable is controlled by the ASTRO_AI_ENABLED Cloudflare environment variable."
  }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}