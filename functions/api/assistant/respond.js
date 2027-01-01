import { answerWithAstroAI } from "../../_lib/live-ai.js";

const json = (data, status = 200) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Pragma": "no-cache" }
});

export async function onRequestPost({ request, env }) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "Cross-site requests are not accepted." }, 403);
  const origin = request.headers.get("origin");
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return json({ error: "Invalid request origin." }, 403); }
    catch { return json({ error: "Invalid request origin." }, 403); }
  }
  if ((request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "A JSON request is required." }, 415);
  }
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > 6000) return json({ error: "Question is too large." }, 413);
  let body;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 6000) return json({ error: "Question is too large." }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: "Please send a valid question." }, 400); }
  if (!env.DB) return json({ error: "AI support storage is not configured." }, 503);
  const ip = (request.headers.get("cf-connecting-ip") || "").trim();
  if (!ip || ip.length > 64) return json({ error: "Visitor verification is unavailable." }, 503);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ASTRO_AI_RATE_LIMIT_V1:" + ip));
  const visitorHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const bucket = Math.floor(Date.now() / 900000);
  try {
    await env.DB.prepare("DELETE FROM astro_ai_rate_limits WHERE bucket_start < ?").bind(bucket - 96).run();
    const accepted = await env.DB.prepare(
      "INSERT INTO astro_ai_rate_limits (visitor_hash, bucket_start, request_count) VALUES (?, ?, 1) " +
      "ON CONFLICT(visitor_hash, bucket_start) DO UPDATE SET request_count = request_count + 1 " +
      "WHERE request_count < 10 RETURNING request_count"
    ).bind(visitorHash, bucket).first();
    if (!accepted) return json({ error: "Too many questions. Please wait 15 minutes or contact human support." }, 429);
  } catch { return json({ error: "AI support is temporarily unavailable." }, 503); }
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (question.length < 2 || question.length > 3000) return json({ error: "Question must contain 2–3000 characters." }, 400);
  try {
    const result = await answerWithAstroAI(env, question, body.language || "auto");
    if (!result.ok) return json({ ok: false, answer: result.answer, code: result.code }, 503);
    return json({ ok: true, answer: result.answer });
  } catch {
    return json({ ok: false, answer: "I could not complete that response just now. Please try again or contact ASTRO human support on WhatsApp: https://wa.me/2349033030292" }, 502);
  }
}
