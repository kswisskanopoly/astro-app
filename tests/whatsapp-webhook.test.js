import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { onRequestGet, onRequestPost } from "../functions/api/whatsapp/webhook.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const appSecret = "test-app-secret-for-webhook-signature";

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

function mockDb() {
  const seen = new Set();
  const calls = [];
  const preferences = new Map();
  return {
    seen,
    calls,
    preferences,
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async run() {
              calls.push({ sql, values });
              if (sql.startsWith("INSERT OR IGNORE")) {
                if (seen.has(values[0])) return { meta: { changes: 0 } };
                seen.add(values[0]);
                return { meta: { changes: 1 } };
              }
              if (sql.startsWith("DELETE")) {
                seen.delete(values[0]);
                return { meta: { changes: 1 } };
              }
              if (sql.startsWith("INSERT INTO astro_whatsapp_preferences")) {
                preferences.set(values[0], values[1]);
                return { meta: { changes: 1 } };
              }
              throw new Error("Unexpected SQL in webhook test.");
            },
            async first() {
              calls.push({sql,values});
              if (sql.startsWith("SELECT language FROM astro_whatsapp_preferences")) return {language:preferences.get(values[0])};
              throw new Error("Unexpected SQL read in webhook test.");
            }
          };
        }
      };
    }
  };
}

async function signedRequest(payload) {
  const body = typeof payload === "string" ? payload : JSON.stringify(payload);
  return new Request("https://astro.test/api/whatsapp/webhook", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hub-signature-256": await signature(body)
    },
    body
  });
}

const env = DB => ({
  DB,
  WHATSAPP_APP_SECRET: appSecret,
  WHATSAPP_GRAPH_API_VERSION: "v26.0",
  WHATSAPP_PHONE_NUMBER_ID: "123456789",
  WHATSAPP_ACCESS_TOKEN: "test-access-token",
  WHATSAPP_VERIFY_TOKEN: "test-verify-token"
});

test("WhatsApp webhook verification returns the challenge only for the configured token", async () => {
  const good = await onRequestGet({
    request: new Request("https://astro.test/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=abc123"),
    env: env(mockDb())
  });
  const bad = await onRequestGet({
    request: new Request("https://astro.test/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=abc123"),
    env: env(mockDb())
  });
  assert.equal(good.status, 200);
  assert.equal(await good.text(), "abc123");
  assert.equal(bad.status, 403);
});

test("WhatsApp webhook rejects missing configuration and invalid signatures", async () => {
  const missing = await onRequestPost({
    request: new Request("https://astro.test/api/whatsapp/webhook", { method: "POST", body: "{}" }),
    env: {}
  });
  const invalid = await onRequestPost({
    request: new Request("https://astro.test/api/whatsapp/webhook", {
      method: "POST",
      headers: { "x-hub-signature-256": "sha256=invalid" },
      body: "{}"
    }),
    env: env(mockDb())
  });
  assert.equal(missing.status, 503);
  assert.equal(invalid.status, 401);
});

