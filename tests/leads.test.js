import test from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/leads.js";

function context(payload, options = {}) {
  const calls = [];
  const db = {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() {
              calls.push({ sql, values, method: "first" });
              return options.duplicate && sql.startsWith("SELECT") ? { id: 9 } : null;
            },
            async run() {
              calls.push({ sql, values, method: "run" });
              return { meta: { last_row_id: 17 } };
            }
          };
        }
      };
    }
  };
  const request = new Request("https://astro.test/api/leads", {
    method: "POST",
    headers: { "Content-Type": options.contentType || "application/json" },
    body: JSON.stringify(payload)
  });
  return { context: { request, env: { DB: db } }, calls };
}

const validLead = {
  name: "Test Learner",
  email: "learner@example.com",
  interest: "ASTRO learning resources",
  plan_interest: "general",
  consent_to_contact: true
};

test("rejects non-JSON content types", async () => {
  const { context: ctx } = context(validLead, { contentType: "application/jsonp" });
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 415);
});

test("rejects leads without contact consent", async () => {
  const { context: ctx } = context({ ...validLead, consent_to_contact: false });
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 400);
});

test("rejects oversized fields instead of silently truncating", async () => {
  const { context: ctx } = context({ ...validLead, name: "x".repeat(81) });
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 400);
});

test("silently accepts the honeypot without writing to the database", async () => {
  const { context: ctx, calls } = context({ ...validLead, website: "bot-filled" });
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 202);
  assert.equal(calls.length, 0);
});

test("stores a valid lead and its operational event", async () => {
  const { context: ctx, calls } = context(validLead);
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 201);
  assert.equal(calls.filter(call => call.method === "run").length, 2);
});

test("deduplicates a recent matching lead", async () => {
  const { context: ctx, calls } = context(validLead, { duplicate: true });
  const response = await onRequestPost(ctx);
  assert.equal(response.status, 200);
  assert.equal(calls.filter(call => call.method === "run").length, 0);
});
