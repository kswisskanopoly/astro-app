import test from "node:test";
import assert from "node:assert/strict";
import { onRequestGet, onRequestPost } from "../functions/api/whatsapp/webhook.js";

const appSecret = "test-app-secret";

async function signature(body) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
  return "sha256=" + Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
}

test("WhatsApp webhook verification returns the challenge for the configured token", async () => {
  const request = new Request("https://astro.test/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=verify-me&hub.challenge=12345");
  const response = await onRequestGet({ request, env: { WHATSAPP_VERIFY_TOKEN: "verify-me" } });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "12345");
});

test("WhatsApp webhook verification rejects an incorrect token", async () => {
  const request = new Request("https://astro.test/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=12345");
  const response = await onRequestGet({ request, env: { WHATSAPP_VERIFY_TOKEN: "verify-me" } });
  assert.equal(response.status, 403);
});

test("WhatsApp webhook rejects unsigned events", async () => {
  const request = new Request("https://astro.test/api/whatsapp/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ object: "whatsapp_business_account", entry: [] })
  });
  const response = await onRequestPost({
    request,
    env: { WHATSAPP_APP_SECRET: appSecret, DB: {} }
  });
  assert.equal(response.status, 401);
});

test("WhatsApp webhook sends a menu reply for a signed inbound message", async () => {
  const payload = {
    object: "whatsapp_business_account",
    entry: [{
      changes: [{
        value: {
          messages: [{
            id: "wamid.test-message-1",
            from: "2348000000000",
            type: "text",
            text: { body: "hello" }
          }]
        }
      }]
    }]
  };
  const raw = JSON.stringify(payload);
  const calls = [];
  const db = {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async run() {
              calls.push({ sql, values });
              return { meta: { changes: 1 } };
            },
            async first() { return null; }
          };
        }
      };
    }
  };
  const originalFetch = globalThis.fetch;
  let outbound;
  globalThis.fetch = async (url, options) => {
    outbound = { url, options };
    return new Response(JSON.stringify({ messages: [{ id: "wamid.reply-1" }] }), { status: 200 });
  };

  try {
    const request = new Request("https://astro.test/api/whatsapp/webhook", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hub-signature-256": await signature(raw)
      },
      body: raw
    });
    const response = await onRequestPost({
      request,
      env: {
        DB: db,
        WHATSAPP_APP_SECRET: appSecret,
        WHATSAPP_GRAPH_API_VERSION: "v23.0",
        WHATSAPP_PHONE_NUMBER_ID: "123456789",
        WHATSAPP_ACCESS_TOKEN: "test-token"
      }
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, handled: 1 });
    assert.equal(calls.length, 1);
    assert.match(outbound.url, /graph\.facebook\.com\/v23\.0\/123456789\/messages$/);
    assert.equal(JSON.parse(outbound.options.body).to, "2348000000000");
    assert.match(JSON.parse(outbound.options.body).text.body, /preferred language/i);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
