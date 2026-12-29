const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Pragma": "no-cache"
  }
});

const isString = value => typeof value === "string";
const clean = (value, max) => isString(value) ? value.trim() : "";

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
    if (!/^\d+$/.test(declaredLength)) {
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
  const category = body.category === undefined ? "other" : clean(body.category, 24);
  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();
  const message = clean(body.message, 2000);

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
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Enter a valid email address or leave it blank." }, 400);
  }

  try {
    await env.DB.prepare(
      "INSERT INTO feedback (category, name, email, message) VALUES (?, ?, ?, ?)"
    ).bind(category, name || null, email || null, message).run();
    return json({ ok: true }, 201);
  } catch {
    return json({ error: "Feedback could not be saved. Please try again later." }, 500);
  }
}
