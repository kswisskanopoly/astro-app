import test from "node:test";
import assert from "node:assert/strict";
import { answerWithAstroAI } from "../functions/_lib/live-ai.js";

test("ASTRO Live AI reports missing provider configuration without exposing secrets", async () => {
  const result = await answerWithAstroAI({}, "What is ASTRO?");
  assert.equal(result.ok, false);
  assert.equal(result.code, "AI_NOT_CONFIGURED");
  assert.match(result.answer, /WhatsApp/);
});

test("ASTRO Live AI can be paused by the server-side feature flag", async () => {
  const result = await answerWithAstroAI({ GEMINI_API_KEY: "test-key", ASTRO_AI_ENABLED: "false" }, "Hello");
  assert.equal(result.ok, false);
  assert.equal(result.code, "AI_DISABLED");
});

test("ASTRO Live AI calls the configured Gemini model and returns generated text", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestBody;
  globalThis.fetch = async (url, options) => {
    requestUrl = String(url);
    requestBody = JSON.parse(options.body);
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "ASTRO is an educational reference project." }] } }] }), { status: 200 });
  };
  try {
    const result = await answerWithAstroAI({ GEMINI_API_KEY: "test-key", GEMINI_MODEL: "gemini-2.5-flash-lite" }, "What is ASTRO?", "en");
    assert.equal(result.ok, true);
    assert.match(result.answer, /educational reference project/);
    assert.match(requestUrl, /gemini-2\.5-flash-lite:generateContent/);
    assert.match(requestUrl, /key=test-key/);
    assert.match(requestBody.system_instruction.parts[0].text, /Never invent or import religious/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
