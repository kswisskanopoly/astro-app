import test from "node:test";
import assert from "node:assert/strict";
import { readJson, requireAdmin } from "../functions/_lib/admin-auth.js";

const token = "astro-test-token-that-is-long-enough-123456";

function request(body, headers = {}) {
  return new Request("https://astro.test/api/admin/approvals/1", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...headers },
    body
  });
}

test("admin JSON parser accepts a valid JSON object", async () => {
  const result = await readJson(request(JSON.stringify({ decision: "approved" })));
  assert.deepEqual(result.value, { decision: "approved" });
  assert.equal(result.error, undefined);
});

test("admin JSON parser accepts JSON content type parameters", async () => {
  const result = await readJson(request("{}", { "Content-Type": "application/json; charset=utf-8" }));
  assert.deepEqual(result.value, {});
});

test("admin JSON parser rejects non-JSON content types", async () => {
  const result = await readJson(request("{}", { "Content-Type": "text/plain" }));
  assert.equal(result.error.status, 415);
});

test("admin JSON parser rejects malformed JSON", async () => {
  const result = await readJson(request("{"));
  assert.equal(result.error.status, 400);
});

test("admin JSON parser rejects arrays and primitive values", async () => {
  for (const body of ["[]", "null", "true", "42"]) {
    const result = await readJson(request(body));
    assert.equal(result.error.status, 400);
  }
});

test("admin JSON parser rejects oversized request bodies", async () => {
  const result = await readJson(request(JSON.stringify({ note: "x".repeat(100) })), 32);
  assert.equal(result.error.status, 413);
});

test("admin authentication rejects missing configuration", async () => {
  const response = await requireAdmin(request("{}"), {});
  assert.equal(response.status, 503);
});

test("admin authentication rejects missing and incorrect bearer tokens", async () => {
  const missing = await requireAdmin(request("{}"), { ASTRO_ADMIN_TOKEN: token });
  assert.equal(missing.status, 401);

  const incorrect = await requireAdmin(
    request("{}", { Authorization: "Bearer wrong-token-value-that-is-long-enough-123" }),
    { ASTRO_ADMIN_TOKEN: token }
  );
  assert.equal(incorrect.status, 401);
});

test("admin authentication accepts the configured bearer token", async () => {
  const response = await requireAdmin(
    request("{}", { Authorization: `Bearer ${token}` }),
    { ASTRO_ADMIN_TOKEN: token }
  );
  assert.equal(response, null);
});
