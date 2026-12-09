import {
  STATUSES, REPORTER_ID, seedReports, createReport, changeStatus,
  addMessage, messagesForResearcher, reportSummaryForResearcher,
} from "./core.mjs";

const storageKey = "signaldesk-p24-reports-v1";
const saved = readJson(storageKey);
let reports = Array.isArray(saved) && saved.length ? saved : structuredClone(seedReports);
let selectedId = reports[0]?.id ?? null;
let severityOnly = false;
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const html = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const safeHttpUrl = (value) => { try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? html(url.href) : ""; } catch { return ""; } };
const severityNames = { critical: "Juda yuqori", high: "Yuqori", medium: "O‘rta", low: "Past" };
const severityIcons = { critical: "⌁", high: "△", medium: "◈", low: "⌖" };
const team = { mk: { name: "M. Karimov", initials: "MK" }, sa: { name: "S. Aliyeva", initials: "SA" }, xt: { name: "X. Tolqinboyev", initials: "XT" }, "": { name: "Tayinlanmagan", initials: "—" } };

function readJson(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
function persist() { localStorage.setItem(storageKey, JSON.stringify(reports)); }
function updateReport(id, transform) { reports = reports.map((report) => report.id === id ? transform(report) : report); persist(); render(); }
function statusLabel(status) { return STATUSES[status] ?? status; }
function severityBadge(level) { return `<span class="severity sev-${html(level)}">${severityIcons[level] || "◈"} ${html(severityNames[level] || level)}</span>`; }
function statusMarkup(status) { return `<span class="status status-${html(status)}">${html(statusLabel(status))}</span>`; }

function filteredReports() {
  const query = $("#search").value.trim().toLocaleLowerCase("uz");
  const status = $("#status-filter").value;
  return reports.filter((report) => {
    const matchesQuery = !query || `${report.id} ${report.title} ${report.asset}`.toLocaleLowerCase("uz").includes(query);
    return matchesQuery && (status === "all" || report.status === status) && (!severityOnly || ["high", "critical"].includes(report.severity));
  }).sort((a, b) => b.id.localeCompare(a.id));
}

function renderRows() {
  const rows = filteredReports();
  $("#report-rows").innerHTML = rows.map((report) => {
    const assignee = team[report.assigneeId] || team[""];
    return `<tr data-report-id="${html(report.id)}" class="${report.id === selectedId ? "selected" : ""}">
      <td><div class="report-name"><span class="report-icon">${severityIcons[report.severity] || "◈"}</span><span><strong>${html(report.title)}</strong><small>${html(report.id)} · ${html(report.asset.split("/").pop().trim())}</small></span></div></td>
      <td>${severityBadge(report.severity)}</td><td>${statusMarkup(report.status)}</td>
      <td><span class="assignee"><span class="mini-avatar">${html(assignee.initials)}</span>${html(assignee.name)}</span></td>
      <td class="date-cell">${html(report.submittedAt)}</td><td class="row-arrow">↗</td></tr>`;
  }).join("");
  $("#empty-state").hidden = rows.length > 0;
  $("#results-count").textContent = `${rows.length} ta hisobot`;
  $("#nav-count").textContent = String(reports.length).padStart(2, "0");
  $("#title-count").textContent = String(reports.length).padStart(2, "0");
  $("#stat-open").textContent = String(reports.filter((report) => !["resolved", "rejected"].includes(report.status)).length).padStart(2, "0");
  $("#stat-high").textContent = String(reports.filter((report) => ["high", "critical"].includes(report.severity) && !["resolved", "rejected"].includes(report.status)).length).padStart(2, "0");
}

function renderMessages(report) {
  const messages = report.messages.map((message) => `<article class="message ${message.audience === "internal" ? "internal" : ""}"><div class="message-head"><span>${message.audience === "internal" ? "ICHKI IZOН · " : "TADQIQOTCHIGA · "}${html(message.author)}</span><span>${html(message.at)}</span></div><p>${html(message.text)}</p></article>`).join("");
  return `<div class="message-list">${messages || `<div class="empty-message">Hozircha xabar yo‘q.</div>`}</div>`;
}

function renderDetail() {
  const report = reports.find((item) => item.id === selectedId);
  if (!report) { $("#report-detail").innerHTML = `<p class="detail-description">Ko‘rish uchun hisobotni tanlang.</p>`; return; }
  const assigneeOptions = Object.entries(team).map(([id, person]) => `<option value="${html(id)}" ${report.assigneeId === id ? "selected" : ""}>${html(person.name)}</option>`).join("");
  $("#report-detail").innerHTML = `
    <div class="detail-id">${html(report.id)} <span>·</span> ${html(report.submittedAt)}</div>
    <h2 class="detail-title">${html(report.title)}</h2>
    <div class="detail-tags">${severityBadge(report.severity)} ${statusMarkup(report.status)}</div>
    <div class="detail-rule"></div>
    <div class="detail-fields">
      <div class="detail-field"><span>YUBORUVCHI</span><b>${html(report.reporter)}</b></div>
      <div class="detail-field"><span>MAS’UL</span><b>${html(report.assignee)}</b></div>
      <div class="detail-field"><span>TA’SIRLANGAN QISM</span><b>${html(report.asset)}</b></div>
      <div class="detail-field"><span>DALIL</span><b>${safeHttpUrl(report.evidence) ? `<a href="${safeHttpUrl(report.evidence)}" target="_blank" rel="noreferrer">Havolani ochish ↗</a>` : "Kiritilmagan"}</b></div>
    </div>
    <h3 class="detail-section-title">Kuzatilgan muammo</h3><p class="detail-description">${html(report.description)}</p>
    <h3 class="detail-section-title">Takrorlash qadamlari</h3><p class="detail-description">${html(report.steps)}</p>
    <div class="detail-rule"></div>
    <label class="detail-field"><span>MAS’ULNI BELGILASH</span><select class="detail-select" data-assignee>${assigneeOptions}</select></label>
    <div class="detail-actions"><button class="action-button" data-action="request-info">Ma’lumot so‘rash</button><button class="action-button" data-action="resolve">Hal qilindi</button><button class="action-button reject" data-action="reject">Rad etish</button><button class="action-button" data-action="review">Ko‘rib chiqish</button></div>
    <div class="detail-rule"></div><h3 class="detail-section-title">Muloqot tarixi <span class="private-note">· ichki izohlar faqat jamoaga ko‘rinadi</span></h3>
    ${renderMessages(report)}
    <form class="message-form" data-message-form><input name="message" maxlength="500" placeholder="Javob yoki izoh yozing…" aria-label="Xabar matni"><button title="Yuborish" aria-label="Xabarni yuborish">↑</button></form>
    <label class="internal-toggle"><input type="checkbox" name="internal"> Faqat jamoa ichida ko‘rinsin</label>`;
}

function renderMyReports() {
  const own = reports.filter((report) => reportSummaryForResearcher(report, REPORTER_ID));
  $("#my-reports").innerHTML = `<div class="my-reports-head"><span class="section-kicker">MENING XABARLARIM</span><b>${own.length}</b></div>${own.length ? own.map((report) => {
    const summary = reportSummaryForResearcher(report, REPORTER_ID);
    const lastPublic = summary.messages.at(-1);
    return `<article class="my-report"><div><b>${html(summary.id)}</b>${statusMarkup(summary.status)}</div><p>${html(summary.title)}</p>${lastPublic ? `<small>Jamoa: ${html(lastPublic.text)}</small>` : ""}</article>`;
  }).join("") : `<p class="my-reports-empty">Yuborgan xabarlaringiz shu yerda ko‘rinadi.</p>`}`;
}

function render() { renderRows(); renderDetail(); renderMyReports(); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800); }

