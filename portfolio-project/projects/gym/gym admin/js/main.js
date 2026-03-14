/* Gym Admin Panel — mock data + UI behaviors (vanilla ES6) */

const Storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  del(key) {
    localStorage.removeItem(key);
  }
};

const Keys = {
  session: "gym_admin_session",
  ui: "gym_admin_ui",
  members: "gym_admin_members",
  trainers: "gym_admin_trainers",
  plans: "gym_admin_plans",
  messages: "gym_admin_messages",
  payments: "gym_admin_payments",
  settings: "gym_admin_profile"
};

const seed = {
  members: [
    { id: "MB-1001", name: "Ava Johnson", email: "ava@example.com", phone: "+1 202-555-0131", plan: "Elite", status: "Active", joined: "2026-01-12" },
    { id: "MB-1002", name: "Liam Smith", email: "liam@example.com", phone: "+1 202-555-0182", plan: "Standard", status: "Active", joined: "2025-12-02" },
    { id: "MB-1003", name: "Noah Brown", email: "noah@example.com", phone: "+1 202-555-0177", plan: "Basic", status: "Paused", joined: "2025-10-14" },
    { id: "MB-1004", name: "Mia Davis", email: "mia@example.com", phone: "+1 202-555-0163", plan: "Standard", status: "Active", joined: "2026-02-05" },
    { id: "MB-1005", name: "Sophia Wilson", email: "sophia@example.com", phone: "+1 202-555-0199", plan: "Elite", status: "Inactive", joined: "2025-08-22" }
  ],
  trainers: [
    { id: "TR-2001", name: "Jordan Lee", specialty: "Strength", phone: "+1 202-555-0108", email: "jordan.lee@example.com", status: "Active" },
    { id: "TR-2002", name: "Taylor Kim", specialty: "HIIT", phone: "+1 202-555-0120", email: "taylor.kim@example.com", status: "Active" },
    { id: "TR-2003", name: "Casey Patel", specialty: "Mobility", phone: "+1 202-555-0155", email: "casey.patel@example.com", status: "On Leave" }
  ],
  plans: [
    { id: "PL-3001", name: "Basic", price: 25, duration: "Monthly", perks: "Gym access", status: "Active" },
    { id: "PL-3002", name: "Standard", price: 45, duration: "Monthly", perks: "Gym + Classes", status: "Active" },
    { id: "PL-3003", name: "Elite", price: 79, duration: "Monthly", perks: "All access + Trainer consult", status: "Active" }
  ],
  messages: [
    { id: "MS-4001", from: "Ava Johnson", subject: "Freeze plan for 2 weeks", body: "Hi, I’ll be traveling. Can I freeze my plan for two weeks starting next Monday?", date: "2026-03-10", status: "Unread" },
    { id: "MS-4002", from: "Prospect: Mark", subject: "Trial session", body: "Do you offer a free trial session? What’s the best time this week?", date: "2026-03-09", status: "Read" },
    { id: "MS-4003", from: "Liam Smith", subject: "Billing question", body: "My card was charged twice. Can you check payment history for February?", date: "2026-03-07", status: "Unread" }
  ],
  payments: [
    { id: "PY-5001", member: "Ava Johnson", plan: "Elite", amount: 79, date: "2026-03-01", status: "Paid" },
    { id: "PY-5002", member: "Noah Brown", plan: "Basic", amount: 25, date: "2026-03-01", status: "Pending" },
    { id: "PY-5003", member: "Sophia Wilson", plan: "Elite", amount: 79, date: "2026-02-01", status: "Failed" },
    { id: "PY-5004", member: "Mia Davis", plan: "Standard", amount: 45, date: "2026-03-01", status: "Paid" }
  ],
  settings: {
    name: "Admin User",
    email: "admin@gym.com",
    phone: "+1 202-555-0111",
    role: "Owner"
  }
};

