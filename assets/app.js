const fixtureData = {
  product: "faultline",
  mode: "fixture",
  mission: {
    id: "paid-funnel-triage",
    title: "paid funnel triage",
    summary: "A daemon-owned operator mission verifies a money-facing alert, drafts the safe next action, and either routes to a fallback provider or defers work without losing the job state.",
    business_value: "Protects revenue and user trust when the autonomy stack hits real dependency failures instead of silently dropping work.",
    guardrail: "Never mark the mission successful unless the underlying dependency actually recovered or the fallback completed with proof.",
    audience_promise: "Show the operator what degraded, what fallback was chosen, what risk remains, and what action comes next."
  },
  scorecard: {
    resilience_score: 91,
    safe_state: "degraded safe",
    proof_path: "not captured"
  },
  dependency_graph: [
    {
      lane: "healthy path",
      label: "primary route",
      detail: "intake -> queue governor -> mcp bridge -> primary llm -> upstream status probe -> operator summary"
    },
    {
      lane: "degraded path",
      label: "fallback route",
      detail: "intake -> queue governor -> local fixture evidence -> fallback llm profile or defer -> user-visible risk label -> operator next step"
    }
  ],
  scenarios: [
    {
      id: "mcp-failure",
      tab_label: "mcp failure",
      title: "MCP bridge times out during a mission-critical tool call",
      risk_label: "medium risk · safe degrade",
      symptom: "The operator asked for calendar + inbox evidence, but the MCP bridge exceeded the timeout and returned a transport error.",
      safe_fallback: "Freeze the job state, skip the missing MCP branch, and continue with the stored queue context plus the last healthy evidence snapshot.",
      user_status: "results partial but safe",
      retry_policy: "retry once after 90 seconds, then defer the MCP-dependent step to the repair lane",
      routing_change: "drop the job priority from immediate execution to guarded follow-up, while preserving any completed substeps",
      operator_next_step: "check MCP service health, inspect auth/token freshness, and replay only the missing branch once the bridge recovers",
      degrade_reason: "The system refuses to hallucinate external evidence. It keeps the mission open and explains which source went missing.",
      business_impact: "Prevents false confidence in customer-facing actions that depend on missing external state."
    },
    {
      id: "llm-brownout",
      tab_label: "llm brownout",
      title: "Primary LLM starts browning out with slow or partial responses",
      risk_label: "medium risk · fallback active",
      symptom: "Primary model latency crosses the brownout threshold and the completion stream stalls before a usable summary is produced.",
      safe_fallback: "Switch to a smaller bounded profile with stricter token limits and downgrade the output to a concise operator-safe brief.",
      user_status: "summary delivered in reduced mode",
      retry_policy: "stop long-form retries for 15 minutes and use the fallback profile for only high-priority runs",
      routing_change: "move narrative-heavy work to the backlog, keep alert triage and user-protection tasks on the fast lane",
      operator_next_step: "review provider latency, compare gateway-level error rates, and reopen rich responses only after stability recovers",
      degrade_reason: "The job still produces a useful answer, but it narrows the format to protect latency and cost during provider instability.",
      business_impact: "Keeps the operator informed during brownouts instead of timing out the whole incident queue."
    },
    {
      id: "queue-stall",
      tab_label: "queue stall",
      title: "Retry storm turns the queue into a stall instead of forward progress",
      risk_label: "high risk · circuit break",
      symptom: "The retry depth keeps growing, one lane is starving others, and the same job hash reappears without a fresh result.",
      safe_fallback: "Trip a queue circuit breaker, quarantine duplicate retries, and open one focused repair ticket instead of replaying the whole storm.",
      user_status: "mission deferred with queue guard",
      retry_policy: "no automatic retries until the queue-stall repair pass collapses duplicates and confirms a fresh candidate",
      routing_change: "boost watchdog and queue-repair jobs above normal growth work, while preserving the original revenue mission as pending",
      operator_next_step: "inspect stale retry age, unblock the first failing dependency, then release a single replay candidate back into the lane",
      degrade_reason: "The system protects the rest of the autonomy stack by refusing to let one bad retry pattern consume all throughput.",
      business_impact: "Stops hidden backlog growth from swallowing time windows for money-facing actions."
    },
    {
      id: "upstream-outage",
      tab_label: "upstream outage",
      title: "A target service health probe fails during a public-status check",
      risk_label: "high risk · external outage",
      symptom: "The upstream health endpoint returns repeated 5xx responses and cannot prove that the service is safe for user traffic.",
      safe_fallback: "Block any success claim, publish an operator-visible outage state, and switch downstream actions to wait-or-notify mode.",
      user_status: "service unavailable, no false green badge",
      retry_policy: "poll health with exponential backoff and require two clean checks before reopening normal execution",
      routing_change: "reroute user-facing automation to status updates and internal logging only; no checkout or messaging step continues blindly",
      operator_next_step: "verify whether the outage is local, vendor-side, or DNS/network related, then reopen the lane with timestamped proof",
      degrade_reason: "Customer trust matters more than throughput, so the system surfaces a hard warning instead of smoothing over the outage.",
      business_impact: "Avoids sending users into broken flows or treating an external outage like a successful run."
    }
  ],
  timeline: [
    {
      minute: "00",
      title: "mission enters the resilience console",
      detail: "The job arrives with a declared business goal, allowed dependencies, and a rule that partial evidence must be labeled as partial."
    },
    {
      minute: "03",
      title: "fault class is identified",
      detail: "The harness matches the incident pattern to one of four classes so the fallback policy is deterministic instead of improvised."
    },
    {
      minute: "06",
      title: "safe mode is selected",
      detail: "Faultline chooses a bounded fallback path, risk label, retry posture, and queue decision without pretending the primary path worked."
    },
    {
      minute: "10",
      title: "operator sees the next action",
      detail: "The console shows exactly what was skipped, what remains blocked, and what proof is required before a green state can return."
    }
  ],
  next_path: {
    chosen_path: "AI Gateway first",
    why_fastest: "The sponsor brief centers on LLM outages, brownouts, and graceful behavior across provider access. AI Gateway is the fastest credible proof because one authenticated routed request can demonstrate policy-level fallback, error capture, and provider-switch evidence without first standing up a larger agent deployment.",
    alternate_path: "CLI remains useful for environment setup and authenticated proof capture, but it is secondary to the runtime behavior proof that the challenge is explicitly asking for.",
    blocker: "No real TrueFoundry-authenticated request or gateway response artifact exists in this repo yet.",
    next_trigger: "Before May 28, 2026, capture one authenticated AI Gateway run with a forced provider degradation case, store the request/response metadata plus screenshot, and replace the blocked sponsor-mode badge with that proof."
  }
};