function showView(name) {
  const mapping = { inbox: ["inbox-view", "Hisobotlar"], researcher: ["researcher-view", "Xabar yuborish"], program: ["program-view", "Dastur haqida"] };
  for (const [viewId] of Object.values(mapping)) $("#" + viewId).hidden = true;
  const [id, label] = mapping[name] || mapping.inbox;
  $("#" + id).hidden = false;
  $("#crumb-current").textContent = label;
  $$(".nav-item[data-view]").forEach((item) => item.classList.toggle("active", item.dataset.view === name));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-view]");
  if (nav) showView(nav.dataset.view);
  if (event.target.closest("#new-report")) showView("researcher");
  if (event.target.closest(".back-to-inbox")) showView("inbox");
  const row = event.target.closest("tr[data-report-id]");
  if (row) { selectedId = row.dataset.reportId; render(); }
  if (event.target.closest("#theme-toggle")) {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next; localStorage.setItem("p24-theme", next);
  }
  if (event.target.closest("#clear-filters")) { $("#search").value = ""; $("#status-filter").value = "all"; severityOnly = false; renderRows(); }
  if (event.target.closest("#severity-filter")) { severityOnly = !severityOnly; event.target.closest("#severity-filter").classList.toggle("filter-active", severityOnly); renderRows(); }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action) handleAction(action);
  if (event.target.closest("#confirmation-done")) { $("#confirm-dialog").close(); showView("inbox"); }
  if (event.target.closest("#cancel-action")) $("#action-dialog").close();
});

