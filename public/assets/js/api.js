// Minimal Laravel session API helper + Admin User Popover, Profile & Password Views
(function () {
  const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content || "";
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  async function csApi(url, options = {}) {
    const body =
      options.body && typeof options.body === "object" && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body;
    const res = await fetch(url, {
      credentials: "same-origin",
      ...options,
      body,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": csrf(),
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) {
      window.location.href = "/site/stafflogin";
      throw new Error("Session expired. Redirecting to login...");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
  }

  window.csApi = csApi;
  window.csAuthUser = null;

  function applyAuthUser(user) {
    window.csAuthUser = user || null;
    const nameEl = document.getElementById("adminName");
    const roleEl = document.getElementById("adminRole");
    const avEl = document.querySelector(".sidebar-user .avatar");
    if (nameEl && user) nameEl.textContent = user.name;
    if (roleEl && user) roleEl.textContent = user.role?.name || "Staff";
    if (avEl && user?.name) {
      avEl.textContent = user.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "AD";
    }
  }

  function closeUserPopover() {
    document.getElementById("csUserPopover")?.remove();
  }

  function toggleUserPopover(anchor) {
    const existing = document.getElementById("csUserPopover");
    if (existing) {
      existing.remove();
      return;
    }
    const u = window.csAuthUser;
    if (!u) {
      window.location.href = "/site/stafflogin";
      return;
    }
    const initials = (u.name || "AD").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    const rect = anchor.getBoundingClientRect();
    const pop = document.createElement("div");
    pop.id = "csUserPopover";
    pop.style.cssText = `position:fixed;top:${Math.min(rect.bottom + 6, window.innerHeight - 190)}px;left:${Math.max(12, rect.left)}px;z-index:1200;width:270px;background:var(--card,#fff);border:1px solid var(--border,#e2e8f0);border-radius:12px;box-shadow:0 14px 34px rgba(15,23,42,.16);padding:14px;`;
    pop.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border,#e2e8f0);">
        <div class="avatar" style="width:52px;height:52px;font-size:18px;flex-shrink:0;">${esc(initials)}</div>
        <div style="min-width:0;">
          <div id="csPopProfile" style="cursor:pointer;">
            <div style="font-weight:700;font-size:15px;color:var(--text,#0f172a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(u.name)}</div>
            <div style="font-size:13px;color:var(--muted,#64748b);">${esc(u.role?.name || "Staff")}</div>
          </div>
          <button type="button" id="csPopPass" style="margin-top:6px;background:none;border:none;padding:0;color:var(--brand,#7c3aed);font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>
            Password
          </button>
        </div>
      </div>
      <button type="button" id="csPopLogout" style="width:100%;margin-top:10px;background:none;border:none;padding:6px 4px;text-align:left;color:var(--text,#0f172a);font-size:14px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:8px;border-radius:8px;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Logout
      </button>
    `;
    document.body.appendChild(pop);

    document.getElementById("csPopProfile").addEventListener("click", () => {
      closeUserPopover();
      switchView("admin-profile");
    });
    document.getElementById("csPopPass").addEventListener("click", () => {
      closeUserPopover();
      switchView("change-password");
    });
    document.getElementById("csPopLogout").addEventListener("click", async () => {
      await csApi("/api/auth/logout", { method: "POST" });
      window.location.href = "/site/stafflogin";
    });
  }

  function openEditProfileModal() {
    const u = window.csAuthUser;
    if (!u) return;
    const p = u.profile || {};
    openModal(`
      <h3 style="margin-bottom:4px;">Edit Admin Profile</h3>
      <p class="page-sub" style="margin-bottom:14px;">Update personal, address, bank, and social details.</p>
      <form id="csEditProfForm">
        <div class="form-grid form-grid-2" style="margin-bottom:12px;">
          <div><label class="field-label">Name <span class="req">*</span></label><input class="field-input" id="epName" value="${esc(u.name)}" required /></div>
          <div><label class="field-label">Email <span class="req">*</span></label><input class="field-input" id="epEmail" type="email" value="${esc(u.email)}" required /></div>
          <div><label class="field-label">Staff ID</label><input class="field-input" id="epStaffId" value="${esc(p.staffId || "1001")}" /></div>
          <div><label class="field-label">Designation</label><input class="field-input" id="epDesig" value="${esc(p.designation || "Principal")}" /></div>
          <div><label class="field-label">Department</label><input class="field-input" id="epDept" value="${esc(p.department || "Administration")}" /></div>
          <div><label class="field-label">Phone</label><input class="field-input" id="epPhone" value="${esc(p.phone || "")}" /></div>
          <div><label class="field-label">Emergency Contact</label><input class="field-input" id="epEmergency" value="${esc(p.emergencyPhone || "")}" /></div>
          <div><label class="field-label">Gender</label><select class="field-input" id="epGender">${["Male", "Female", "Other"].map((g) => `<option ${p.gender === g ? "selected" : ""}>${g}</option>`).join("")}</select></div>
          <div><label class="field-label">Date of Birth</label><input class="field-input" type="date" id="epDob" value="${esc(p.dob || "")}" /></div>
          <div><label class="field-label">Date of Joining</label><input class="field-input" type="date" id="epDoj" value="${esc(p.doj || "")}" /></div>
          <div><label class="field-label">Qualification</label><input class="field-input" id="epQual" value="${esc(p.qualification || "")}" /></div>
          <div><label class="field-label">Work Experience</label><input class="field-input" id="epExp" value="${esc(p.experience || "")}" /></div>
        </div>
        <div class="form-grid form-grid-2" style="margin-bottom:12px;">
          <div><label class="field-label">Current Address</label><input class="field-input" id="epCurAddr" value="${esc(p.currentAddress || "")}" /></div>
          <div><label class="field-label">Permanent Address</label><input class="field-input" id="epPermAddr" value="${esc(p.permanentAddress || "")}" /></div>
          <div><label class="field-label">Bank Name</label><input class="field-input" id="epBank" value="${esc(p.bankName || "")}" /></div>
          <div><label class="field-label">Account Number</label><input class="field-input" id="epAcc" value="${esc(p.bankAccount || "")}" /></div>
        </div>
        <div class="form-actions">
          <button class="btn" type="button" id="epCancel">Cancel</button>
          <button class="btn btn-primary" type="submit">Save Profile</button>
        </div>
      </form>
    `);
    const card = document.querySelector(".modal-card");
    if (card) card.style.maxWidth = "720px";
    document.getElementById("epCancel").addEventListener("click", closeModal);
    document.getElementById("csEditProfForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const data = await csApi("/api/auth/profile", {
          method: "PUT",
          body: JSON.stringify({
            name: document.getElementById("epName").value.trim(),
            email: document.getElementById("epEmail").value.trim(),
            profile: {
              ...p,
              staffId: document.getElementById("epStaffId").value.trim(),
              designation: document.getElementById("epDesig").value.trim(),
              department: document.getElementById("epDept").value.trim(),
              phone: document.getElementById("epPhone").value.trim(),
              emergencyPhone: document.getElementById("epEmergency").value.trim(),
              gender: document.getElementById("epGender").value,
              dob: document.getElementById("epDob").value,
              doj: document.getElementById("epDoj").value,
              qualification: document.getElementById("epQual").value.trim(),
              experience: document.getElementById("epExp").value.trim(),
              currentAddress: document.getElementById("epCurAddr").value.trim(),
              permanentAddress: document.getElementById("epPermAddr").value.trim(),
              bankName: document.getElementById("epBank").value.trim(),
              bankAccount: document.getElementById("epAcc").value.trim(),
            },
          }),
        });
        applyAuthUser(data.user);
        closeModal();
        showToast("Profile updated");
        window.renderAdminProfileView();
      } catch (err) { showToast(err.message); }
    });
  }

  let profileTab = "profile";
  window.renderAdminProfileView = function () {
    const root = document.getElementById("view-admin-profile");
    if (!root) return;
    const u = window.csAuthUser || { name: "Admin", email: "", role: { name: "Super Admin" }, profile: {} };
    const p = u.profile || {};
    const initials = (u.name || "AD").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    const kv = (label, val) => `<div class="kv-row"><span class="kv-label">${label}</span><span class="kv-val">${esc(val || "—")}</span></div>`;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${esc(u.name)}</h1>
          <p class="page-sub">Staff Profile &middot; ${esc(u.role?.name || "Staff")}</p>
        </div>
        <button class="btn" type="button" id="apBackDash">&larr; Dashboard</button>
      </div>
      <div style="display:grid;grid-template-columns:290px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-body" style="text-align:center;border-bottom:1px solid var(--border);">
            <div class="avatar" style="width:76px;height:76px;font-size:24px;margin:0 auto 10px;">${esc(initials)}</div>
            <div style="font-weight:700;font-size:17px;">${esc(u.name)}</div>
            <div class="page-sub">${esc(u.role?.name || "Staff")}</div>
          </div>
          <div class="panel-body">
            <div class="kv-grid" style="grid-template-columns:1fr;gap:8px;">
              ${kv("Staff ID", p.staffId || "1001")}
              ${kv("Role", u.role?.name || "Super Admin")}
              ${kv("Designation", p.designation || "Principal")}
              ${kv("Department", p.department || "Administration")}
              ${kv("Date Of Joining", p.doj || "—")}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${["profile", "payroll", "leaves", "attendance", "documents", "timeline"].map((t) =>
      `<button class="btn btn-sm ${profileTab === t ? "btn-primary" : ""}" type="button" data-ap-tab="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`
    ).join("")}
            </div>
            <div style="display:flex;gap:8px;">
              <button class="icon-btn" type="button" id="apEditBtn" data-tip="Edit Profile" aria-label="Edit Profile">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
              <button class="icon-btn" type="button" id="apPassBtn" data-tip="Change Password" aria-label="Change Password">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/></svg>
              </button>
            </div>
          </div>
          <div class="panel-body">
            ${profileTab === "profile" ? `
              <div class="kv-grid" style="grid-template-columns:1fr;gap:10px;margin-bottom:20px;">
                ${kv("Phone", p.phone)}
                ${kv("Emergency Contact Number", p.emergencyPhone)}
                ${kv("Email", u.email)}
                ${kv("Gender", p.gender || "Male")}
                ${kv("Date of Birth", p.dob)}
                ${kv("Qualification", p.qualification)}
                ${kv("Work Experience", p.experience)}
              </div>
              <h4 style="margin:0 0 10px;padding:8px 12px;background:var(--surface-2,#f1f5f9);border-radius:8px;">Address Details</h4>
              <div class="kv-grid" style="grid-template-columns:1fr;gap:10px;margin-bottom:20px;">
                ${kv("Current Address", p.currentAddress)}
                ${kv("Permanent Address", p.permanentAddress)}
              </div>
              <h4 style="margin:0 0 10px;padding:8px 12px;background:var(--surface-2,#f1f5f9);border-radius:8px;">Bank Account Details</h4>
              <div class="kv-grid" style="grid-template-columns:1fr;gap:10px;">
                ${kv("Bank Name", p.bankName)}
                ${kv("Bank Account Number", p.bankAccount)}
              </div>
            ` : `<p class="page-sub">No ${esc(profileTab)} records yet (available once HR module is wired).</p>`}
          </div>
        </div>
      </div>
    `;

    document.getElementById("apBackDash").addEventListener("click", () => switchView("dashboard"));
    document.getElementById("apEditBtn").addEventListener("click", openEditProfileModal);
    document.getElementById("apPassBtn").addEventListener("click", () => switchView("change-password"));
    root.querySelectorAll("[data-ap-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        profileTab = b.dataset.apTab;
        window.renderAdminProfileView();
      })
    );
  };

  window.renderChangePasswordView = function () {
    const root = document.getElementById("view-change-password");
    if (!root) return;
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Change Password</h1>
          <p class="page-sub">Update your account password</p>
        </div>
        <button class="btn" type="button" id="cpBackProf">&larr; Back to Profile</button>
      </div>
      <div class="panel" style="max-width:680px;">
        <div class="panel-body">
          <form id="cpForm">
            <div style="margin-bottom:14px;">
              <label class="field-label">Current Password <span class="req">*</span></label>
              <input class="field-input" id="cpCur" type="password" required />
            </div>
            <div style="margin-bottom:14px;">
              <label class="field-label">New Password <span class="req">*</span></label>
              <input class="field-input" id="cpNew" type="password" minlength="6" required />
            </div>
            <div style="margin-bottom:18px;">
              <label class="field-label">Confirm Password <span class="req">*</span></label>
              <input class="field-input" id="cpConf" type="password" minlength="6" required />
            </div>
            <button class="btn btn-primary" type="submit">Change Password</button>
          </form>
        </div>
      </div>
    `;
    document.getElementById("cpBackProf").addEventListener("click", () => switchView("admin-profile"));
    document.getElementById("cpForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await csApi("/api/auth/password", {
          method: "PUT",
          body: JSON.stringify({
            currentPassword: document.getElementById("cpCur").value,
            newPassword: document.getElementById("cpNew").value,
            newPassword_confirmation: document.getElementById("cpConf").value,
          }),
        });
        e.target.reset();
        showToast("Password changed successfully");
      } catch (err) { showToast(err.message); }
    });
  };

  async function hydrateRoles() {
    if (typeof rolesState === "undefined") return;
    try {
      const data = await csApi("/api/roles");
      if (Array.isArray(data.roles) && data.roles.length) {
        rolesState.roles = data.roles.map((r) => ({
          id: r.id, name: r.name, type: r.type, locked: !!r.locked,
          perms: r.perms && !Array.isArray(r.perms) ? r.perms : {},
        }));
      }
    } catch (_) { }
  }

  async function hydrateSettings() {
    try {
      const res = await fetch("/api/settings", { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (!res.ok) return;
      const { settings } = await res.json();
      if (!settings) return;
      if (typeof generalSettingsState !== "undefined") {
        Object.keys(settings).forEach((k) => {
          if (k === "modules") return;
          if (Array.isArray(generalSettingsState[k]) && Array.isArray(settings[k])) {
            const byKey = new Map(settings[k].map((x) => [x.key, x]));
            generalSettingsState[k] = generalSettingsState[k].map((def) =>
              byKey.has(def.key) ? { ...def, ...byKey.get(def.key) } : def
            );
          } else if (generalSettingsState[k] && typeof generalSettingsState[k] === "object") {
            Object.assign(generalSettingsState[k], settings[k]);
          }
        });
        if (settings.general?.schoolName && document.getElementById("brandName")) {
          document.getElementById("brandName").textContent = settings.general.schoolName;
        }
        const logo = generalSettingsState.logos?.find((l) => (l.key === "adminSmall" || l.key === "adminLogo") && l.url);
        if (logo && document.getElementById("brandLogo")) {
          const el = document.getElementById("brandLogo");
          el.style.background = "transparent";
          el.innerHTML = `<img src="${logo.url}" alt="School Logo" style="width:100%;height:100%;object-fit:contain;border-radius:8px;" />`;
        }
        if (settings.theme?.mode) document.documentElement.setAttribute("data-theme", settings.theme.mode);
        if (settings.theme?.primaryColor) document.documentElement.style.setProperty("--brand", settings.theme.primaryColor);
      }
      if (typeof systemSettingsState !== "undefined") {
        if (Array.isArray(settings.notifications) && settings.notifications.length) {
          const byId = new Map(settings.notifications.map((n) => [Number(n.id), n]));
          systemSettingsState.notifications = systemSettingsState.notifications.map((def) => {
            const saved = byId.get(Number(def.id));
            return saved
              ? {
                ...def,
                ...saved,
                dest: { ...def.dest, ...(saved.dest || {}) },
                rec: { ...def.rec, ...(saved.rec || {}) },
                displayDest: def.displayDest,
                displayRec: def.displayRec,
              }
              : def;
          });
        }
        if (Array.isArray(settings.sessions) && settings.sessions.length) {
          systemSettingsState.sessions = settings.sessions;
          if (typeof ssSyncSessionTopbar === "function") ssSyncSessionTopbar();
        }
        if (settings.whatsappMessaging && typeof settings.whatsappMessaging === "object") {
          if (settings.whatsappMessaging.meta) Object.assign(systemSettingsState.whatsappConfig.meta, settings.whatsappMessaging.meta);
          if (settings.whatsappMessaging.twilio) Object.assign(systemSettingsState.whatsappConfig.twilio, settings.whatsappMessaging.twilio);
        }
        if (settings.emailSetting && typeof settings.emailSetting === "object") {
          Object.assign(systemSettingsState.emailConfig, settings.emailSetting);
        }
        if (settings.smsSetting && typeof settings.smsSetting === "object") {
          const gws = settings.smsSetting.gateways || settings.smsSetting;
          Object.keys(systemSettingsState.smsConfig).forEach((k) => {
            if (gws[k] && typeof gws[k] === "object") Object.assign(systemSettingsState.smsConfig[k], gws[k]);
          });
        }
      }
      if (settings.modules && typeof MODULES_CATALOG !== "undefined") {
        ["system", "student", "parent"].forEach((tab) => {
          if (!Array.isArray(settings.modules[tab])) return;
          const map = new Map(settings.modules[tab].map((m) => [m.name, !!m.enabled]));
          MODULES_CATALOG[tab].forEach((m) => { if (map.has(m.name)) m.enabled = map.get(m.name); });
        });
        if (typeof renderSidebar === "function") renderSidebar();
        if (typeof renderQuickLinks === "function") renderQuickLinks();
      }
    } catch (_) { }
  }

  async function hydrateStudents() {
    if (typeof studentState === "undefined") return;
    try {
      const data = await csApi("/api/students/bootstrap");
      if (Array.isArray(data.students)) studentState.students = data.students;
      if (Array.isArray(data.categories)) studentState.categories = data.categories;
      if (Array.isArray(data.houses)) studentState.houses = data.houses;
      if (Array.isArray(data.reasons)) studentState.reasons = data.reasons;
      if (Array.isArray(data.onlineAdmissions)) studentState.onlineAdmissions = data.onlineAdmissions;
    } catch (_) { }
  }

  async function hydrateFees() {
    if (typeof feesState === "undefined") return;
    try {
      const data = await csApi("/api/fees/bootstrap");
      if (Array.isArray(data.feeGroups)) feesState.feeGroups = data.feeGroups;
      if (Array.isArray(data.feeTypes)) feesState.feeTypes = data.feeTypes;
      if (Array.isArray(data.feeDiscounts)) feesState.feeDiscounts = data.feeDiscounts;
      if (Array.isArray(data.feeMasters)) feesState.feeMasters = data.feeMasters;
      if (data.ledgers && typeof data.ledgers === "object") feesState.ledgers = data.ledgers;
      if (Array.isArray(data.offlinePayments)) feesState.offlinePayments = data.offlinePayments;
      if (Array.isArray(data.reminders)) feesState.reminders = data.reminders;
      if (data.carryForwardBalances && typeof data.carryForwardBalances === "object") {
        feesState.carryForward.balances = data.carryForwardBalances;
      }
      if (data.assignedMap && typeof data.assignedMap === "object") {
        feesState.feeMasterAssign.assignedMap = Object.fromEntries(
          Object.entries(data.assignedMap).map(([k, arr]) => [k, new Set(Array.isArray(arr) ? arr : [])])
        );
      }
      if (data.quickFees && typeof data.quickFees === "object") {
        feesState.quickFees.assigned = data.quickFees;
      }
    } catch (_) { }
  }

  async function hydrateDashboard() {
    try {
      const data = await csApi("/api/dashboard");
      if (data && typeof BRANCH_DATA !== "undefined" && BRANCH_DATA.main) {
        if (Array.isArray(data.kpis)) BRANCH_DATA.main.kpis = data.kpis;
        if (Array.isArray(data.ratios)) BRANCH_DATA.main.ratios = data.ratios;
        if (data.attendance) BRANCH_DATA.main.attendance = data.attendance;
        if (Array.isArray(data.monthlyBars)) BRANCH_DATA.main.monthlyBars = data.monthlyBars;
        if (Array.isArray(data.incomeSlices)) BRANCH_DATA.main.incomeSlices = data.incomeSlices;
        if (Array.isArray(data.expenseSlices)) BRANCH_DATA.main.expenseSlices = data.expenseSlices;
      }
      if (data && Array.isArray(data.ledger) && typeof LEDGER_ROWS !== "undefined") {
        LEDGER_ROWS.splice(0, LEDGER_ROWS.length, ...data.ledger);
      }
      if (typeof renderDashboard === "function") renderDashboard();
      if (typeof renderLedger === "function") renderLedger();
      if (typeof renderCalendar === "function") renderCalendar(data?.calendarHolidays || [], data?.calendarEvents || []);
      const badge = document.getElementById("todoCountBadge");
      if (badge && data) {
        const cnt = Number(data.pendingTodoCount || 0);
        badge.textContent = cnt;
        badge.style.display = cnt > 0 ? "inline-flex" : "none";
      }
    } catch (_) { }
  }
  window.refreshDashboard = hydrateDashboard;

  window.addEventListener("DOMContentLoaded", async () => {
    const userBox = document.querySelector(".sidebar-user");
    if (userBox) {
      userBox.style.cursor = "pointer";
      userBox.title = "Profile, Password & Logout";
      userBox.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleUserPopover(userBox);
      });
    }
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#csUserPopover") && !e.target.closest(".sidebar-user")) closeUserPopover();
    });

    await hydrateSettings();
    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (res.ok) {
        const data = await res.json();
        applyAuthUser(data.user);
        await Promise.all([hydrateDashboard(), hydrateRoles(), hydrateStudents(), hydrateFees()]);
      }
    } catch (_) { }
  });
})();
