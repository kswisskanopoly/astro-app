const json = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Feedback storage is not configured yet." }, 503);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 6000) return json({ error: "Message is too large." }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Please submit valid form data." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Please submit a valid feedback object." }, 400);
  const allowed = new Set(["suggestion", "correction", "accessibility", "other"]);
  const category = String(body.category || "other").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  if (!allowed.has(category)) return json({ error: "Choose a valid feedback topic." }, 400);
  if (name.length > 80 || email.length > 254 || message.length < 10 || message.length > 2000) return json({ error: "Check the name, email and message lengths. Message must be 10–2000 characters." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address or leave it blank." }, 400);
  try {
    await env.DB.prepare("INSERT INTO feedback (category, name, email, message) VALUES (?, ?, ?, ?)").bind(category, name || null, email || null, message).run();
    return json({ ok: true }, 201);
  } catch { return json({ error: "Feedback could not be saved. Please try again later." }, 500); }
}
