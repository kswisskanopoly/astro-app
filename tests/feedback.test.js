import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/feedback.js";

function makeRequest(body, headers = {}) {
  return new Request("https://astro.test/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body
  });
}

function mockDb({ fail = false } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async run() {
              calls.push({ sql, values });
              if (fail) throw new Error("database unavailable");
              return { success: true };
            }
          };
        }
      };
    }
  };
}

test("feedback accepts a valid submission and stores normalized values", async () => {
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
  assert.deepEqual(DB.calls[0].values, [
    "suggestion", "A User", "person@example.com", "Please add more learning resources."
  ]);
});

test("feedback defaults an omitted category to other", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ message: "A useful improvement suggestion." })),
    env: { DB }
  });
  assert.equal(response.status, 201);
  assert.equal(DB.calls[0].values[0], "other");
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
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    error: "Feedback could not be saved. Please try again later."
  });
});


test("feedback honeypot accepts bot submissions without writing to D1", async () => {
  const DB = mockDb();
  const response = await onRequestPost({ request: makeRequest(JSON.stringify({ message: "This is a long enough message.", website: "filled-by-bot" })), env: { DB } });
  assert.equal(response.status, 202);
  assert.equal(DB.calls.length, 0);
});

test("feedback rejects cross-origin browser submissions", async () => {
  const DB = mockDb();
  const request = new Request("https://astro.test/api/feedback", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://attacker.test", "Sec-Fetch-Site": "cross-site" }, body: JSON.stringify({ message: "This is a long enough message." }) });
  const response = await onRequestPost({ request, env: { DB } });
  assert.equal(response.status, 403);
  assert.equal(DB.calls.length, 0);
});
