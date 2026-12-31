"use strict";

function node(tag, text = "") {
  const element = document.createElement(tag);
  element.textContent = String(text ?? "");
  return element;
}

function renderTable(output, caption, columns, rows) {
  output.replaceChildren();
  if (!rows.length) {
    output.append(node("p", "No records for this view."));
    return;
  }
  const table = node("table");
  table.append(node("caption", caption));
  const header = node("tr");
  columns.forEach(([label]) => {
    const th = node("th", label);
    th.setAttribute("scope", "col");
    header.append(th);
  });
  const head = node("thead");
  head.append(header);
  table.append(head);
  const body = node("tbody");
  rows.forEach((row) => {
    const tr = node("tr");
    columns.forEach(([, value]) => tr.append(node("td", value(row))));
    body.append(tr);
  });
  table.append(body);
  output.append(table);
}

function filterFindings(findings, query, properties) {
  const term = query.trim().toLocaleLowerCase();
  return findings.filter((f) =>
    `${properties[f.property] ?? f.property} ${f.role} ${f.kind} ${f.date}`.toLocaleLowerCase().includes(term));
}

function renderInterpretation(output, answer, evidence) {
  output.replaceChildren();
  if (!answer) {
    output.append(node("p", "No AI interpretation is available. Review the computed results and evidence directly."));
    return;
  }
  output.append(node("h3", "AI interpretation — weekly context, scoped evidence links"), node("p", answer.summary));
  answer.links.forEach((link) => {
    const section = node("div");
    section.append(node("p", `Finding ${link.findingId.slice(0, 10)} — possible context, not a proven cause`));
    if (!link.evidenceIds.length) section.append(node("p", "No evidence is available. The cause is unknown."));
    link.evidenceIds.forEach((id) => {
      const source = evidence.find((e) => e.id === id);
      if (source) section.append(node("blockquote", `[${id}] ${source.text}`));
    });
    output.append(section);
  });
  output.append(node("h3", "Questions to investigate"));
  const list = node("ul");
  answer.questions.forEach((q) => list.append(node("li", q)));
  output.append(list);
}

async function api(path, body) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) {
    const csrf = await fetch("/api/csrf", { headers });
    if (!csrf.ok) throw new Error("Your session ended. Sign in again.");
    headers["X-CSRF-TOKEN"] = (await csrf.json()).token;
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(`/api/${path}`, { method: body === undefined ? "GET" : "POST",
    headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.error ?? `The request failed (${response.status}). Refresh or sign in again.`);
  }
  return response.status === 204 ? null : response.json();
}