const sponsorModeState = {
  headline: "truefoundry mode is intentionally blocked",
  summary: "This artifact does not claim sponsor-tech integration yet. Unlocking TrueFoundry mode requires a real authenticated proof run, stored artifacts, and a visible before/after of the resilience policy in action.",
  checklist: [
    "TrueFoundry authentication configured locally",
    "One AI Gateway or official CLI run captured in this repo",
    "Request and response metadata stored",
    "Forced degradation case documented with timestamps",
    "Screenshot of the sponsor-backed mode added to the demo"
  ]
};

const truefoundryProof = window.__FAULTLINE_TRUEFOUNDRY_PROOF__ || null;

const fixtureBtn = document.querySelector("#fixtureBtn");
const truefoundryBtn = document.querySelector("#truefoundryBtn");
const modeSummary = document.querySelector("#modeSummary");
const payload = document.querySelector("#payload");
const missionTitle = document.querySelector("#missionTitle");
const missionBody = document.querySelector("#missionBody");
const scenarioTabs = document.querySelector("#scenarioTabs");
const scenarioPanel = document.querySelector("#scenarioPanel");
const graphGrid = document.querySelector("#graphGrid");
const timelineList = document.querySelector("#timelineList");
const nextBody = document.querySelector("#nextBody");
const resilienceScore = document.querySelector("#resilienceScore");
const modeBadge = document.querySelector("#modeBadge");
const jobBadge = document.querySelector("#jobBadge");
const safeState = document.querySelector("#safeState");
const proofBadge = document.querySelector("#proofBadge");

let activeScenarioId = fixtureData.scenarios[0].id;

function renderMission() {
  missionTitle.textContent = fixtureData.mission.title;
  missionBody.innerHTML = `
    <div class="mission-grid">
      <article class="detail-card">
        <small>mission summary</small>
        <p>${fixtureData.mission.summary}</p>
      </article>
      <article class="detail-card">
        <small>business value</small>
        <p>${fixtureData.mission.business_value}</p>
      </article>
      <article class="detail-card">
        <small>guardrail</small>
        <p>${fixtureData.mission.guardrail}</p>
      </article>
      <article class="detail-card">
        <small>audience promise</small>
        <p>${fixtureData.mission.audience_promise}</p>
      </article>
    </div>
  `;
}

