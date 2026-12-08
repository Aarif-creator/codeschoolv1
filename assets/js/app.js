// White-label config: change these 3 values to rebrand for any client.
const SCHOOL_CONFIG = {
  name: "CodeSchool",
  shortCode: "CS",
  session: "2026-27",
  roleLabel: "Super Admin",
};

const DASHBOARD_DATA = {
  stats: [
    { label: "Total Students", value: "1,248", trend: "+4.2% this term", tone: "trend-up" },
    { label: "Active Staff", value: "86", trend: "94% present today", tone: "trend-info" },
    { label: "Monthly Fee Collected", value: "$42,850", trend: "89% of target", tone: "trend-up" },
    { label: "Today Attendance", value: "96.4%", trend: "1,203 / 1,248 present", tone: "trend-info" },
  ],
  recentRecords: [
    { id: "ADM-1042", name: "Aarav Sharma", className: "Grade 8 - A", feeStatus: "Paid", amount: "$320" },
    { id: "ADM-1043", name: "Maya Patel", className: "Grade 6 - B", feeStatus: "Pending", amount: "$280" },
    { id: "ADM-1044", name: "Liam Brooks", className: "Grade 10 - A", feeStatus: "Paid", amount: "$410" },
    { id: "ADM-1045", name: "Zoya Khan", className: "Grade 4 - C", feeStatus: "Overdue", amount: "$250" },
    { id: "ADM-1046", name: "Noah Chen", className: "Grade 9 - B", feeStatus: "Paid", amount: "$380" },
  ],
  notices: [
    { title: "Term 2 Exam Schedule", meta: "Academic • Posted 2h ago" },
    { title: "Fee Reminder Batch #14", meta: "Finance • Scheduled 5:00 PM" },
    { title: "Staff Role Audit", meta: "Permissions • 4 modules active" },
  ],
};

function initDashboard() {
  document.getElementById("brandName").textContent = SCHOOL_CONFIG.name;
  document.getElementById("brandMark").textContent = SCHOOL_CONFIG.shortCode;
  document.getElementById("sessionLabel").textContent = `Session ${SCHOOL_CONFIG.session} • ${SCHOOL_CONFIG.roleLabel}`;

  renderStats();
  renderTable(DASHBOARD_DATA.recentRecords);
  renderNotices();
  bindEvents();
}

function renderStats() {
  const container = document.getElementById("statsGrid");
  container.innerHTML = DASHBOARD_DATA.stats
    .map(
      (s) => `
      <div class="card stat-card">
        <div class="stat-label">${s.label}</div>
        <div class="stat-value">${s.value}</div>
        <div class="stat-trend ${s.tone}">${s.trend}</div>
      </div>`
    )
    .join("");
}

function renderTable(rows) {
  const tbody = document.getElementById("recentTableBody");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No matching records</td></tr>`;
    return;
  }

  const badgeClass = {
    Paid: "badge-success",
    Pending: "badge-warn",
    Overdue: "badge-danger",
  };

  tbody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><strong>${r.id}</strong></td>
        <td>${r.name}</td>
        <td>${r.className}</td>
        <td>${r.amount}</td>
        <td><span class="badge ${badgeClass[r.feeStatus] || ""}">${r.feeStatus}</span></td>
      </tr>`
    )
    .join("");
}

function renderNotices() {
  const list = document.getElementById("noticesList");
  list.innerHTML = DASHBOARD_DATA.notices
    .map(
      (n) => `
      <div class="notice-item">
        <div class="notice-title">${n.title}</div>
        <div class="notice-meta">${n.meta}</div>
      </div>`
    )
    .join("");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function bindEvents() {
  const sidebar = document.getElementById("sidebar");
  document.getElementById("menuBtn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.getElementById("themeBtn").addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "light" : "dark");
    document.getElementById("themeBtn").textContent = isDark ? "Dark" : "Light";
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = DASHBOARD_DATA.recentRecords.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q)
    );
    renderTable(filtered);
  });

  document.querySelectorAll("[data-soon]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`${el.dataset.soon} module will be built next.`);
    });
  });
}

document.addEventListener("DOMContentLoaded", initDashboard);
