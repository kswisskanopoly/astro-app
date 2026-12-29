import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/leads.js";

function makeRequest(body, headers = {}) {
  return new Request("https://astro.test/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body
  });
}

function mockDb({ duplicate = false, fail = false } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() {
              calls.push({ sql, values, method: "first" });
              if (fail) throw new Error("database unavailable");
              return duplicate ? { id: 1 } : null;
            },
            async run() {
              calls.push({ sql, values, method: "run" });
              if (fail) throw new Error("database unavailable");
              return { success: true, meta: { last_row_id: 7, changes: 1 } };
            }
          };
        }
      };
    }
  };
}

const leadEnv = DB => ({ DB, ASTRO_LEADS_ENABLED: "true", ASTRO_LEADS_RATE_LIMIT_CONFIRMED: "true" });

const validLead = {
  name: "Ada Learner",
  email: "ADA@example.com",
  interest: "Learning resources",
  plan_interest: "general",
  consent_to_contact: true
};

test("lead capture stores a valid contact-consented enquiry and audit event", async () => {
  const DB = mockDb();
  const response = await onRequestPost({ request: makeRequest(JSON.stringify(validLead)), env: leadEnv(DB) });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ok: true, message: "Thank you. Your enquiry has been received." });
  assert.equal(DB.calls.length, 3);
  assert.match(DB.calls[1].sql, /INSERT INTO astro_leads/);
  assert.deepEqual(DB.calls[1].values, ["Ada Learner", "ada@example.com", null, "Learning resources", "general"]);
  assert.match(DB.calls[2].sql, /INSERT INTO astro_ops_events/);
  assert.deepEqual(DB.calls[2].values, ["7"]);
});

test("lead capture rejects submissions without affirmative contact consent", async () => {
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ ...validLead, consent_to_contact: false })),
    env: leadEnv(mockDb())
  });
  assert.equal(response.status, 400);
});

test("lead capture requires at least one valid contact method", async () => {
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ name: "Ada", consent_to_contact: true })),
    env: leadEnv(mockDb())
  });
  assert.equal(response.status, 400);
});

test("lead capture accepts a valid phone-only enquiry", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ phone: "+234 801 234 5678", consent_to_contact: true })),
    env: leadEnv(DB)
  });
  assert.equal(response.status, 201);
  assert.equal(DB.calls[1].values[2], "+234 801 234 5678");
});

test("lead capture silently accepts the honeypot without writing to D1", async () => {
  const DB = mockDb();
  const response = await onRequestPost({
    request: makeRequest(JSON.stringify({ website: "bot-filled", ...validLead })),
    env: leadEnv(DB)
  });
  assert.equal(response.status, 202);
  assert.equal(DB.calls.length, 0);
});

test("lead capture rejects invalid content types, lengths and malformed JSON", async () => {
  const DB = mockDb();
  const wrongType = await onRequestPost({ request: makeRequest("{}", { "Content-Type": "text/plain" }), env: leadEnv(DB) });
  const badLength = await onRequestPost({ request: makeRequest("{}", { "Content-Length": "not-a-number" }), env: leadEnv(DB) });
  const oversized = await onRequestPost({ request: makeRequest("x".repeat(5001)), env: leadEnv(DB) });
  const malformed = await onRequestPost({ request: makeRequest("{"), env: leadEnv(DB) });
  assert.equal(wrongType.status, 415);
  assert.equal(badLength.status, 400);
  assert.equal(oversized.status, 413);
  assert.equal(malformed.status, 400);
});

test("lead capture rejects invalid field types, lengths, plans and contact details", async () => {
  const invalid = [
    { ...validLead, email: "invalid" },
    { ...validLead, phone: "abc" },
    { ...validLead, name: "x".repeat(81) },
    { ...validLead, interest: "x".repeat(501) },
    { ...validLead, plan_interest: "premium" + "x".repeat(30) },
    { ...validLead, plan_interest: "unknown" },
    { ...validLead, email: [] }
  ];
  for (const body of invalid) {
    const response = await onRequestPost({ request: makeRequest(JSON.stringify(body)), env: leadEnv(mockDb()) });
    assert.equal(response.status, 400);
  }
});

test("lead capture acknowledges a recent duplicate without inserting another lead", async () => {
  const DB = mockDb({ duplicate: true });
  const response = await onRequestPost({ request: makeRequest(JSON.stringify(validLead)), env: leadEnv(DB) });
  assert.equal(response.status, 200);
  assert.equal(DB.calls.length, 1);
  assert.match(DB.calls[0].sql, /SELECT id FROM astro_leads/);
});

test("lead capture fails closed without D1 and returns a generic database error", async () => {
  const disabled = await onRequestPost({ request: makeRequest(JSON.stringify(validLead)), env: { DB: mockDb() } });
  const unavailable = await onRequestPost({ request: makeRequest(JSON.stringify(validLead)), env: {} });
  const failed = await onRequestPost({ request: makeRequest(JSON.stringify(validLead)), env: leadEnv(mockDb({ fail: true })) });
  assert.equal(disabled.status, 503);
  assert.equal(unavailable.status, 503);
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { error: "Your enquiry could not be saved. Please try again later." });
});


test("lead capture accepts a valid numeric Content-Length header", async () => {
  const body = JSON.stringify(validLead);
  const DB = mockDb();
  const response = await onRequestPost({ request: makeRequest(body, { "Content-Length": String(new TextEncoder().encode(body).length) }), env: leadEnv(DB) });
  assert.equal(response.status, 201);
});
