import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/feedback.js";

function makeRequest(body, headers = {}) {
  return new Request("https://astro.test/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", ...headers },
    body
  });
}

function mockDb({ fail = false, limitExceeded = false } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() {
              calls.push({ sql, values, method: "first" });
              if (sql.includes("INSERT INTO astro_feedback_rate_limits")) {
                if (fail) throw new Error("database unavailable");
                return limitExceeded ? null : { request_count: 1 };
              }
              throw new Error("Unexpected D1 read.");
            },
            async run() {
              calls.push({ sql, values, method: "run" });
              if (fail && sql.startsWith("INSERT INTO feedback")) throw new Error("database unavailable");
              return { success: true, meta: { changes: 1 } };
            }
          };
        }
      };
    }
  };
}

const feedbackInsert = DB => DB.calls.find(call => call.sql.startsWith("INSERT INTO feedback"));

test("feedback accepts a valid submission, rate limits it and stores normalized values", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({
      category: "suggestion",
      name: "  A User  ",
      email: "  PERSON@example.com ",
      message: "  Please add more learning resources.  "
    })),
    env: { DB }
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(feedbackInsert(DB).values, [
    "suggestion", "A User", "person@example.com", "Please add more learning resources."
  ]);
  const limiter = DB.calls.find(call => call.sql.includes("INSERT INTO astro_feedback_rate_limits"));
  assert.ok(limiter);
  assert.equal(limiter.values[0].length, 64);
  assert.notEqual(limiter.values[0], "203.0.113.10");
  assert.match(limiter.sql, /RETURNING request_count/);
});

test("feedback defaults an omitted category to other", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "A useful improvement suggestion." })),
    env: { DB }
  });
  assert.equal(response.status, 201);
  assert.equal(feedbackInsert(DB).values[0], "other");
});

test("feedback rejects a non-JSON content type", async () => {
  const response = await onRequestPost({
    request: makeRequest("{}", { "Content-Type": "application/jsonp" }),
    env: { DB: mockDb() }
  });
  assert.equal(response.status, 415);
});

test("feedback rejects invalid content length", async () => {
  const response = await onRequestPost({
    request: makeRequest("{}", { "Content-Length": "invalid" }),
    env: { DB: mockDb() }
  });
  assert.equal(response.status, 400);
});

test("feedback rejects malformed JSON and non-object payloads", async () => {
  for (const body of ["{", "[]", "null", "true"]) {
    const response = await onRequestPost({
      request: makeRequest(body),
      env: { DB: mockDb() }
    });
    assert.equal(response.status, 400);
  }
});

test("feedback rejects invalid field types and unsupported categories", async () => {
  const invalid = [
    { category: 7, message: "This is a long enough message." },
    { name: {}, message: "This is a long enough message." },
    { email: [], message: "This is a long enough message." },
    { category: "unknown", message: "This is a long enough message." }
  ];
  for (const value of invalid) {
    const response = await onRequestPost({
      request: makeRequest(JSON.stringify(value)),
      env: { DB: mockDb() }
    });
    assert.equal(response.status, 400);
  }
});

test("feedback rejects short messages, oversized fields and invalid email", async () => {
  const invalid = [
    { message: "short" },
    { name: "x".repeat(81), message: "This is a long enough message." },
    { email: "not-an-email", message: "This is a long enough message." },
    { message: "x".repeat(2001) }
  ];
  for (const value of invalid) {
    const response = await onRequestPost({
      request: makeRequest(JSON.stringify(value)),
      env: { DB: mockDb() }
    });
    assert.equal(response.status, 400);
  }
});

test("feedback fails closed when D1 is not configured", async () => {
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "This is a long enough message." })),
    env: {}
  });
  assert.equal(response.status, 503);
});

test("feedback returns a generic error when D1 insert fails", async () => {
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "This is a long enough message." })),
    env: { DB: mockDb({ fail: true }) }
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: "Feedback is temporarily unavailable. Please try again later."
  });
});

test("feedback honeypot accepts bot submissions without writing to D1", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "This is a long enough message.", website: "filled-by-bot" })),
    env: { DB }
  });
  assert.equal(response.status, 202);
  assert.equal(DB.calls.length, 0);
});

test("feedback rejects cross-origin browser submissions", async () => {
  const DB = mockDb();
  const request = new Request("https://astro.test/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CF-Connecting-IP": "203.0.113.10",
      Origin: "https://attacker.test",
      "Sec-Fetch-Site": "cross-site"
    },
    body: JSON.stringify({ message: "This is a long enough message." })
  });
  const response = await onRequestPost({ request, env: { DB } });
  assert.equal(response.status, 403);
  assert.equal(DB.calls.length, 0);
});

test("feedback enforces a maximum of five submissions per visitor per 15-minute bucket", async () => {
  const DB = mockDb({ limitExceeded: true });
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "This is a long enough message." })),
    env: { DB }
  });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "900");
  assert.equal(feedbackInsert(DB), undefined);
});

test("feedback fails closed when Cloudflare's trusted visitor address is missing", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "This is a long enough message." }), { "CF-Connecting-IP": "" }),
    env: { DB }
  });
  assert.equal(response.status, 503);
  assert.equal(feedbackInsert(DB), undefined);
});
