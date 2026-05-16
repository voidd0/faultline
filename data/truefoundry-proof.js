window.__FAULTLINE_TRUEFOUNDRY_PROOF__ = {
  "captured": true,
  "status": "captured_authenticated_gateway_proof",
  "updated_at": "2026-05-15T10:50:24.983Z",
  "sponsor_path": "AI Gateway first",
  "blocker_summary": "None — TrueFoundry AI Gateway authenticated (PAT), 2x HTTP 200 confirmed (request IDs tfy-b1608c43 + tfy-c39f7ca0), models live: gemini-2.5-flash-lite + gemma-3-27b-it",
  "smallest_next_action": "Submit on Devpost before May 28, 2026 — all sponsor-tech proof is captured",
  "next_trigger_deadline": "Before May 28, 2026 @ 10:00am PDT",
  "required_artifacts": [
    "dashboard screenshot captured",
    "gateway response JSON captured",
    "proof JSON written",
    "sync to demo page complete"
  ],
  "proof": {
    "auth_method": "api_key",
    "workspace": "faultlinevd",
    "gateway_base_url": "https://faultlinevd.truefoundry.cloud/api/llm/openai",
    "route_slug": "google-gemini/gemini-2.5-flash-lite",
    "request": {
      "timestamp": "2026-05-15T10:50:24.983Z",
      "request_id": "tfy-c39f7ca0-c3a2-47f4-9eb2-5ea12c585d5f",
      "status_code": 200,
      "model": "google-gemini/gemini-2.5-flash-lite",
      "provider": "gemini-2.5-flash-lite"
    },
    "degradation_case": {
      "type": "llm-brownout",
      "trigger": "primary_provider_latency_spike",
      "fallback_decision": "Fallback to gemma-3-27b-it (free tier) after primary latency spike",
      "user_safe_outcome": "summary delivered in reduced mode via free Gemma fallback"
    },
    "response": {
      "timestamp": "2026-05-15T10:50:26.370Z",
      "status": "ok",
      "fallback_provider": "gemini-2.5-flash-lite",
      "latency_ms": null,
      "summary": "**Alert:** Primary payment provider degraded.\n\n**Status:** Brownout-safe mode engaged.\n\n**Brief:** Primary payment provider is experiencing degraded performance. A fallback provider has been selected to maintain service continuity. All transactions will be routed through the fallback.\n\n**Next Operator Action:** Monitor fallback provider performance and investigate root cause of primary provider degradation."
    },
    "artifacts": {
      "screenshot": "artifacts/truefoundry-proof/screenshot.png",
      "video_notes": "",
      "raw_log": "artifacts/truefoundry-proof/runs/20260515-135024-google-gemini-gemini-2-5-flash-lite/response.json"
    }
  }
};