function renderGraph() {
  graphGrid.innerHTML = fixtureData.dependency_graph.map(item => `
    <article class="graph-card">
      <span class="lane">${item.lane}</span>
      <small>${item.label}</small>
      <p>${item.detail}</p>
      <div class="graph-path">
        ${item.detail.split(" -> ").map(step => `<span>${step}</span>`).join("")}
      </div>
    </article>
  `).join("");
}

function renderTimeline() {
  timelineList.innerHTML = fixtureData.timeline.map(item => `
    <li data-minute="${item.minute}">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </li>
  `).join("");
}

function renderScenarioTabs() {
  scenarioTabs.innerHTML = fixtureData.scenarios.map((item) => `
    <button
      class="scenario-tab${item.id === activeScenarioId ? " active" : ""}"
      data-scenario-id="${item.id}"
      role="tab"
      aria-selected="${item.id === activeScenarioId ? "true" : "false"}"
    >
      ${item.tab_label}
    </button>
  `).join("");

  scenarioTabs.querySelectorAll("[data-scenario-id]").forEach((button) => {
    button.addEventListener("click", () => {
      activeScenarioId = button.getAttribute("data-scenario-id");
      renderScenarioTabs();
      renderScenarioPanel();
    });
  });
}

function renderScenarioPanel() {
  const scenario = fixtureData.scenarios.find((item) => item.id === activeScenarioId);
  scenarioPanel.innerHTML = `
    <article class="headline-card">
      <span class="risk">${scenario.risk_label}</span>
      <h3>${scenario.title}</h3>
      <p>${scenario.symptom}</p>
    </article>
    <div class="decision-grid">
      <article class="decision-card safe">
        <small>safe fallback</small>
        <p>${scenario.safe_fallback}</p>
      </article>
      <article class="decision-card warn">
        <small>user-facing status</small>
        <p>${scenario.user_status}</p>
      </article>
      <article class="decision-card">
        <small>retry or defer policy</small>
        <p>${scenario.retry_policy}</p>
      </article>
      <article class="decision-card">
        <small>queue or routing change</small>
        <p>${scenario.routing_change}</p>
      </article>
      <article class="decision-card">
        <small>operator next step</small>
        <p>${scenario.operator_next_step}</p>
      </article>
      <article class="decision-card blocked">
        <small>why this protects trust</small>
        <p>${scenario.degrade_reason}</p>
      </article>
      <article class="decision-card">
        <small>business impact</small>
        <p>${scenario.business_impact}</p>
      </article>
    </div>
  `;
}

function renderFixture() {
  fixtureBtn.classList.add("active");
  truefoundryBtn.classList.remove("active");
  fixtureBtn.setAttribute("aria-selected", "true");
  truefoundryBtn.setAttribute("aria-selected", "false");
  modeSummary.innerHTML = `
    <div class="status-card safe">
      <b>fixture mode is active</b>
      <p>This run is deterministic and support-demo-safe. Every failure class and every fallback decision below is backed by local fixture logic rather than an uncaptured sponsor integration.</p>
    </div>
  `;
  payload.textContent = JSON.stringify({
    mode: fixtureData.mode,
    mission_id: fixtureData.mission.id,
    scenario_ids: fixtureData.scenarios.map((item) => item.id),
    truefoundry_proof_captured: false,
    safe_claim_rule: "no green badge without proof"
  }, null, 2);
  resilienceScore.textContent = fixtureData.scorecard.resilience_score;
  modeBadge.textContent = "fixture";
  jobBadge.textContent = fixtureData.mission.title;
  safeState.textContent = fixtureData.scorecard.safe_state;
  proofBadge.textContent = fixtureData.scorecard.proof_path;
  renderMission();
  renderScenarioTabs();
  renderScenarioPanel();
  renderGraph();
  renderTimeline();
  nextBody.innerHTML = `
    <article class="next-card">
      <small>chosen sponsor path</small>
      <h3>${fixtureData.next_path.chosen_path}</h3>
      <p>${fixtureData.next_path.why_fastest}</p>
    </article>
    <article class="next-card">
      <small>alternate official path</small>
      <p>${fixtureData.next_path.alternate_path}</p>
    </article>
    <article class="next-card blocked">
      <small>remaining blocker</small>
      <p>${fixtureData.next_path.blocker}</p>
    </article>
    <article class="next-card">
      <small>next trigger before May 28, 2026</small>
      <p>${fixtureData.next_path.next_trigger}</p>
    </article>
  `;
}

