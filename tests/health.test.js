import test from "node:test";
import assert from "node:assert/strict";
import { onRequestGet } from "../functions/api/health.js";

const required = [
  "feedback",
  "astro_leads",
  "astro_content_queue",
  "astro_ops_tasks",
  "astro_approval_queue",
  "astro_subscriptions",
  "astro_ops_events",
  "astro_whatsapp_events",
  "astro_whatsapp_preferences",
  "astro_feedback_rate_limits",
  "astro_ai_rate_limits"
];

function database(tableNames) {
  return {
    prepare(sql) {
      assert.match(sql, /sqlite_master/);
      return {
        bind(...names) {
          assert.deepEqual(names, required);
          return {
            async all() {
              return { results: tableNames.map(name => ({ name })) };
            }
          };
        }
      };
    }
  };
}

test("health reports ready only when every expected D1 table exists", async () => {
  const response = await onRequestGet({ env: { DB: database(required) } });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.database_configured, true);
  assert.equal(body.database_ready, true);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("health reports degraded when the D1 schema is incomplete", async () => {
  const response = await onRequestGet({ env: { DB: database(required.slice(0, -1)) } });
  const body = await response.json();
  assert.equal(body.status, "degraded");
  assert.equal(body.database_configured, true);
  assert.equal(body.database_ready, false);
});

test("health reports degraded without a configured D1 binding", async () => {
  const response = await onRequestGet({ env: {} });
  const body = await response.json();
  assert.equal(body.status, "degraded");
  assert.equal(body.database_configured, false);
  assert.equal(body.database_ready, false);
});

test("health hides D1 exceptions and reports degraded", async () => {
  const DB = {
    prepare() {
      return {
        bind() {
          return { async all() { throw new Error("sensitive database detail"); } };
        }
      };
    }
  };
  const response = await onRequestGet({ env: { DB } });
  const body = await response.json();
  assert.equal(body.status, "degraded");
  assert.equal(JSON.stringify(body).includes("sensitive database detail"), false);
});
