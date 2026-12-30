const json = (data, status = 200, extraHeaders = {}) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Pragma": "no-cache",
    ...extraHeaders
  }
});

const isString = value => typeof value === "string";
const clean = value => isString(value) ? value.trim() : "";

async function consumeFeedbackRateLimit(DB, request) {
  // Cloudflare supplies this edge-authenticated header; do not trust forwarded client headers.
  const ip = (request.headers.get("cf-connecting-ip") || "").trim();
  if (!ip || ip.length > 64) throw new Error("Trusted visitor address is unavailable.");

  // Store only a one-way, domain-separated hash; never persist the raw visitor IP.
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("ASTRO_FEEDBACK_RATE_LIMIT_V1:" + ip)
  );
  const ipHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const bucket = Math.floor(Date.now() / 900000); // 15-minute fixed window.

  await DB.prepare(
    "DELETE FROM astro_feedback_rate_limits WHERE bucket_start < ?"
  ).bind(bucket - 96).run();

  const accepted = await DB.prepare(
    "INSERT INTO astro_feedback_rate_limits (ip_hash, bucket_start, request_count) " +
    "VALUES (?, ?, 1) " +
    "ON CONFLICT(ip_hash, bucket_start) DO UPDATE SET request_count = request_count + 1 " +
    "WHERE request_count < ? RETURNING request_count"
  ).bind(ipHash, bucket, 5).first();

  return Boolean(accepted);
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Feedback storage is not configured yet." }, 503);

  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "Cross-site submissions are not accepted." }, 403);
  const origin = request.headers.get("origin");
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return json({ error: "Cross-origin submissions are not accepted." }, 403); }
    catch { return json({ error: "Invalid request origin." }, 403); }
  }

  const contentType = (request.headers.get("content-type") || "")
    .split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return json({ error: "Submit feedback using the website form." }, 415);
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\\d+$/.test(declaredLength)) {
      return json({ error: "Invalid request length." }, 400);
    }
    if (Number(declaredLength) > 6000) {
      return json({ error: "Message is too large." }, 413);
    }
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    return json({ error: "Please submit valid form data." }, 400);
  }
  if (new TextEncoder().encode(raw).byteLength > 6000) {
    return json({ error: "Message is too large." }, 413);
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Please submit valid form data." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Please submit a valid feedback object." }, 400);
  }

  // Honeypot: acknowledge automated form fillers without storing their payload.
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true }, 202);

  const allowed = new Set(["suggestion", "correction", "accessibility", "other"]);
  const category = body.category === undefined ? "other" : clean(body.category);
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const message = clean(body.message);

  if ((body.category !== undefined && !isString(body.category)) ||
      (body.name !== undefined && !isString(body.name)) ||
      (body.email !== undefined && !isString(body.email)) ||
      !isString(body.message)) {
    return json({ error: "One or more feedback fields have an invalid type." }, 400);
  }

  if (!allowed.has(category)) return json({ error: "Choose a valid feedback topic." }, 400);
  if (name.length > 80 || email.length > 254 ||
      (isString(body.name) && body.name.trim().length > 80) ||
      (isString(body.email) && body.email.trim().length > 254) ||
      message.length < 10 || message.length > 2000) {
    return json({ error: "Check the name, email and message lengths. Message must be 10–2000 characters." }, 400);
  }
  if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return json({ error: "Enter a valid email address or leave it blank." }, 400);
  }

  try {
    const withinLimit = await consumeFeedbackRateLimit(env.DB, request);
    if (!withinLimit) {
      return json(
        { error: "Too many feedback submissions. Please try again in 15 minutes." },
        429,
        { "Retry-After": "900" }
      );
    }

    await env.DB.prepare(
      "INSERT INTO feedback (category, name, email, message) VALUES (?, ?, ?, ?)"
    ).bind(category, name || null, email || null, message).run();
    return json({ ok: true }, 201);
  } catch {
    // Fail closed if the rate-limit table or trusted Cloudflare IP is unavailable.
    return json({ error: "Feedback is temporarily unavailable. Please try again later." }, 503);
  }
}
