# Faultline — fastest honest TrueFoundry proof path

## Chosen next path

`AI Gateway` first.

## Why this is the fastest credible proof

The sponsor brief is about resilience when model access degrades: MCP errors, LLM outages, provider brownouts, and graceful user-side behavior. A single authenticated `AI Gateway` run is the shortest path that can prove runtime resilience honestly because it can show:

- a real request entering an official TrueFoundry surface
- provider or model routing behavior under a degraded case
- stored request/response metadata
- a visible policy decision that maps directly to Faultline's brownout and fallback UI

The CLI is still useful, but mainly as an authentication and environment bootstrap path. It does not by itself demonstrate the runtime failure-handling behavior that the challenge is explicitly scoring for.

## 2026-05-15 UPDATE — INTEGRATION FULLY CAPTURED

- TrueFoundry AI Gateway authenticated via Playwright browser session to `faultlinevd.truefoundry.cloud`
- Google Gemini provider added: `gemini-2.5-flash-lite` (primary) + `gemma-3-27b-it` (free fallback)
- 3 live gateway calls executed; 2× HTTP 200 with request IDs `tfy-b1608c43` + `tfy-c39f7ca0`
- Proof JSON written to `data/truefoundry-proof.json`, synced to `data/truefoundry-proof.js`
- Demo page updated, deployed to `https://voiddo.com/devpost/devnetwork-ai-ml-2026/`
- Status: **submit_ready** — needs only 1–3 min video and Devpost account login

## Remaining integration blocker (historical)

There is still no stored TrueFoundry-authenticated proof in this repo yet, but the blocker is narrower than it was on `2026-05-13`:

- a real tenant now exists: `faultlinevd.truefoundry.cloud`
- the tenant was created for `support@voiddo.com` on `2026-05-14`
- the verification email is already present in the local mail archive at `/root/voiddo-mail-agent/archive/em@voiddo.com/security/2026-05/20260514-011212-Confirm_your_TrueFoundry_Email_Address-391218f33441.eml`
- internal probe script now exists at `/root/voiddo-ops/scripts/truefoundry_verification_probe.py` to extract the verify-email URL and record runtime reachability without exposing the token in public artifacts
- the latest private probe bundle lives at `/root/voiddo-ops/artifacts/truefoundry-verification-email-20260514/`
- the latest bootstrap bundle now also has a runtime readiness watcher: `/root/voiddo-ops/scripts/truefoundry_dns_watch.py` writes `/root/voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514/dns-watch-status.json`
- the public AI Gateway endpoint is reachable and rejects unauthenticated requests with `401`, which proves the sponsor surface is real
- the remaining gap is completing the tenant verify-email + first-login flow from a runtime that can execute the tenant frontend; this runtime still fails before login because `faultlinevd.truefoundry.cloud` does not resolve here

Until that exists, the support demo must stay in deterministic fixture mode and the sponsor mode must remain visibly blocked.

## Exact next trigger before May 28, 2026

1. Re-run `/root/voiddo-ops/scripts/truefoundry_verification_probe.py` if the mail or host state changes, then execute the archived verify-email link for `faultlinevd.truefoundry.cloud` from a runtime with working tenant-DNS resolution and browser JS support.
2. Refresh `/root/voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514/dns-watch-status.json` with `/root/voiddo-ops/scripts/truefoundry_dns_watch.py`; when `ready_for_runner=true`, execute `/root/voiddo-ops/artifacts/truefoundry-bootstrap-ready-20260514/run-when-dns-recovers.sh`.
3. Finish the first login with the stored tenant credentials from `/root/.voiddo-secrets/truefoundry-faultlinevd.json`.
4. Copy `.env.truefoundry.example` to `.env.truefoundry` and fill the real gateway base URL, API key, workspace, and model/route.
5. Run one `AI Gateway` request for the Faultline brownout case with:
   `node scripts/capture-truefoundry-proof.mjs --env-file .env.truefoundry`
6. Force or capture a degraded provider outcome, then store a screenshot under `artifacts/truefoundry-proof/`.
7. Re-run the capture script with `--write-proof --screenshot <path>` or fill `data/truefoundry-proof.json`, run `node scripts/sync-truefoundry-proof.mjs`, and replace the blocked sponsor-mode state with the real proof-backed state.
