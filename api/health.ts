// MEOK API Gateway health check — /health
export const config = { runtime: "edge" };
export default async function handler() {
  return new Response(JSON.stringify({
    status: "not_ready",
    customer_routing_active: false,
    billing_active: false,
    reason: "identity_scope_quota_and_receipt_controls_not_accepted",
    service: "meok-api-gateway",
    stage: "scaffold",
    ts: new Date().toISOString(),
  }), { status: 503, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
