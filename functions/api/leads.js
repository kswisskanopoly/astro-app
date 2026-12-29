const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }
});

const clean = (value, max) => {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
};

export async function onRequestPost({ request, env }) {
  if (env.ASTRO_LEADS_ENABLED !== "true" || env.ASTRO_LEADS_RATE_LIMIT_CONFIRMED !== "true") {
    return json({ error: "Lead capture is disabled until server-side rate limiting is configured." }, 503);
  }
  if (!env.DB) return json({ error: "Lead capture is temporarily unavailable." }, 503);

  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "Cross-site submissions are not accepted." }, 403);
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return json({ error: "Cross-origin submissions are not accepted." }, 403); }
    catch { return json({ error: "Invalid request origin." }, 403); }
  }

  const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return json({ error: "Submit the form using JSON." }, 415);
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    if (!/^\\d+$/.test(declaredLength)) {
      return json({ error: "Invalid request length." }, 400);
    }
    if (Number(declaredLength) > 5000) {
      return json({ error: "Submission is too large." }, 413);
    }
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return json({ error: "Please submit valid form data." }, 400);
  }
  if (new TextEncoder().encode(rawBody).byteLength > 5000) {
    return json({ error: "Submission is too large." }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "Please submit valid form data." }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Please submit a valid lead form." }, 400);
  }

  // Honeypot: accept silently so automated form fillers do not learn the rule.
  if (clean(body.website, 200)) return json({ ok: true }, 202);

  const name = clean(body.name, 80);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 32);
  const interest = clean(body.interest, 500);
  const plan = clean(body.plan_interest, 20) || "general";
  const consent = body.consent_to_contact === true;

  // Reject oversized fields instead of silently storing a truncated version.
  if ((body.name !== undefined && typeof body.name !== "string") ||
      (body.email !== undefined && typeof body.email !== "string") ||
      (body.phone !== undefined && typeof body.phone !== "string") ||
      (body.interest !== undefined && typeof body.interest !== "string") ||
      (typeof body.name === "string" && body.name.trim().length > 80) ||
      (typeof body.email === "string" && body.email.trim().length > 254) ||
      (typeof body.phone === "string" && body.phone.trim().length > 32) ||
      (typeof body.interest === "string" && body.interest.trim().length > 500) ||
      (body.plan_interest !== undefined && typeof body.plan_interest !== "string") ||
      (typeof body.plan_interest === "string" && body.plan_interest.trim().length > 20)) {
    return json({ error: "One or more form fields have an invalid type or exceed the allowed length." }, 400);
  }

  if (!consent) {
    return json({ error: "Please provide permission to be contacted before submitting." }, 400);
  }
  if (!email && !phone) {
    return json({ error: "Enter an email address or phone number so ASTRO can respond." }, 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Enter a valid email address." }, 400);
  }
  if (phone && !/^\+?[0-9()\s.-]{7,32}$/.test(phone)) {
    return json({ error: "Enter a valid phone number." }, 400);
  }
  if (!["premium", "vip", "general"].includes(plan)) {
    return json({ error: "Choose a valid area of interest." }, 400);
  }

  try {
    // Avoid repeated accidental submissions from the same contact in a short window.
    const duplicate = await env.DB.prepare(
      "SELECT id FROM astro_leads WHERE ((? <> '' AND email = ?) OR (? <> '' AND phone = ?)) AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-60 seconds') LIMIT 1"
    ).bind(email, email, phone, phone).first();

    if (duplicate) return json({ ok: true, message: "Your request has already been received." }, 200);

    const result = await env.DB.prepare(
      "INSERT INTO astro_leads (source, name, email, phone, interest, plan_interest, consent_to_contact) VALUES ('website', ?, ?, ?, ?, ?, 1)"
    ).bind(name || null, email || null, phone || null, interest || null, plan).run();

    await env.DB.prepare(
      "INSERT INTO astro_ops_events (event_type, entity_type, entity_id, outcome, message) VALUES ('lead.created', 'lead', ?, 'success', 'A visitor submitted a contact-consented enquiry.')"
    ).bind(String(result.meta?.last_row_id ?? "")).run();

    return json({ ok: true, message: "Thank you. Your enquiry has been received." }, 201);
  } catch {
    return json({ error: "Your enquiry could not be saved. Please try again later." }, 500);
  }
}