function ensureSeed() {
  if (!Storage.get(Keys.members)) Storage.set(Keys.members, seed.members);
  if (!Storage.get(Keys.trainers)) Storage.set(Keys.trainers, seed.trainers);
  if (!Storage.get(Keys.plans)) Storage.set(Keys.plans, seed.plans);
  if (!Storage.get(Keys.messages)) Storage.set(Keys.messages, seed.messages);
  if (!Storage.get(Keys.payments)) Storage.set(Keys.payments, seed.payments);
  if (!Storage.get(Keys.settings)) Storage.set(Keys.settings, seed.settings);
}

function qs(sel, root = document) { return root.querySelector(sel); }
function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function formatMoney(n) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
  } catch {
    return `$${Number(n).toFixed(2)}`;
  }
}

function badgeForStatus(status) {
  const s = String(status || "").toLowerCase();
  if (["paid", "active", "read"].includes(s)) return "success";
  if (["pending", "paused", "on leave"].includes(s)) return "warning";
  if (["failed", "inactive", "unread"].includes(s)) return "danger";
  return "info";
}

function uuid(prefix) {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${n}`;
}

function setText(id, text) {
  const el = qs(id);
  if (el) el.textContent = String(text);
}

function isAuthed() {
  return !!Storage.get(Keys.session, null);
}

function requireAuth() {
  const isLoginPage = /index\.html$/i.test(location.pathname) || location.pathname.endsWith("/") || location.pathname.endsWith("\\");
  if (!isLoginPage && !isAuthed()) {
    location.href = "index.html";
  }
}

function initSidebarAndTopbar() {
  const container = qs("[data-layout='app']");
  if (!container) return;

  const ui = Storage.get(Keys.ui, { collapsed: false });
  if (ui.collapsed) container.classList.add("is-collapsed");

  const toggle = qs("[data-action='toggle-sidebar']");
  toggle?.addEventListener("click", () => {
    container.classList.toggle("is-collapsed");
    Storage.set(Keys.ui, { collapsed: container.classList.contains("is-collapsed") });
  });

  const path = (location.pathname.split(/[\\/]/).pop() || "").toLowerCase();
  qsa(".nav a[data-page]").forEach(a => {
    const p = String(a.getAttribute("data-page") || "").toLowerCase();
    if (p === path) a.classList.add("is-active");
  });

  const logout = qs("[data-action='logout']");
  logout?.addEventListener("click", (e) => {
    e.preventDefault();
    Storage.del(Keys.session);
    location.href = "index.html";
  });

  const profileName = qs("[data-bind='profile-name']");
  const profileRole = qs("[data-bind='profile-role']");
  const profile = Storage.get(Keys.settings, seed.settings);
  if (profileName) profileName.textContent = profile.name || "Admin";
  if (profileRole) profileRole.textContent = profile.role || "Admin";
}

function initModals() {
  qsa("[data-modal]").forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal.getAttribute("data-modal"));
    });
  });

  qsa("[data-action='close-modal']").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-close");
      closeModal(name);
    });
  });
}

function openModal(name) {
  const m = qs(`[data-modal="${name}"]`);
  if (!m) return;
  m.classList.add("is-open");
  const focus = qs("input,select,textarea,button", m);
  setTimeout(() => focus?.focus(), 0);
}

function closeModal(name) {
  const m = qs(`[data-modal="${name}"]`);
  if (!m) return;
  m.classList.remove("is-open");
}

function toRowHtml(cells) {
  return `<tr>${cells.map(c => `<td>${c}</td>`).join("")}</tr>`;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initMembersPage() {
  const tableBody = qs("#membersTbody");
  if (!tableBody) return;

  const search = qs("#membersSearch");
  const statusFilter = qs("#membersStatus");
  const addBtn = qs("[data-action='open-add-member']");

  let editingId = null;

  function render() {
    const items = Storage.get(Keys.members, []);
    const q = (search?.value || "").trim().toLowerCase();
    const sf = statusFilter?.value || "All";
    const filtered = items.filter(m => {
      const hay = `${m.id} ${m.name} ${m.email} ${m.phone} ${m.plan} ${m.status}`.toLowerCase();
      const okQ = !q || hay.includes(q);
      const okS = sf === "All" || m.status === sf;
      return okQ && okS;
    });

    tableBody.innerHTML = filtered.map(m => toRowHtml([
      `<strong>${escapeHtml(m.id)}</strong><div class="muted" style="font-size:.9rem;margin-top:4px">${escapeHtml(m.joined)}</div>`,
      `${escapeHtml(m.name)}<div class="muted" style="font-size:.9rem;margin-top:4px">${escapeHtml(m.email)}</div>`,
      `${escapeHtml(m.phone)}`,
      `${escapeHtml(m.plan)}`,
      `<span class="badge ${badgeForStatus(m.status)}">${escapeHtml(m.status)}</span>`,
      `<div class="td-actions">
        <button class="btn btn-sm" data-action="edit" data-id="${escapeHtml(m.id)}">Edit</button>
        <button class="btn btn-sm btn-danger" data-action="del" data-id="${escapeHtml(m.id)}">Delete</button>
      </div>`
    ])).join("");

    setText("#membersCount", `${filtered.length} shown`);
  }

  function fillForm(m) {
    qs("#memberId").value = m?.id || "";
    qs("#memberName").value = m?.name || "";
    qs("#memberEmail").value = m?.email || "";
    qs("#memberPhone").value = m?.phone || "";
    qs("#memberPlan").value = m?.plan || "Standard";
    qs("#memberStatus").value = m?.status || "Active";
    qs("#memberJoined").value = m?.joined || new Date().toISOString().slice(0, 10);
  }

  addBtn?.addEventListener("click", () => {
    editingId = null;
    fillForm({ id: uuid("MB") });
    qs("#memberId").setAttribute("readonly", "readonly");
    qs("#memberModalTitle").textContent = "Add Member";
    openModal("member");
  });

  qs("#memberForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = Storage.get(Keys.members, []);

    const data = {
      id: qs("#memberId").value.trim(),
      name: qs("#memberName").value.trim(),
      email: qs("#memberEmail").value.trim(),
      phone: qs("#memberPhone").value.trim(),
      plan: qs("#memberPlan").value,
      status: qs("#memberStatus").value,
      joined: qs("#memberJoined").value
    };

    if (editingId) {
      const idx = items.findIndex(x => x.id === editingId);
      if (idx >= 0) items[idx] = { ...items[idx], ...data, id: editingId };
    } else {
      items.unshift(data);
    }

    Storage.set(Keys.members, items);
    closeModal("member");
    render();
  });

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    const items = Storage.get(Keys.members, []);
    const m = items.find(x => x.id === id);
    if (!m) return;

    if (action === "edit") {
      editingId = id;
      fillForm(m);
      qs("#memberId").setAttribute("readonly", "readonly");
      qs("#memberModalTitle").textContent = "Edit Member";
      openModal("member");
    }
    if (action === "del") {
      const next = items.filter(x => x.id !== id);
      Storage.set(Keys.members, next);
      render();
    }
  });

  search?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initTrainersPage() {
  const tableBody = qs("#trainersTbody");
  if (!tableBody) return;

  const search = qs("#trainersSearch");
  const statusFilter = qs("#trainersStatus");
  const addBtn = qs("[data-action='open-add-trainer']");

  let editingId = null;

  function render() {
    const items = Storage.get(Keys.trainers, []);
    const q = (search?.value || "").trim().toLowerCase();
    const sf = statusFilter?.value || "All";
    const filtered = items.filter(t => {
      const hay = `${t.id} ${t.name} ${t.specialty} ${t.phone} ${t.email} ${t.status}`.toLowerCase();
      const okQ = !q || hay.includes(q);
      const okS = sf === "All" || t.status === sf;
      return okQ && okS;
    });

    tableBody.innerHTML = filtered.map(t => toRowHtml([
      `<strong>${escapeHtml(t.id)}</strong>`,
      `${escapeHtml(t.name)}<div class="muted" style="font-size:.9rem;margin-top:4px">${escapeHtml(t.specialty)}</div>`,
      `${escapeHtml(t.phone)}`,
      `${escapeHtml(t.email)}`,
      `<span class="badge ${badgeForStatus(t.status)}">${escapeHtml(t.status)}</span>`,
      `<div class="td-actions">
        <button class="btn btn-sm" data-action="edit" data-id="${escapeHtml(t.id)}">Edit</button>
        <button class="btn btn-sm btn-danger" data-action="del" data-id="${escapeHtml(t.id)}">Delete</button>
      </div>`
    ])).join("");

    setText("#trainersCount", `${filtered.length} shown`);
  }

  function fillForm(t) {
    qs("#trainerId").value = t?.id || "";
    qs("#trainerName").value = t?.name || "";
    qs("#trainerSpecialty").value = t?.specialty || "Strength";
    qs("#trainerPhone").value = t?.phone || "";
    qs("#trainerEmail").value = t?.email || "";
    qs("#trainerStatus").value = t?.status || "Active";
  }

  addBtn?.addEventListener("click", () => {
    editingId = null;
    fillForm({ id: uuid("TR") });
    qs("#trainerId").setAttribute("readonly", "readonly");
    qs("#trainerModalTitle").textContent = "Add Trainer";
    openModal("trainer");
  });

  qs("#trainerForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = Storage.get(Keys.trainers, []);
    const data = {
      id: qs("#trainerId").value.trim(),
      name: qs("#trainerName").value.trim(),
      specialty: qs("#trainerSpecialty").value,
      phone: qs("#trainerPhone").value.trim(),
      email: qs("#trainerEmail").value.trim(),
      status: qs("#trainerStatus").value
    };

    if (editingId) {
      const idx = items.findIndex(x => x.id === editingId);
      if (idx >= 0) items[idx] = { ...items[idx], ...data, id: editingId };
    } else {
      items.unshift(data);
    }

    Storage.set(Keys.trainers, items);
    closeModal("trainer");
    render();
  });

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    const items = Storage.get(Keys.trainers, []);
    const t = items.find(x => x.id === id);
    if (!t) return;

    if (action === "edit") {
      editingId = id;
      fillForm(t);
      qs("#trainerId").setAttribute("readonly", "readonly");
      qs("#trainerModalTitle").textContent = "Edit Trainer";
      openModal("trainer");
    }
    if (action === "del") {
      Storage.set(Keys.trainers, items.filter(x => x.id !== id));
      render();
    }
  });

  search?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initPlansPage() {
  const tableBody = qs("#plansTbody");
  if (!tableBody) return;

  const search = qs("#plansSearch");
  const statusFilter = qs("#plansStatus");
  const addBtn = qs("[data-action='open-add-plan']");

  let editingId = null;

  function render() {
    const items = Storage.get(Keys.plans, []);
    const q = (search?.value || "").trim().toLowerCase();
    const sf = statusFilter?.value || "All";
    const filtered = items.filter(p => {
      const hay = `${p.id} ${p.name} ${p.price} ${p.duration} ${p.perks} ${p.status}`.toLowerCase();
      const okQ = !q || hay.includes(q);
      const okS = sf === "All" || p.status === sf;
      return okQ && okS;
    });

    tableBody.innerHTML = filtered.map(p => toRowHtml([
      `<strong>${escapeHtml(p.id)}</strong>`,
      `${escapeHtml(p.name)}<div class="muted" style="font-size:.9rem;margin-top:4px">${escapeHtml(p.duration)}</div>`,
      `${formatMoney(p.price)}`,
      `${escapeHtml(p.perks)}`,
      `<span class="badge ${badgeForStatus(p.status)}">${escapeHtml(p.status)}</span>`,
      `<div class="td-actions">
        <button class="btn btn-sm" data-action="edit" data-id="${escapeHtml(p.id)}">Edit</button>
        <button class="btn btn-sm btn-danger" data-action="del" data-id="${escapeHtml(p.id)}">Delete</button>
      </div>`
    ])).join("");

    setText("#plansCount", `${filtered.length} shown`);
  }

  function fillForm(p) {
    qs("#planId").value = p?.id || "";
    qs("#planName").value = p?.name || "";
    qs("#planPrice").value = p?.price ?? 45;
    qs("#planDuration").value = p?.duration || "Monthly";
    qs("#planPerks").value = p?.perks || "";
    qs("#planStatus").value = p?.status || "Active";
  }

  addBtn?.addEventListener("click", () => {
    editingId = null;
    fillForm({ id: uuid("PL"), duration: "Monthly", status: "Active" });
    qs("#planId").setAttribute("readonly", "readonly");
    qs("#planModalTitle").textContent = "Add Plan";
    openModal("plan");
  });

  qs("#planForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const items = Storage.get(Keys.plans, []);
    const data = {
      id: qs("#planId").value.trim(),
      name: qs("#planName").value.trim(),
      price: Number(qs("#planPrice").value || 0),
      duration: qs("#planDuration").value,
      perks: qs("#planPerks").value.trim(),
      status: qs("#planStatus").value
    };

    if (editingId) {
      const idx = items.findIndex(x => x.id === editingId);
      if (idx >= 0) items[idx] = { ...items[idx], ...data, id: editingId };
    } else {
      items.unshift(data);
    }

    Storage.set(Keys.plans, items);
    closeModal("plan");
    render();
  });

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    const items = Storage.get(Keys.plans, []);
    const p = items.find(x => x.id === id);
    if (!p) return;

    if (action === "edit") {
      editingId = id;
      fillForm(p);
      qs("#planId").setAttribute("readonly", "readonly");
      qs("#planModalTitle").textContent = "Edit Plan";
      openModal("plan");
    }
    if (action === "del") {
      Storage.set(Keys.plans, items.filter(x => x.id !== id));
      render();
    }
  });

  search?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initMessagesPage() {
  const tableBody = qs("#messagesTbody");
  if (!tableBody) return;

  const search = qs("#messagesSearch");
  const statusFilter = qs("#messagesStatus");

  function render() {
    const items = Storage.get(Keys.messages, []);
    const q = (search?.value || "").trim().toLowerCase();
    const sf = statusFilter?.value || "All";
    const filtered = items.filter(m => {
      const hay = `${m.id} ${m.from} ${m.subject} ${m.body} ${m.date} ${m.status}`.toLowerCase();
      const okQ = !q || hay.includes(q);
      const okS = sf === "All" || m.status === sf;
      return okQ && okS;
    });

    tableBody.innerHTML = filtered.map(m => toRowHtml([
      `<span class="badge ${badgeForStatus(m.status)}">${escapeHtml(m.status)}</span>`,
      `${escapeHtml(m.from)}`,
      `<strong>${escapeHtml(m.subject)}</strong><div class="muted" style="font-size:.9rem;margin-top:4px">${escapeHtml(m.body.slice(0, 54))}${m.body.length > 54 ? "…" : ""}</div>`,
      `${escapeHtml(m.date)}`,
      `<div class="td-actions">
        <button class="btn btn-sm" data-action="view" data-id="${escapeHtml(m.id)}">View</button>
        <button class="btn btn-sm btn-danger" data-action="del" data-id="${escapeHtml(m.id)}">Delete</button>
      </div>`
    ])).join("");

    const unread = items.filter(x => x.status === "Unread").length;
    setText("#messagesCount", `${filtered.length} shown`);
    setText("[data-bind='notif-count']", unread);
  }

  function viewMessage(id) {
    const items = Storage.get(Keys.messages, []);
    const m = items.find(x => x.id === id);
    if (!m) return;
    setText("#msgFrom", m.from);
    setText("#msgSubject", m.subject);
    setText("#msgDate", m.date);
    qs("#msgBody").textContent = m.body;

    if (m.status === "Unread") {
      m.status = "Read";
      Storage.set(Keys.messages, items);
    }
    openModal("message");
    render();
  }

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-action");
    const id = btn.getAttribute("data-id");
    const items = Storage.get(Keys.messages, []);
    if (action === "view") viewMessage(id);
    if (action === "del") {
      Storage.set(Keys.messages, items.filter(x => x.id !== id));
      render();
    }
  });

  search?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initPaymentsPage() {
  const tableBody = qs("#paymentsTbody");
  if (!tableBody) return;

  const search = qs("#paymentsSearch");
  const statusFilter = qs("#paymentsStatus");

  function render() {
    const items = Storage.get(Keys.payments, []);
    const q = (search?.value || "").trim().toLowerCase();
    const sf = statusFilter?.value || "All";
    const filtered = items.filter(p => {
      const hay = `${p.id} ${p.member} ${p.plan} ${p.amount} ${p.date} ${p.status}`.toLowerCase();
      const okQ = !q || hay.includes(q);
      const okS = sf === "All" || p.status === sf;
      return okQ && okS;
    });

    tableBody.innerHTML = filtered.map(p => toRowHtml([
      `<strong>${escapeHtml(p.id)}</strong>`,
      `${escapeHtml(p.member)}`,
      `${escapeHtml(p.plan)}`,
      `${formatMoney(p.amount)}`,
      `${escapeHtml(p.date)}`,
      `<span class="badge ${badgeForStatus(p.status)}">${escapeHtml(p.status)}</span>`
    ])).join("");

    setText("#paymentsCount", `${filtered.length} shown`);
  }

  search?.addEventListener("input", render);
  statusFilter?.addEventListener("change", render);
  render();
}

function initSettingsPage() {
  const formProfile = qs("#profileForm");
  if (!formProfile) return;

  const profile = Storage.get(Keys.settings, seed.settings);
  qs("#profileName").value = profile.name || "";
  qs("#profileEmail").value = profile.email || "";
  qs("#profilePhone").value = profile.phone || "";
  qs("#profileRole").value = profile.role || "";

  formProfile.addEventListener("submit", (e) => {
    e.preventDefault();
    const next = {
      name: qs("#profileName").value.trim(),
      email: qs("#profileEmail").value.trim(),
      phone: qs("#profilePhone").value.trim(),
      role: qs("#profileRole").value.trim() || "Admin"
    };
    Storage.set(Keys.settings, next);
    setText("[data-bind='profile-name']", next.name || "Admin");
    setText("[data-bind='profile-role']", next.role || "Admin");
    setText("#settingsSaved", "Profile updated.");
    setTimeout(() => setText("#settingsSaved", ""), 2000);
  });

  qs("#passwordForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    setText("#passwordSaved", "Password updated (simulated).");
    e.target.reset();
    setTimeout(() => setText("#passwordSaved", ""), 2000);
  });
}

function initDashboardPage() {
  const kpi = qs("#kpiMembers");
  if (!kpi) return;

  const members = Storage.get(Keys.members, []);
  const trainers = Storage.get(Keys.trainers, []);
  const plans = Storage.get(Keys.plans, []);
  const messages = Storage.get(Keys.messages, []);

  setText("#kpiMembers", members.length);
  setText("#kpiPlans", plans.filter(p => p.status === "Active").length);
  setText("#kpiTrainers", trainers.filter(t => t.status === "Active").length);
  setText("#kpiMessages", messages.filter(m => m.status === "Unread").length);
  setText("[data-bind='notif-count']", messages.filter(m => m.status === "Unread").length);

  const activityBody = qs("#activityTbody");
  if (activityBody) {
    const items = [
      { who: "Mia Davis", what: "Upgraded to Standard plan", when: "Today, 09:12" },
      { who: "Jordan Lee", what: "Added 2 new classes", when: "Yesterday, 17:40" },
      { who: "Ava Johnson", what: "Requested plan freeze", when: "Yesterday, 10:05" },
      { who: "System", what: "Monthly billing cycle processed", when: "Mar 01, 08:00" }
    ];
    activityBody.innerHTML = items.map(x => toRowHtml([
      `<strong>${escapeHtml(x.who)}</strong>`,
      `${escapeHtml(x.what)}`,
      `<span class="muted">${escapeHtml(x.when)}</span>`
    ])).join("");
  }

  const canvas = qs("#activityChart");
  if (canvas) drawMiniChart(canvas);
}

function drawMiniChart(canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 800;
  const cssH = canvas.clientHeight || 320;
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  ctx.scale(dpr, dpr);

  const w = cssW, h = cssH;
  const pad = 42;
  const plotW = w - pad * 2;
  const plotH = h - pad * 2;

  const series = [
    { label: "Check-ins", color: "rgba(124,92,255,.95)", fill: "rgba(124,92,255,.18)", data: [22, 24, 30, 28, 35, 41, 38, 44, 47, 43, 50, 56] },
    { label: "New members", color: "rgba(46,230,166,.95)", fill: "rgba(46,230,166,.12)", data: [5, 6, 7, 5, 8, 10, 9, 11, 10, 12, 13, 14] }
  ];

  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = "rgba(255,255,255,.02)";
  roundRect(ctx, 12, 12, w - 24, h - 24, 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.07)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const all = series.flatMap(s => s.data);
  const max = Math.max(...all) * 1.1;

  ctx.strokeStyle = "rgba(255,255,255,.08)";
  ctx.lineWidth = 1;
  ctx.font = "12px " + getComputedStyle(document.body).fontFamily;
  ctx.fillStyle = "rgba(154,167,191,.95)";

  const gridLines = 4;
  for (let i = 0; i <= gridLines; i++) {
    const y = pad + (plotH / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + plotW, y);
    ctx.stroke();
    const val = Math.round(max - (max / gridLines) * i);
    ctx.fillText(String(val), 16, y + 4);
  }

  const months = ["Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb","Mar"];
  months.forEach((m, i) => {
    const x = pad + (plotW / (months.length - 1)) * i;
    if (i % 2 === 0) ctx.fillText(m, x - 10, h - 16);
  });

  series.forEach(s => {
    const pts = s.data.map((v, i) => {
      const x = pad + (plotW / (s.data.length - 1)) * i;
      const y = pad + plotH - (v / max) * plotH;
      return { x, y };
    });
    drawAreaLine(ctx, pts, s.color, s.fill);
  });

  const legendX = w - pad - 220;
  const legendY = 18;
  series.forEach((s, i) => {
    const y = legendY + i * 22;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(legendX, y + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(231,236,246,.95)";
    ctx.fillText(s.label, legendX + 14, y + 10);
  });

  window.addEventListener("resize", () => {
    clearTimeout(drawMiniChart._t);
    drawMiniChart._t = setTimeout(() => drawMiniChart(canvas), 120);
  }, { once: true });
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawAreaLine(ctx, pts, stroke, fill) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const cx = (prev.x + cur.x) / 2;
    const cy = (prev.y + cur.y) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);

  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.lineTo(last.x, 42 + (canvasHeight(ctx) - 84)); // bottom of plot area
  ctx.lineTo(first.x, 42 + (canvasHeight(ctx) - 84));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const cx = (prev.x + cur.x) / 2;
    const cy = (prev.y + cur.y) / 2;
    ctx.quadraticCurveTo(prev.x, prev.y, cx, cy);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  pts.forEach(p => {
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function canvasHeight(ctx) {
  // ctx.canvas is scaled in device pixels; we draw in CSS pixels.
  return ctx.canvas.height / (window.devicePixelRatio || 1);
}

function initLoginPage() {
  const form = qs("#loginForm");
  if (!form) return;

  if (isAuthed()) {
    location.href = "dashboard.html";
    return;
  }

  const err = qs("#loginError");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = qs("#loginEmail").value.trim();
    const pass = qs("#loginPassword").value.trim();
    const ok = (email.toLowerCase() === "admin@gym.com" && pass === "admin123");
    if (!ok) {
      err.classList.add("is-show");
      err.textContent = "Invalid credentials. Try admin@gym.com / admin123.";
      return;
    }
    Storage.set(Keys.session, { email, at: Date.now() });
    location.href = "dashboard.html";
  });
}

function initGlobalSearchHint() {
  const input = qs("[data-global-search]");
  if (!input) return;
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  ensureSeed();
  requireAuth();
  initSidebarAndTopbar();
  initModals();
  initGlobalSearchHint();

  initLoginPage();
  initDashboardPage();
  initMembersPage();
  initTrainersPage();
  initPlansPage();
  initMessagesPage();
  initPaymentsPage();
  initSettingsPage();
});

