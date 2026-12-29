const json = (data, status = 200) => Response.json(data, {
  status,
  headers: {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Pragma": "no-cache"
  }
});

export function adminError(message, status) {
  return json({ error: message }, status);
}

export async function requireAdmin(request, env) {
  const expected = env.ASTRO_ADMIN_TOKEN;
  if (typeof expected !== "string" || expected.length < 32) {
    return adminError("Admin access is not configured.", 503);
  }

  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer ([A-Za-z0-9._~-]{32,512})$/);
  if (!match) return adminError("Authentication required.", 401);

  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(match[1])),
    crypto.subtle.digest("SHA-256", encoder.encode(expected))
  ]);
  const a = new Uint8Array(providedHash);
  const b = new Uint8Array(expectedHash);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];

  if (difference !== 0) return adminError("Authentication failed.", 401);
  return null;
}

export async function readJson(request, maxBytes = 4000) {
  const contentType = (request.headers.get("content-type") || "")
    .split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return { error: adminError("A JSON request is required.", 415) };
  }

  const declared = request.headers.get("content-length");
  if (declared !== null) {
    const length = Number(declared);
    if (!Number.isSafeInteger(length) || length < 0) {
      return { error: adminError("Invalid request length.", 400) };
    }
    if (length > maxBytes) {
      return { error: adminError("Request is too large.", 413) };
    }
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    return { error: adminError("The request body could not be read.", 400) };
  }
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    return { error: adminError("Request is too large.", 413) };
  }

  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { error: adminError("A JSON object is required.", 400) };
    }
    return { value };
  } catch {
    return { error: adminError("Invalid JSON request.", 400) };
  }
}