function renderTrueFoundryBlocked() {
  const blockerSummary = truefoundryProof?.blocker_summary || fixtureData.next_path.blocker;
  const smallestNextAction = truefoundryProof?.smallest_next_action || fixtureData.next_path.next_trigger;
  const proofStatus = truefoundryProof?.status || "blocked_until_authenticated_proof";
  const updatedAt = truefoundryProof?.updated_at || "not captured";
  const requiredArtifacts = truefoundryProof?.required_artifacts || sponsorModeState.checklist;

  truefoundryBtn.classList.add("active");
  fixtureBtn.classList.remove("active");
  truefoundryBtn.setAttribute("aria-selected", "true");
  fixtureBtn.setAttribute("aria-selected", "false");
  modeSummary.innerHTML = `
    <div class="status-card blocked">
      <b>${sponsorModeState.headline}</b>
      <p>${sponsorModeState.summary}</p>
      <ul>${requiredArtifacts.map((item) => `<li>${item}</li>`).join("")}</ul>
    </div>
  `;
  payload.textContent = JSON.stringify({
    mode: "truefoundry",
    status: proofStatus,
    recommended_first_path: fixtureData.next_path.chosen_path,
    updated_at: updatedAt,
    blocker_summary: blockerSummary,
    smallest_next_action: smallestNextAction,
    missing_artifacts: ["auth_config", "request_metadata", "response_metadata", "degradation_capture", "screenshot"]
  }, null, 2);
  missionBody.innerHTML = `
    <div class="mission-grid">
      <article class="detail-card">
        <small>truth rule</small>
        <p>The sponsor-backed mode does not render synthetic incident results. It only shows the proof checklist until a real authenticated run exists in the repository.</p>
      </article>
      <article class="detail-card">
        <small>current blocker</small>
        <p>${blockerSummary}</p>
      </article>
      <article class="detail-card">
        <small>smallest next action</small>
        <p>${smallestNextAction}</p>
      </article>
      <article class="detail-card">
        <small>last blocker refresh</small>
        <p>${updatedAt}</p>
      </article>
    </div>
  `;
  scenarioTabs.innerHTML = "";
  scenarioPanel.innerHTML = `
    <article class="headline-card">
      <span class="risk">blocked sponsor mode</span>
      <h3>no fake badge, no fake incident playback.</h3>
      <p>TrueFoundry mode stays visibly blocked because the only honest sponsor claim is a stored official proof run, not a mock response painted as integration.</p>
    </article>
  `;
  graphGrid.innerHTML = `
    <article class="graph-card">
      <span class="lane">proof required</span>
      <small>unlock path</small>
      <p>authenticate -> run one AI Gateway request -> force or capture provider degradation -> store metadata -> screenshot sponsor mode</p>
      <div class="graph-path">
        <span>authenticate</span>
        <span>gateway request</span>
        <span>capture failure policy</span>
        <span>store proof</span>
        <span>unlock demo</span>
      </div>
    </article>
  `;
  timelineList.innerHTML = `
    <li data-minute="--">
      <strong>sponsor mode waits for real proof</strong>
      <p>The blocked state is itself part of the demo: Faultline shows what is missing instead of implying that TrueFoundry is already wired in.</p>
    </li>
  `;
  nextBody.innerHTML = `
    <article class="next-card">
      <small>fastest credible path</small>
      <h3>${fixtureData.next_path.chosen_path}</h3>
      <p>${fixtureData.next_path.why_fastest}</p>
    </article>
    <article class="next-card blocked">
      <small>what is still missing</small>
      <ul>${requiredArtifacts.map((item) => `<li>${item}</li>`).join("")}</ul>
    </article>
    <article class="next-card">
      <small>smallest next action</small>
      <p>${smallestNextAction}</p>
    </article>
  `;
  modeBadge.textContent = "blocked";
  jobBadge.textContent = fixtureData.mission.title;
  safeState.textContent = "proof required";
  proofBadge.textContent = "missing";
}

