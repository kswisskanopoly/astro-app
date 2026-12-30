import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/_middleware.js";

test("Pages middleware applies security headers to Function-generated responses", async () => {
  const response = await onRequest({
    request: new Request("https://astro.test/api/health"),
    next: async () => Response.json({ ok: true })
  });
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(response.headers.get("strict-transport-security"), /includeSubDomains/);
  assert.equal(response.headers.get("content-security-policy"), "default-src 'none'; base-uri 'none'; frame-ancestors 'none'");
});

test("Pages middleware applies the strict application CSP to HTML responses", async () => {
  const response = await onRequest({
    request: new Request("https://astro.test/admin"),
    next: async () => new Response("<!doctype html>", { headers: { "Content-Type": "text/html; charset=utf-8" } })
  });
  const csp = response.headers.get("content-security-policy");
  assert.match(csp, /script-src 'self'/);
  assert.match(csp, /style-src 'self' https:\/\/fonts\.googleapis\.com/);
  assert.match(csp, /font-src 'self' data: https:\/\/fonts\.gstatic\.com/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
});
