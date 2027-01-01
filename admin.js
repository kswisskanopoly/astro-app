let adminToken = "";

const byId = id => document.getElementById(id);
const statusNode = byId("adminStatus");
const dashboard = byId("dashboard");
const summaryCards = byId("summaryCards");
const approvalsList = byId("approvalsList");
const approvalStatus = byId("approvalStatus");

function setStatus(node, message, isError = false) {
  node.textContent = message;
  node.dataset.state = isError ? "error" : "success";
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Authorization": "Bearer " + adminToken,
      ...(options.headers || {})
    },
    cache: "no-store"
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response.");
  }
  if (response.status === 401) {
    signOut();
    throw new Error("Administrator token was rejected. Sign in again.");
  }
  if (!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}

function addText(parent, tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value == null ? "" : String(value);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

function renderSummary(data) {
  summaryCards.replaceChildren();
  const groups = [
    ["Leads", data.leads],
    ["Approvals", data.approvals],
    ["Content", data.content],
    ["Subscriptions", data.subscriptions],
    ["Tasks", data.tasks],
    ["Events · 7 days", data.events_last_7_days]
  ];

  for (const [title, values] of groups) {
    const card = document.createElement("article");
    card.className = "card";
    addText(card, "h3", title);
    const list = document.createElement("ul");
    list.className = "list";
    for (const [key, value] of Object.entries(values || {})) {
      const item = document.createElement("li");
      item.textContent = key + ": " + value;
      list.appendChild(item);
    }
    if (!list.childElementCount) addText(card, "p", "No records yet.");
    else card.appendChild(list);
    summaryCards.appendChild(card);
  }
}

function renderApprovals(items) {
  approvalsList.replaceChildren();
  if (!items.length) {
    addText(approvalsList, "p", "There are no pending approvals.");
    return;
  }

  for (const item of items) {
    const card = document.createElement("article");
    card.className = "card";
    addText(card, "h3", item.summary || "Approval request");
    addText(card, "p", "Type: " + (item.action_type || "other"));
    addText(card, "p", "Reference: " + (item.reference_id || "Not supplied"));
    addText(card, "p", "Requested: " + (item.created_at || "Unknown"));
    addText(card, "p", "Requested by: " + (item.requested_by || "System"));

    const noteLabel = document.createElement("label");
    noteLabel.textContent = "Decision note (optional)";
    const note = document.createElement("textarea");
    note.maxLength = 1000;
    note.rows = 3;
    noteLabel.appendChild(note);
    card.appendChild(noteLabel);

    const actions = document.createElement("div");
    actions.className = "admin-actions";
    for (const decision of ["approved", "rejected"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = decision === "approved" ? "Approve" : "Reject";
      button.addEventListener("click", () => decide(item.id, decision, note.value, button));
      actions.appendChild(button);
    }
    card.appendChild(actions);
    approvalsList.appendChild(card);
  }
}

async function refreshAiManager() {
  const status = byId("aiManagerStatus");
  if (!status) return;
  try {
    const data = await api("/api/admin/assistant/status");
    byId("aiManagerProvider").textContent = data.provider || "—";
    byId("aiManagerModel").textContent = data.model || "—";
    byId("aiManagerWebsite").textContent = data.website_endpoint || "—";
    byId("aiManagerWhatsApp").textContent = data.whatsapp_webhook || "—";
    status.textContent = data.status === "available"
      ? "Live AI configured and enabled. Both customer channels use this assistant."
      : data.status === "disabled" ? "Live AI is disabled in Cloudflare environment settings."
      : "Live AI provider key is not configured. Add GEMINI_API_KEY as a server-side Cloudflare secret.";
  } catch (error) { status.textContent = "Unable to read AI status: " + error.message; }
}

async function refreshDashboard() {
  setStatus(approvalStatus, "Refreshing dashboard…");
  try {
    const [summary, approvals] = await Promise.all([
      api("/api/admin/ops/summary"),
      api("/api/admin/approvals?status=pending")
    ]);
    renderSummary(summary);
    renderApprovals(approvals.approvals || []);
    await refreshAiManager();
    setStatus(approvalStatus, "Updated " + new Date(summary.generated_at).toLocaleString());
  } catch (error) {
    setStatus(approvalStatus, error.message, true);
  }
}

async function decide(id, decision, note, button) {
  if (!window.confirm("Record this approval decision: " + decision + "?")) return;
  button.disabled = true;
  setStatus(approvalStatus, "Saving decision…");
  try {
    const result = await api("/api/admin/approvals/" + encodeURIComponent(String(id)), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, note })
    });
    setStatus(approvalStatus, "Decision saved. Audit record: " + (result.audit_recorded ? "recorded" : "not recorded; investigate immediately."));
    await refreshDashboard();
  } catch (error) {
    button.disabled = false;
    setStatus(approvalStatus, error.message, true);
  }
}

function signOut() {
  adminToken = "";
  byId("adminToken").value = "";
  dashboard.hidden = true;
  byId("signOutButton").hidden = true;
  byId("signInButton").hidden = false;
  summaryCards.replaceChildren();
  approvalsList.replaceChildren();
}

byId("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  const candidate = byId("adminToken").value.trim();
  if (candidate.length < 32 || candidate.length > 512) {
    setStatus(statusNode, "Enter the configured administrator token.", true);
    return;
  }
  adminToken = candidate;
  setStatus(statusNode, "Verifying administrator access…");
  try {
    const [summary] = await Promise.all([api("/api/admin/ops/summary")]);
    dashboard.hidden = false;
    byId("signOutButton").hidden = false;
    byId("signInButton").hidden = true;
    renderSummary(summary);
    await refreshDashboard();
    setStatus(statusNode, "Administrator access verified. Token remains in memory only.");
  } catch (error) {
    adminToken = "";
    setStatus(statusNode, error.message, true);
  }
});

byId("signOutButton").addEventListener("click", () => {
  signOut();
  setStatus(statusNode, "Signed out. The token has been cleared from this page.");
});
byId("refreshButton").addEventListener("click", refreshDashboard);