if (document.querySelector("#schedule-workspace")) {
  const byId = (id) => document.getElementById(id);
  let release, state, run, finding, agentStatus = { configured: false };
  const property = (code) => release.properties[code] ?? code;
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const error = byId("action-error");
  let requestId = crypto.randomUUID();
  let reviewRequestId = crypto.randomUUID();
  let lastReviewPayload = "";
  let lastBatch = "";
  async function action(button, label, work) {
    const prior = button.textContent;
    error.hidden = true;
    button.disabled = true;
    button.textContent = label;
    byId("action-status").textContent = label;
    try { await work(); byId("action-status").textContent = "Saved. The view is up to date."; }
    catch (e) { error.hidden = false; error.textContent = e.message; byId("action-status").textContent = "Action not completed. Earlier saved results are kept."; }
    finally { button.disabled = false; button.textContent = prior; }
  }
  async function refresh(selected) {
    state = await api("state");
    const select = byId("run-select");
    select.replaceChildren();
    if (!state.runs.length) select.append(node("option", "No saved comparisons"));
    [...state.runs].reverse().forEach((r) => {
      const option = node("option", `${r.result.batchId} · ${r.createdAt} · ${r.stage}`);
      option.value = r.id;
      select.append(option);
    });
    select.value = selected ?? state.runs.at(-1)?.id ?? "";
    showRun();
  }
  function showRun() {
    run = state.runs.find((r) => r.id === byId("run-select").value);
    byId("result").hidden = !run;
    if (!run) return;
    finding = null;
    byId("finding-detail").hidden = true;
    byId("chat-answer").replaceChildren();
    byId("hours").textContent = `${run.result.totals.reduce((sum, t) => sum + t.delta, 0).toFixed(2)} h`;
    byId("findings-count").textContent = run.result.findings.length;
    byId("issues-count").textContent = run.result.issues.length;
    byId("stage").textContent = `${run.stage}${run.error ? `: ${run.error}` : ""}`;
    byId("ask").disabled = !agentStatus.configured || run.chatRequests >= 4;
    renderInterpretation(byId("interpretation"), run.interpretation, run.evidence);
    listFindings();
    renderTable(byId("labor-table"), "Canonical computed labor hours", [
      ["Property", (t) => property(t.property)], ["Date", (t) => t.date], ["Role", (t) => t.role],
      ["Plan h", (t) => t.planHours], ["Published h", (t) => t.publishedHours],
      ["Difference h", (t) => t.delta], ["Completeness", (t) => t.incomplete ? "Incomplete — review required" : "Complete"]
    ], run.result.totals);
    renderTable(byId("coverage-table"), "Changed hourly bins (staff-hours)", [
      ["Property", (c) => property(c.property)], ["Role", (c) => c.role], ["Local hour", (c) => c.hour],
      ["Plan", (c) => c.plan], ["Published", (c) => c.published], ["Difference", (c) => c.delta]
    ], run.result.coverage.filter((c) => c.delta !== 0));
    renderTable(byId("quality-table"), "Each excluded or uncertain input", [
      ["File / row", (i) => `${i.file} / ${i.row}`], ["Issue", (i) => i.code], ["What to check", (i) => i.message],
      ["Property", (i) => property(i.property)], ["Date", (i) => i.date ?? "All affected days"],
      ["Original excluded row", (i) => i.rawText ?? ""]
    ], run.result.issues);
    renderTable(byId("source-table"), "Source manifest", [
      ["Source", (s) => s.name], ["SHA-256", (s) => s.sha256], ["Input rows", (s) => s.rows], ["Valid unique rows", (s) => s.validRows],
      ["Original hash (source provenance)", (s) => s.originalSha256 ?? ""],
      ["Declared rows (source assertion)", (s) => s.declaredRows ?? ""]
    ], run.result.sources);
    byId("run-meta").textContent = `Run ${run.id} · ${run.createdAt} · started by ${run.reviewer}`;
    renderTable(byId("recurrence-table"), "Eight-week patterns — proposed recurrence threshold", [
      ["Property", (r) => property(r.property)], ["Role", (r) => r.role], ["Day", (r) => days[r.day]],
      ["Change", (r) => r.kind], ["Weeks", (r) => `${r.weeks} of 8`],
      ["Cumulative h", (r) => r.cumulativeHours], ["Magnitude h", (r) => r.magnitude],
      ["Provisional recurrence", (r) => r.provisionalRecurring ? "Meets proposed threshold" : "Below proposed threshold"]
    ], run.recurrence);
  }
  function listFindings() {
    const list = byId("finding-list");
    list.replaceChildren();
    const filtered = filterFindings(run.result.findings, byId("finding-search").value, release.properties);
    if (!filtered.length) list.append(node("p", "No findings match this filter."));
    filtered.forEach((f) => {
      const reviewed = state.reviews.filter((r) => r.findingId === f.id).at(-1);
      const button = node("button", `${property(f.property)} · ${f.date} · ${f.role} · ${f.kind} · ${f.hoursDelta} h · ${reviewed?.decision ?? "Needs review"}`);
      button.classList.add("finding-button");
      button.addEventListener("click", () => { finding = f; showFinding(); });
      list.append(button);
    });
  }
  function showFinding() {
    byId("finding-detail").hidden = false;
    byId("finding-title").textContent = `${property(finding.property)} · ${finding.role} · ${finding.kind}`;
    const block = (s) => s ? `${s.start} → ${s.end}; headcount ${s.headcount}` : "No block / group-level finding";
    byId("block-detail").textContent = `Plan: ${block(finding.plan)}\nPublished: ${block(finding.published)}`;
    byId("finding-completeness").textContent = finding.incomplete ? "Incomplete input. Do not treat this difference as a complete-day total." : "No incomplete-input flag for this finding.";
    const evidence = run.evidence.filter((e) => e.property === finding.property && e.date === finding.date && (!e.role || e.role === finding.role));
    byId("finding-evidence").replaceChildren(...(evidence.length ? evidence.map((e) => node("blockquote", `[${e.id}] ${e.text}`))
      : [node("p", "No evidence is available. The cause is unknown.")]));
    renderTable(byId("review-history"), "Decisions across unchanged reruns", [
      ["Reviewer", (r) => r.reviewer], ["Time", (r) => r.at], ["Decision", (r) => r.decision],
      ["Reason", (r) => r.reason], ["Simulated target", (r) => r.target],
      ["Contact / role", (r) => r.contactName ? `${r.contactName} · ${r.contactRole} · ${r.channel}` : "No escalation contact"],
      ["Original run", (r) => r.runId]
    ], state.reviews.filter((r) => r.findingId === finding.id));
    byId("reason").value = "";
    reviewRequestId = crypto.randomUUID();
    lastReviewPayload = "";
  }
  byId("run-select").addEventListener("change", showRun);
  byId("finding-search").addEventListener("input", () => { if (run) listFindings(); });
  byId("decision").addEventListener("change", () => {
    const escalating = byId("decision").value === "Escalate";
    byId("target").disabled = !escalating;
    byId("target").value = "";
    byId("reason").required = byId("decision").value === "Dismiss";
  });
  byId("run-form").addEventListener("submit", (event) => {
    event.preventDefault();
    action(byId("compare"), agentStatus.configured ? "Comparing and requesting interpretation…"
      : "Comparing without agent integration…", async () => {
      const batchId = byId("batch").value;
      if (lastBatch !== batchId) { requestId = crypto.randomUUID(); lastBatch = batchId; }
      const result = await api("runs", { batchId, requestId });
      requestId = crypto.randomUUID();
      await refresh(result.id);
    });
  });
  byId("review-form").addEventListener("submit", (event) => {
    event.preventDefault();
    action(byId("save-review"), "Saving decision…", async () => {
      const payload = { runId: run.id, findingId: finding.id, decision: byId("decision").value,
        reason: byId("reason").value, target: byId("target").value,
        expectedRevision: state.reviews.filter((r) => r.findingId === finding.id).length };
      const key = JSON.stringify(payload);
      if (lastReviewPayload && lastReviewPayload !== key) reviewRequestId = crypto.randomUUID();
      lastReviewPayload = key;
      await api("reviews", { ...payload, requestId: reviewRequestId });
      state = await api("state");
      listFindings();
      showFinding();
    });
  });
  byId("chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    action(byId("ask"), "Asking Foundry…", async () => {
      const answer = await api("chat", { runId: run.id, question: byId("question").value });
      renderInterpretation(byId("chat-answer"), answer.answer, answer.evidence);
    });
  });
  (async () => {
    try {
      agentStatus = await api("agent-status");
      byId("agent-status").textContent = agentStatus.state;
      release = await api("release");
      byId("release-notice").textContent = release.notice;
      byId("batch").replaceChildren();
      release.batches.forEach((b) => {
        const option = node("option", `${b.id} · week of ${b.week}`);
        option.value = b.id;
        byId("batch").append(option);
      });
      await refresh();
      byId("action-status").textContent = state.runs.length ? "Saved comparisons loaded." : "No comparisons yet. Choose a released week to start.";
      byId("batch").disabled = false;
      byId("compare").disabled = false;
    } catch (e) { error.hidden = false; error.textContent = e.message; byId("action-status").textContent = "Unable to load released inputs."; }
  })();
}

if (document.querySelector("#reset-form")) {
  document.querySelector("#reset-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("reset-status");
    try { await api("reset", { confirmation: document.getElementById("confirmation").value }); status.textContent = "Delivery results and review history cleared. Source fixtures and accounts are unchanged."; }
    catch (error) { status.textContent = error.message; }
  });
}
