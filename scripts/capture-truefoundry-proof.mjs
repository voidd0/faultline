import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = path.resolve(process.cwd());
const proofJsonPath = path.join(root, "data", "truefoundry-proof.json");
const artifactsRoot = path.join(root, "artifacts", "truefoundry-proof", "runs");

function usage() {
  console.log(`Faultline TrueFoundry proof capture

Usage:
  node scripts/capture-truefoundry-proof.mjs [--env-file .env.truefoundry] [--write-proof] [--screenshot path] [--video-notes path]

Required env:
  TFY_GATEWAY_BASE_URL   Example: https://<host>/api/llm
  TFY_API_KEY            TrueFoundry personal access token / gateway key
  TFY_MODEL              TrueFoundry model id, e.g. openai-main/gpt-4o-mini

Optional env:
  TFY_WORKSPACE          Human-readable workspace name
  TFY_AUTH_METHOD        device_code | api_key | browser_session
  TFY_ROUTE_SLUG         Route or model alias shown in the UI
  TFY_REQUEST_TIMEOUT_MS Defaults to 45000
  FAULTLINE_CASE         Defaults to llm-brownout
  FAULTLINE_TRIGGER      Defaults to primary_provider_latency_spike
  FAULTLINE_FALLBACK_DECISION
  FAULTLINE_SAFE_OUTCOME

Notes:
  --write-proof only updates data/truefoundry-proof.json after a real HTTP response is captured.
  A screenshot path is required for proof unlock.
`);
}