function renderTrueFoundryProof() {
  const proof = truefoundryProof?.proof || {};
  const request = proof.request || {};
  const response = proof.response || {};
  const degradationCase = proof.degradation_case || {};
  const artifacts = proof.artifacts || {};

  truefoundryBtn.classList.add("active");
  fixtureBtn.classList.remove("active");
  truefoundryBtn.setAttribute("aria-selected", "true");
  fixtureBtn.setAttribute("aria-selected", "false");
  modeSummary.innerHTML = `
    <div class="status-card safe">
      <b>truefoundry proof is captured</b>
      <p>This mode is backed by a stored sponsor-tech artifact. Faultline can now show the real runtime claim separately from fixture mode.</p>
    </div>
  `;
  payload.textContent = JSON.stringify({
    mode: "truefoundry",
    status: truefoundryProof.status,
    updated_at: truefoundryProof.updated_at,
    workspace: proof.workspace,
    route_slug: proof.route_slug,
    request_id: request.request_id,
    response_status: response.status,
    screenshot: artifacts.screenshot
  }, null, 2);
  missionBody.innerHTML = `
    <div class="mission-grid">
      <article class="detail-card">
        <small>auth path</small>
        <p>${proof.auth_method || "not recorded"}</p>
      </article>
      <article class="detail-card">
        <small>workspace</small>
        <p>${proof.workspace || "not recorded"}</p>
      </article>
      <article class="detail-card">
        <small>gateway route</small>
        <p>${proof.gateway_base_url || "not recorded"} ${proof.route_slug || ""}</p>
      </article>
      <article class="detail-card">
        <small>degradation case</small>
        <p>${degradationCase.type || "not recorded"} · ${degradationCase.fallback_decision || "fallback not recorded"}</p>
      </article>
    </div>
  `;
  scenarioTabs.innerHTML = "";
  scenarioPanel.innerHTML = `
    <article class="headline-card">
      <span class="risk">captured sponsor proof</span>
      <h3>${degradationCase.type || "truefoundry proof run"}</h3>
      <p>${degradationCase.trigger || response.summary || "Request and response metadata were captured for the sponsor-backed mode."}</p>
    </article>
    <div class="decision-grid">
      <article class="decision-card safe">
        <small>safe fallback</small>
        <p>${degradationCase.fallback_decision || "not recorded"}</p>
      </article>
      <article class="decision-card warn">
        <small>user-safe outcome</small>
        <p>${degradationCase.user_safe_outcome || "not recorded"}</p>
      </article>
      <article class="decision-card">
        <small>request metadata</small>
        <p>${request.timestamp || "not recorded"} · ${request.request_id || "missing id"} · ${request.provider || "provider missing"} / ${request.model || "model missing"}</p>
      </article>
      <article class="decision-card">
        <small>response metadata</small>
        <p>${response.timestamp || "not recorded"} · ${response.status || "status missing"} · ${response.fallback_provider || "fallback provider missing"} · ${response.latency_ms ?? "latency missing"} ms</p>
      </article>
      <article class="decision-card">
        <small>screenshot</small>
        <p>${artifacts.screenshot || "not recorded"}</p>
      </article>
      <article class="decision-card">
        <small>raw log</small>
        <p>${artifacts.raw_log || "not recorded"}</p>
      </article>
    </div>
  `;
  graphGrid.innerHTML = `
    <article class="graph-card">
      <span class="lane">captured path</span>
      <small>proof-backed route</small>
      <p>authenticate -> ${proof.route_slug || "gateway route"} -> ${degradationCase.type || "degradation case"} -> ${degradationCase.fallback_decision || "safe fallback"} -> stored metadata -> screenshot evidence</p>
      <div class="graph-path">
        <span>authenticate</span>
        <span>${proof.route_slug || "route"}</span>
        <span>${degradationCase.type || "degradation"}</span>
        <span>${degradationCase.fallback_decision || "fallback"}</span>
        <span>evidence stored</span>
      </div>
    </article>
  `;
  timelineList.innerHTML = `
    <li data-minute="01">
      <strong>real sponsor request entered the gateway</strong>
      <p>${request.timestamp || "timestamp missing"} · request id ${request.request_id || "missing"}.</p>
    </li>
    <li data-minute="02">
      <strong>degradation path was captured</strong>
      <p>${degradationCase.trigger || "trigger not recorded"}.</p>
    </li>
    <li data-minute="03">
      <strong>safe fallback or safe block was chosen</strong>
      <p>${degradationCase.fallback_decision || "fallback decision not recorded"}.</p>
    </li>
    <li data-minute="04">
      <strong>artifacts were written locally</strong>
      <p>${artifacts.screenshot || "screenshot missing"}${artifacts.video_notes ? ` · ${artifacts.video_notes}` : ""}</p>
    </li>
  `;
  nextBody.innerHTML = `
    <article class="next-card">
      <small>captured sponsor path</small>
      <h3>${truefoundryProof.sponsor_path || fixtureData.next_path.chosen_path}</h3>
      <p>${response.summary || "The sponsor-backed mode is now driven by stored request/response proof instead of fixture-only text."}</p>
    </article>
    <article class="next-card">
      <small>next trigger before May 28, 2026</small>
      <p>${truefoundryProof.next_trigger_deadline}</p>
    </article>
  `;
  modeBadge.textContent = "truefoundry";
  jobBadge.textContent = fixtureData.mission.title;
  safeState.textContent = response.status || "proof captured";
  proofBadge.textContent = "captured";
}

