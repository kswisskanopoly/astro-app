const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(self), payment=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
};

const PAGE_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "font-src 'self' data: https://fonts.gstatic.com",
  "frame-src 'none'",
  "upgrade-insecure-requests"
].join("; ");

export async function onRequest({ next }) {
  const response = await next();
  const headers = new Headers(response.headers);

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }

  const contentType = headers.get("content-type") || "";
  headers.set(
    "Content-Security-Policy",
    contentType.toLowerCase().includes("text/html")
      ? PAGE_CSP
      : "default-src 'none'; base-uri 'none'; frame-ancestors 'none'"
  );

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
