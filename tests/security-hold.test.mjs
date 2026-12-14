import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import edgeHandler from "../api/v1/[slug]/[tool].ts";
import healthHandler from "../api/health.ts";
import rootHandler from "../api/index.ts";

test("Edge refuses all customer inputs without forwarding, billing or dummy bearer acceptance", async () => {
  const original = globalThis.fetch;
  const attempts = [];
  globalThis.fetch = (...args) => { attempts.push(args); throw new Error("OFFLINE_TEST_NO_NETWORK"); };
  try {
    const variants = [
      { path: "/v1/cobol-bridge/cobol.transform.records", method: "GET", auth: "Bearer synthetic-invalid-customer" },
      { path: "/v1/governance-pack/governance.audit-logger", method: "POST", auth: "Bearer synthetic-invalid-customer", body: "{}" },
      { path: "/v1/cobol-bridge/cobol.transform.records", method: "GET" },
      { path: "/v1/agent-commerce-payments/transfer", method: "GET", auth: "Bearer anything-long-enough" },
      { path: "/v1/not-in-catalog/tool", method: "GET", auth: "Bearer anything-long-enough" },
      { path: "/v1/cobol-bridge/cobol.transform.records", method: "OPTIONS", auth: "Bearer anything-long-enough" }
    ];
    for (const v of variants) {
      const headers = new Headers();
      if (v.auth) headers.set("authorization", v.auth);
      const r = await edgeHandler(new Request("https://example.invalid" + v.path, {method:v.method,headers,body:v.body}));
      assert.equal(r.status, 503, v.method + " " + v.path);
      assert.equal(r.headers.get("cache-control"), "no-store");
      const body = await r.json();
      assert.equal(body.error, "gateway_not_activated");
      assert.equal(body.state, "HOLD_UNVERIFIED_IDENTITY_METERING_AND_RECEIPT");
      assert.equal(body.customer_routing_active, false);
      assert.equal(body.billing_active, false);
    }
    assert.equal(attempts.length, 0, "no outbound fetch on any tested request");
  } finally { globalThis.fetch = original; }
});

test("Edge health declares the service not ready without a paid capability", async () => {
  const r = await healthHandler();
  assert.equal(r.status, 503);
  const body = await r.json();
  assert.equal(body.status, "not_ready");
  assert.equal(body.customer_routing_active, false);
  assert.equal(body.billing_active, false);
});

test("Root API discloses no live customer-routing claim", async () => {
  const r = await rootHandler();
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.status, "not_ready");
  assert.equal(body.customer_routing_active, false);
  assert.equal(body.billing_active, false);
  assert.match(body.routes["/v1/<slug>/<tool>"], /^NOT_ACTIVATED/);
});

test("Express hold comes before dev bearer validation and every proxy", () => {
  const src = readFileSync(new URL("../server.js", import.meta.url), "utf8");
  const guard = src.indexOf("HOLD_UNVERIFIED_CUSTOMER_IDENTITY_AND_BILLING");
  const auth = src.indexOf("app.use(verifySovereignIdentity)");
  const proxy = src.indexOf("app.use('/api/quantum'");
  assert.ok(guard > 0 && auth > guard && proxy > auth);
  assert.match(src, /return res\.status\(503\)\.json\(/);
});

test("Express health reports 503, not live billing or online success", () => {
  const src = readFileSync(new URL("../server.js", import.meta.url), "utf8");
  const health = src.slice(src.indexOf("app.get(['/health', '/api/health']"));
  assert.match(src, /app\.get\(\[\x27\/health\x27, \x27\/api\/health\x27\]/);
  assert.match(health, /res\.status\(503\)/);
  assert.match(health, /status: 'not_ready'/);
  assert.match(health, /billing: 'not_available'/);
  assert.doesNotMatch(health, /billing: 'active'/);
  assert.doesNotMatch(health, /status: 'online'/);
});

test("README does not advertise an unverified scaffold as customer-ready", () => {
  const docs = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(docs, /Status: NOT_READY/);
  assert.match(docs, /not approved for public customer routing/);
  assert.doesNotMatch(docs, /Production-ready/);
  assert.doesNotMatch(docs, /compliance built-in/);
});
