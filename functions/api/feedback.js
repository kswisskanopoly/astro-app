const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Pragma": "no-cache"
  }
});

const isString = value => typeof value === "string";
const clean = (value, max) => isString(value) ? value.trim().slice(0, max) : "";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Feedback storage is not configured yet." }, 503);

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ error: "Submit feedback using the website form." }, 415);
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 6000) return json({ error: "Message is too large." }, 413);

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

  const allowed = new Set(["suggestion", "correction", "accessibility", "other"]);
  const category = clean(body.category, 24) || "other";
  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();
  const message = clean(body.message, 2000);

  if (!allowed.has(category)) return json({ error: "Choose a valid feedback topic." }, 400);
  if ((isString(body.name) && body.name.trim().length > 80) ||
      (isString(body.email) && body.email.trim().length > 254) ||
      !isString(body.message) || message.length < 10 || body.message.trim().length > 2000) {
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