$("#search").addEventListener("input", renderRows);
$("#status-filter").addEventListener("change", renderRows);
$("#report-rows").addEventListener("click", (event) => {
  const row = event.target.closest("tr[data-report-id]");
  if (row) { selectedId = row.dataset.reportId; render(); }
});
$("#report-detail").addEventListener("change", (event) => {
  if (event.target.matches("[data-assignee]")) {
    const person = team[event.target.value] || team[""];
    updateReport(selectedId, (report) => ({ ...report, assigneeId: event.target.value, assignee: person.name }));
    showToast("Mas’ul xodim yangilandi.");
  }
});
$("#report-detail").addEventListener("submit", (event) => {
  if (!event.target.matches("[data-message-form]")) return;
  event.preventDefault();
  const form = event.target;
  const text = new FormData(form).get("message");
  const audience = $("input[name=internal]", $("#report-detail")).checked ? "internal" : "reporter";
  const report = reports.find((item) => item.id === selectedId);
  try { updateReport(selectedId, (current) => addMessage(current, { author: "X. Tolqinboyev", audience, text })); showToast(audience === "internal" ? "Ichki izoh qo‘shildi." : "Tadqiqotchiga javob yuborildi."); }
  catch (error) { showToast(error.message); }
});

function handleAction(action) {
  const report = reports.find((item) => item.id === selectedId);
  if (!report) return;
  if (action === "request-info") {
    openActionDialog(action);
  } else if (action === "reject") {
    openActionDialog(action);
  } else {
    const status = action === "resolve" ? "resolved" : "triage";
    updateReport(report.id, (current) => changeStatus(current, status));
    showToast(action === "resolve" ? "Hisobot hal qilindi." : "Hisobot ko‘rib chiqishga olindi.");
  }
}

function openActionDialog(action) {
  const isReject = action === "reject";
  const form = $("#action-form");
  form.dataset.action = action;
  $("#action-dialog-title").textContent = isReject ? "Hisobotni rad etish" : "Qo‘shimcha ma’lumot so‘rash";
  $("#action-dialog-copy").textContent = isReject
    ? "Rad etish sababini va tadqiqotchi bajarishi mumkin bo‘lgan keyingi amalni aniq yozing. Bu xabar tadqiqotchiga ko‘rinadi."
    : "Qaysi ma’lumot kerakligini va uni xavfsiz yuborish tartibini yozing. Bu xabar tadqiqotchiga ko‘rinadi.";
  $("#action-message").value = isReject
    ? "Namuna muhitida qayta tekshiruvda ta’sir tasdiqlanmadi. Agar qo‘shimcha dalil bo‘lsa, yangi hisobot bilan yuboring."
    : "Iltimos, namuna hisobdagi qayta tekshiruv natijasini yuboring.";
  $("#confirm-action").innerHTML = isReject ? "Sabab bilan rad etish <span>→</span>" : "So‘rov yuborish <span>→</span>";
  $("#action-dialog").showModal();
}

$("#action-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const report = reports.find((item) => item.id === selectedId);
  if (!report || !form.reportValidity()) return;
  const action = form.dataset.action;
  const message = $("#action-message").value.trim();
  const status = action === "reject" ? "rejected" : "needs-info";
  updateReport(report.id, (current) => addMessage(changeStatus(current, status), { author: "X. Tolqinboyev", audience: "reporter", text: message }));
  $("#action-dialog").close();
  showToast(action === "reject" ? "Hisobot sabab bilan rad etildi; javob tadqiqotchiga ko‘rinadi." : "Ma’lumot so‘rovi tadqiqotchiga yuborildi.");
});

$("#report-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  try {
    const report = createReport(values, reports);
    reports = [report, ...reports]; selectedId = report.id; persist(); render(); form.reset();
    $("#confirmation-copy").textContent = `${report.id} raqamli hisobot qabul qilindi. Holatni shu sahifadagi “Mening xabarlarim” bo‘limidan kuzatishingiz mumkin.`;
    $("#confirm-dialog").showModal();
  } catch (error) { showToast(error.message); }
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#search").focus(); showView("inbox"); }
  if (event.key === "Escape" && $("#confirm-dialog").open) $("#confirm-dialog").close();
});

render();
