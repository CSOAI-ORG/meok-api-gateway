# MEOK API Gateway — release HOLD (research source)

**Status: NOT_READY. This repository is not approved for public customer routing, billing, attestations or compliance claims.**

This repository holds historical gateway prototypes under the MEOK / CSOAI research estate. Its source is **not proof** that api.meok.ai currently routes to this repository or a particular deployed revision. The production hostname, tunnel, origin and actual release chain must be independently established by authorised infrastructure owners.

The historical source contains development-only identity, quota, metering, response-signing and proxy logic which has not passed owner security acceptance. The source observation is not a claim that this prototype is currently deployed or exploited. Detailed review and test evidence remain in the existing private Council operations record.

This **draft quarantine** returns HTTP 503 before Edge calls or Express customer proxy routes can reach an upstream or bill. The Edge and Express health routes report NOT_READY, and the root listing identifies disabled customer routing. Original prototype logic remains readable for the security owner; do not remove these holds to activate it.

## Production acceptance, existing owners only

1. Bind the public hostname to exact DNS/tunnel/route, origin account, deployed source revision and owner before any production change.
2. Implement issuer-verified customer identity with audience, expiry, revocation, per-tool scope, human/agent mandates and safe bearer removal on forwarding.
3. Enforce durable atomic quotas, scoped billing, settlement reconciliation and independent delivered-bytes and recipient receipts; never equate a metering log with payment.
4. Use source-pinned, independent verifiable signatures and disclosures. A gateway-generated HMAC is not a public safety or compliance certification.
5. Perform no-network unit tests and approved sandbox negative controls for forged/expired bearer, replay, quota concurrency, cross-tenant scope, no settlement/unknown delivery, credential leakage and response failure.
6. Obtain an authorised security release decision and re-run protected CI. This research PR is not deployment approval.

## Offline regression

For Node.js 22 or later, without installing dependencies:

    node --experimental-strip-types --test tests/security-hold.test.mjs

These controls verify fail-closed responses, no outbound fetch in the Edge handler, Express source guard ordering and honest health metadata. They do not establish actual live routing, production security or qualified customer use.

## Licence

MIT. Repository owner CSOAI-ORG. [Council of AI](https://councilof.ai/) carries measurement evidence, not certification.