function renderTrueFoundryMode() {
  if (truefoundryProof?.captured) {
    renderTrueFoundryProof();
    return;
  }
  renderTrueFoundryBlocked();
}

fixtureBtn.addEventListener("click", renderFixture);
truefoundryBtn.addEventListener("click", renderTrueFoundryMode);

renderFixture();

// Live system section — safe DOM construction only, no innerHTML with external data
const liveGrid = document.getElementById("liveGrid");

function mkEl(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function scoreClass(n) {
  if (n >= 88) return "";
  return n >= 72 ? "warn" : "bad";
}

function renderLiveStats(d) {
  const dm = d.daemon_metrics || {};
  const incidents = d.incidents_in_log_window || [];
  const guardrails = d.active_guardrails || [];
  const frag = document.createDocumentFragment();

  const scoreCard = mkEl("div", "live-score-card");
  const scoreNum = mkEl("div", "live-score-number " + scoreClass(d.resilience_score), String(d.resilience_score));
  const scoreInfo = mkEl("div", "live-score-info");
  scoreInfo.appendChild(mkEl("p", "live-score-label", "live resilience score"));
  scoreInfo.appendChild(mkEl("p", "live-score-state", d.safe_state));
  scoreInfo.appendChild(mkEl("p", "live-score-meta", d.system));
  scoreCard.appendChild(scoreNum);
  scoreCard.appendChild(scoreInfo);
  frag.appendChild(scoreCard);

  [
    { label: "outbound sent today", val: String(dm.tells_sent_today ?? 0), note: (dm.tells_deferred ?? 0) + " deferred \xb7 " + (dm.tells_bounced ?? 0) + " bounced" },
    { label: "action backlog", val: String(dm.action_backlog_scanned ?? 0), note: (dm.action_backlog_covered ?? 0) + " already covered" },
    { label: "smm rows guarded", val: String(dm.smm_rows_guarded ?? 0), note: "duplicate-safe" },
    { label: "channel governor", val: (dm.channel_governor_decision || "unknown").replace(/_/g, " "), note: "active routing decision" }
  ].forEach(function(m) {
    var card = mkEl("div", "live-metric-card");
    card.appendChild(mkEl("small", null, m.label));
    card.appendChild(mkEl("strong", null, m.val));
    card.appendChild(mkEl("p", null, m.note));
    frag.appendChild(card);
  });

  var incCard = mkEl("div", "live-incidents-card");
  incCard.appendChild(mkEl("h3", null, "incidents handled safely in current log window"));
  incidents.forEach(function(inc) {
    var risk = inc.risk === "medium" ? "medium" : inc.risk === "high" ? "high" : "low";
    var row = mkEl("div", "live-incident");
    row.appendChild(mkEl("span", "live-incident-class " + risk, inc.class.replace(/-/g, " ")));
    row.appendChild(mkEl("span", null, inc.summary));
    row.appendChild(mkEl("span", "live-incident-resolution", inc.resolution));
    incCard.appendChild(row);
  });
  frag.appendChild(incCard);

  var grCard = mkEl("div", "live-guardrails");
  grCard.appendChild(mkEl("small", null, "active guardrails"));
  guardrails.forEach(function(g) {
    grCard.appendChild(mkEl("span", "guardrail-pill", g.replace(/_/g, " ")));
  });
  frag.appendChild(grCard);

  frag.appendChild(mkEl("p", "live-timestamp", "live.json generated " + d.generated_at + " \xb7 last runner ok " + d.last_runner_ok));

  liveGrid.textContent = "";
  liveGrid.appendChild(frag);
}

fetch("https://voiddo.com/devpost/devnetwork-ai-ml-2026/live.json")
  .then(function(r) { return r.ok ? r.json() : Promise.reject(r.status); })
  .then(renderLiveStats)
  .catch(function() { liveGrid.textContent = "live system data unavailable."; });