test("WhatsApp webhook verifies raw-body HMAC, sends once and deduplicates retries", async () => {
  const DB = mockDb();
  const originalFetch = globalThis.fetch;
  const deliveries = [];
  globalThis.fetch = async (url, options) => {
    deliveries.push({ url: String(url), options });
    return new Response("{}", { status: 200 });
  };

  try {
    const payload = {
      object: "whatsapp_business_account",
      entry: [{
        changes: [{
          value: {
            messages: [{
              id: "wamid.test-message-1",
              from: "2348012345678",
              type: "text",
              text: { body: "hello" }
            }]
          }
        }]
      }]
    };
    const first = await onRequestPost({ request: await signedRequest(payload), env: env(DB) });
    const second = await onRequestPost({ request: await signedRequest(payload), env: env(DB) });

    assert.equal(first.status, 200);
    assert.deepEqual(await first.json(), { ok: true, handled: 1 });
    assert.equal(second.status, 200);
    assert.deepEqual(await second.json(), { ok: true, handled: 0 });
    assert.equal(deliveries.length, 1);
    assert.match(deliveries[0].url, /v26\.0\/123456789\/messages$/);
    const outbound = JSON.parse(deliveries[0].options.body);
    assert.equal(outbound.to, "2348012345678");
    assert.match(outbound.text.body, /Choose your ASTRO language/);
    assert.equal(DB.seen.has("wamid.test-message-1"), true);
    assert.deepEqual(DB.calls[0].values, ["wamid.test-message-1"]);
    assert.doesNotMatch(DB.calls[0].sql, /phone|text|body/i);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("WhatsApp webhook releases an event ID after failed delivery so Meta can retry", async () => {
  const DB = mockDb();
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = async () => {
    attempts += 1;
    return new Response("provider unavailable", { status: attempts === 1 ? 503 : 200 });
  };

  try {
    const payload = {
      object: "whatsapp_business_account",
      entry: [{
        changes: [{
          value: {
            messages: [{
              id: "wamid.retry-message",
              from: "2348012345678",
              type: "text",
              text: { body: "menu" }
            }]
          }
        }]
      }]
    };
    const failed = await onRequestPost({ request: await signedRequest(payload), env: env(DB) });
    assert.equal(failed.status, 500);
    assert.equal(DB.seen.has("wamid.retry-message"), false);

    const retried = await onRequestPost({ request: await signedRequest(payload), env: env(DB) });
    assert.equal(retried.status, 200);
    assert.deepEqual(await retried.json(), { ok: true, handled: 1 });
    assert.equal(attempts, 2);
    assert.equal(DB.seen.has("wamid.retry-message"), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("WhatsApp zodiac helper explains a named sign and classifies a birth date", async () => {
  const DB = mockDb();
  const originalFetch = globalThis.fetch;
  const replies = [];
  globalThis.fetch = async (_url, options) => {
    replies.push(JSON.parse(options.body).text.body);
    return new Response("{}", { status: 200 });
  };
  try {
    for (const [id, body] of [["wamid.zodiac-language","1"],["wamid.zodiac-aries","Please explain Aries"],["wamid.zodiac-date","My birthday is 1995-02-14"]]) {
      const payload = {object:"whatsapp_business_account",entry:[{changes:[{value:{messages:[{id,from:"2348012345678",type:"text",text:{body}}]}}]}]};
      const response = await onRequestPost({request:await signedRequest(payload),env:env(DB)});
      assert.equal(response.status,200);
    }
    assert.match(replies[1], /Your sign: Aries/);
    assert.match(replies[1], /Ruling planet: Mars/);
    assert.match(replies[2], /Your sign: Aquarius/);
    assert.match(replies[2], /Uranus/);
    assert.match(replies[2], /not scientific personality assessments/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("WhatsApp customer chooses and retains a preferred language", async () => {
  const DB = mockDb();
  const originalFetch = globalThis.fetch;
  const replies = [];
  globalThis.fetch = async (_url, options) => {
    replies.push(JSON.parse(options.body).text.body);
    return new Response("{}", {status:200});
  };
  try {
    const send = async (id, body) => {
      const payload={object:"whatsapp_business_account",entry:[{changes:[{value:{messages:[{id,from:"2348012345678",type:"text",text:{body}}]}}]}]};
      const response=await onRequestPost({request:await signedRequest(payload),env:env(DB)});
      assert.equal(response.status,200);
    };
    await send("wamid.lang-first","hello");
    assert.match(replies[0],/1 — English/);
    assert.match(replies[0],/2 — Hausa/);
    assert.match(replies[0],/3 — العربية/);
    assert.match(replies[0],/4 — Français/);
    await send("wamid.lang-hausa","2");
    assert.match(replies[1],/An canza harshenku zuwa Hausa/);
    await send("wamid.lang-menu","menu");
    assert.match(replies[2],/Barka da zuwa ASTRO/);
    await send("wamid.lang-change","LANGUAGE");
    assert.match(replies[3],/Choose your ASTRO language/);
    await send("wamid.lang-french","4");
    assert.match(replies[4],/Votre langue est maintenant le français/);
    await send("wamid.lang-french-menu","menu");
    assert.match(replies[5],/Bienvenue sur ASTRO/);
    assert.equal(DB.preferences.size,1);
    assert.equal([...DB.preferences.values()][0],"fr");
    assert.doesNotMatch(JSON.stringify(DB.calls),/2348012345678/);
  } finally {
    globalThis.fetch=originalFetch;
  }
});
