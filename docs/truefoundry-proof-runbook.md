# Faultline TrueFoundry proof runbook

This is the smallest honest path from the current blocked state to a sponsor-backed proof.

## Current blocker

- a real tenant now exists at `faultlinevd.truefoundry.cloud`
- the public gateway endpoint is reachable, but unauthenticated requests return `401`
- the verification email is already archived locally, and `/root/voiddo-ops/scripts/truefoundry_verification_probe.py` can extract the live verify-email URL into a private ops artifact bundle
- the tenant verify-email + login flow has not yet been completed because this runtime still cannot resolve `faultlinevd.truefoundry.cloud`
- there is still no stored AI Gateway key or route, and no sponsor-mode screenshot or video proof

## Smallest next action

Run the private bootstrap bundle, finish the first login for `faultlinevd.truefoundry.cloud` from a browser-capable runtime, and capture exactly one `Faultline` brownout run.

That run only needs to prove:

1. a real request entered a TrueFoundry surface
2. a degraded provider or model case was triggered or captured
3. the system selected a safe fallback or safe blocked outcome
4. request/response metadata and one screenshot were stored locally

## Fastest command path

```bash
cd /root
python3 voiddo-ops/scripts/truefoundry_bootstrap_bundle.py \
  --output-dir voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514
python3 voiddo-ops/scripts/truefoundry_dns_watch.py \
  --bundle-dir voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514
./voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514/run-when-dns-recovers.sh

cd /root/devpost-lab/devnetwork-ai-ml-2026
# fill TFY_API_KEY and TFY_ROUTE_SLUG in the generated env file after the first verified login
node scripts/capture-truefoundry-proof.mjs --env-file .env.truefoundry
```

The bundle command creates a private pack with the verify URL, ready env template,
one-command runner, and a readiness snapshot (`dns-watch-status.json`). The capture command then creates a dated run folder under
`artifacts/truefoundry-proof/runs/` with:

- `request.json`
- `response.json` or `response.txt`
- `summary.json`
- `curl-example.sh`

If the response is real and you also captured a screenshot, finalize the proof with:

```bash
cd /root/devpost-lab/devnetwork-ai-ml-2026
node scripts/capture-truefoundry-proof.mjs \
  --env-file .env.truefoundry \
  --write-proof \
  --screenshot artifacts/truefoundry-proof/screenshot.png \
  --video-notes artifacts/truefoundry-proof/video-notes.md
node scripts/sync-truefoundry-proof.mjs
```

## Exact artifact contract

Fill [data/truefoundry-proof.json](/root/devpost-lab/devnetwork-ai-ml-2026/data/truefoundry-proof.json) with:

- `captured=true`
- auth method
- workspace
- gateway base URL
- route slug
- request metadata
- degradation case summary
- response metadata
- screenshot path
- video note path if recorded
- raw log path if saved

Then run:

```bash
cd /root/devpost-lab/devnetwork-ai-ml-2026
node scripts/sync-truefoundry-proof.mjs
```

That regenerates [data/truefoundry-proof.js](/root/devpost-lab/devnetwork-ai-ml-2026/data/truefoundry-proof.js), which the demo reads automatically.

## Demo unlock rule

`truefoundry mode` may only stop showing the blocked state when the synced proof file says:

- `captured=true`
- request metadata exists
- response metadata exists
- degradation case exists
- screenshot path exists

## Next trigger before May 28, 2026

Capture one authenticated AI Gateway run for the `llm brownout` case and store it through the JSON contract above. As of `2026-05-14`, the tenant already exists, the verification email is already stored in the local archive, the mail-to-link extraction path is automated, and a private bootstrap bundle can now generate the ready runner/env pack on demand; the remaining missing inputs are a runtime that can resolve/open the tenant, the first gateway credentials/session, and one screenshot.