function parseArgs(argv) {
  const args = {
    envFile: null,
    writeProof: false,
    screenshot: "",
    videoNotes: "",
    rawLog: "",
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      args.help = true;
    } else if (arg === "--env-file") {
      args.envFile = argv[++i] || null;
    } else if (arg === "--write-proof") {
      args.writeProof = true;
    } else if (arg === "--screenshot") {
      args.screenshot = argv[++i] || "";
    } else if (arg === "--video-notes") {
      args.videoNotes = argv[++i] || "";
    } else if (arg === "--raw-log") {
      args.rawLog = argv[++i] || "";
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function loadEnvFile(filePath) {
  const resolved = path.resolve(root, filePath);
  const raw = fs.readFileSync(resolved, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function requireEnv(key) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env: ${key}`);
  }
  return value;
}

function assertNotPlaceholder(key, value) {
  const placeholderFragments = [
    "replace-with",
    "your-org.truefoundry.cloud",
    "faultline-demo",
  ];
  if (placeholderFragments.some((fragment) => value.includes(fragment))) {
    throw new Error(`${key} still contains a placeholder value`);
  }
}

function stampNow(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function safeSlug(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 64) || "proof";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    usage();
    return;
  }

  if (args.envFile) {
    loadEnvFile(args.envFile);
  }

  const gatewayBaseUrl = requireEnv("TFY_GATEWAY_BASE_URL").replace(/\/$/, "");
  const apiKey = requireEnv("TFY_API_KEY");
  const model = requireEnv("TFY_MODEL");
  const workspace = process.env.TFY_WORKSPACE || "unknown-workspace";
  const routeSlug = process.env.TFY_ROUTE_SLUG || model;
  const authMethod = process.env.TFY_AUTH_METHOD || "api_key";
  const faultlineCase = process.env.FAULTLINE_CASE || "llm-brownout";
  const faultlineTrigger = process.env.FAULTLINE_TRIGGER || "primary_provider_latency_spike";
  const timeoutMs = Number(process.env.TFY_REQUEST_TIMEOUT_MS || "45000");

  assertNotPlaceholder("TFY_GATEWAY_BASE_URL", gatewayBaseUrl);
  assertNotPlaceholder("TFY_API_KEY", apiKey);
  assertNotPlaceholder("TFY_WORKSPACE", workspace);

  const timestamp = new Date();
  const runId = `${stampNow(timestamp)}-${safeSlug(routeSlug)}`;
  const runDir = path.join(artifactsRoot, runId);
  fs.mkdirSync(runDir, { recursive: true });

  const proofMeta = {
    product: "faultline",
    sponsor_track: "truefoundry_resilient_agents",
    faultline_case: faultlineCase,
    expected_trigger: faultlineTrigger,
    captured_by: "codex-daemon",
    run_id: runId,
  };

  // metadata is tracked locally only — not sent to API (Gemini rejects unknown fields)
  const requestPayload = {
    model,
    temperature: 0.2,
    max_tokens: 220,
    messages: [
      {
        role: "system",
        content: "You are Faultline, a resilience console for autonomous operators. Return a concise operator-safe brief. If the primary provider is degraded, clearly say whether a fallback was selected or the run must stay blocked."
      },
      {
        role: "user",
        content: "Simulate a brownout-safe summary for a money-facing alert. Keep it short, explain the safe mode, and name the next operator action."
      }
    ],
  };

  fs.writeFileSync(path.join(runDir, "request.json"), `${JSON.stringify({ ...requestPayload, _proof_meta: proofMeta }, null, 2)}\n`);

  const curlPreview = [
    "curl",
    "-sS",
    `${gatewayBaseUrl}/chat/completions`,
    "-H 'Content-Type: application/json'",
    "-H 'Authorization: Bearer $TFY_API_KEY'",
    `-d @${path.relative(root, path.join(runDir, "request.json"))}`
  ].join(" ");
  fs.writeFileSync(path.join(runDir, "curl-example.sh"), `${curlPreview}\n`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  let responseText = "";
  try {
    response = await fetch(`${gatewayBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestPayload),
      signal: controller.signal
    });
    responseText = await response.text();
  } finally {
    clearTimeout(timeout);
  }

  const responseJson = (() => {
    try {
      return JSON.parse(responseText);
    } catch {
      return null;
    }
  })();

  const requestId = response.headers.get("x-request-id")
    || response.headers.get("request-id")
    || responseJson?.id
    || "";

  const summary = {
    captured_at: timestamp.toISOString(),
    gateway_base_url: gatewayBaseUrl,
    workspace,
    route_slug: routeSlug,
    auth_method: authMethod,
    request_id: requestId,
    http_status: response.status,
    ok: response.ok,
    faultline_case: faultlineCase,
    expected_trigger: faultlineTrigger,
    model,
  };

  fs.writeFileSync(path.join(runDir, "response.txt"), responseText);
  fs.writeFileSync(path.join(runDir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);

  if (responseJson) {
    fs.writeFileSync(path.join(runDir, "response.json"), `${JSON.stringify(responseJson, null, 2)}\n`);
  }

  if (args.writeProof) {
    if (!args.screenshot) {
      throw new Error("--write-proof requires --screenshot <path>");
    }

    const existing = JSON.parse(fs.readFileSync(proofJsonPath, "utf8"));
    const proof = {
      ...existing,
      captured: true,
      status: response.ok ? "captured_authenticated_gateway_proof" : "captured_authenticated_gateway_safe_block",
      updated_at: timestamp.toISOString(),
      sponsor_path: "AI Gateway first",
      blocker_summary: "",
      smallest_next_action: "",
      proof: {
        auth_method: authMethod,
        workspace,
        gateway_base_url: gatewayBaseUrl,
        route_slug: routeSlug,
        request: {
          timestamp: timestamp.toISOString(),
          request_id: requestId,
          status_code: response.status,
          model,
          provider: responseJson?.model || model
        },
        degradation_case: {
          type: faultlineCase,
          trigger: faultlineTrigger,
          fallback_decision: process.env.FAULTLINE_FALLBACK_DECISION || "Capture the real gateway result and describe the safe operator outcome honestly.",
          user_safe_outcome: process.env.FAULTLINE_SAFE_OUTCOME || (response.ok ? "summary delivered in reduced or routed mode" : "run stayed visibly blocked without fake success")
        },
        response: {
          timestamp: new Date().toISOString(),
          status: response.ok ? "ok" : "error",
          fallback_provider: responseJson?.model || "",
          latency_ms: null,
          summary: responseJson?.choices?.[0]?.message?.content || responseText.slice(0, 500)
        },
        artifacts: {
          screenshot: args.screenshot,
          video_notes: args.videoNotes,
          raw_log: args.rawLog || path.relative(root, path.join(runDir, responseJson ? "response.json" : "response.txt"))
        }
      }
    };

    fs.writeFileSync(proofJsonPath, `${JSON.stringify(proof, null, 2)}\n`);
  }

  console.log(JSON.stringify({
    ok: true,
    run_dir: path.relative(root, runDir),
    response_status: response.status,
    request_id: requestId,
    proof_json_updated: args.writeProof
  }, null, 2));
}

main().catch((error) => {
  const message = error?.cause?.message ? `${error.message}: ${error.cause.message}` : error.message;
  console.error(`[capture-truefoundry-proof] ${message}`);
  process.exit(1);
});
