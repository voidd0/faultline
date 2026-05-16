import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const jsonPath = path.join(root, "data", "truefoundry-proof.json");
const jsPath = path.join(root, "data", "truefoundry-proof.js");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const raw = fs.readFileSync(jsonPath, "utf8");
const proof = JSON.parse(raw);

assert(typeof proof.captured === "boolean", "`captured` must be a boolean");
assert(typeof proof.status === "string" && proof.status, "`status` is required");
assert(typeof proof.updated_at === "string" && proof.updated_at, "`updated_at` is required");
assert(typeof proof.sponsor_path === "string" && proof.sponsor_path, "`sponsor_path` is required");
assert(typeof proof.blocker_summary === "string" && proof.blocker_summary, "`blocker_summary` is required");
assert(typeof proof.smallest_next_action === "string" && proof.smallest_next_action, "`smallest_next_action` is required");
assert(typeof proof.next_trigger_deadline === "string" && proof.next_trigger_deadline, "`next_trigger_deadline` is required");
assert(Array.isArray(proof.required_artifacts), "`required_artifacts` must be an array");
assert(proof.proof && typeof proof.proof === "object", "`proof` object is required");

if (proof.captured) {
  assert(proof.proof.auth_method, "`proof.auth_method` is required when captured=true");
  assert(proof.proof.workspace, "`proof.workspace` is required when captured=true");
  assert(proof.proof.gateway_base_url, "`proof.gateway_base_url` is required when captured=true");
  assert(proof.proof.route_slug, "`proof.route_slug` is required when captured=true");
  assert(proof.proof.request?.timestamp, "`proof.request.timestamp` is required when captured=true");
  assert(proof.proof.request?.request_id, "`proof.request.request_id` is required when captured=true");
  assert(proof.proof.degradation_case?.type, "`proof.degradation_case.type` is required when captured=true");
  assert(proof.proof.response?.status, "`proof.response.status` is required when captured=true");
  assert(proof.proof.artifacts?.screenshot, "`proof.artifacts.screenshot` is required when captured=true");
}

const js = `window.__FAULTLINE_TRUEFOUNDRY_PROOF__ = ${JSON.stringify(proof, null, 2)};\n`;
fs.writeFileSync(jsPath, js, "utf8");

console.log(JSON.stringify({
  ok: true,
  captured: proof.captured,
  status: proof.status,
  json: path.relative(root, jsonPath),
  js: path.relative(root, jsPath)
}, null, 2));
