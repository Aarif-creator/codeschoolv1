// Roles & Permissions + Modules Settings (Frontend Phase 1 with mock state)

const PERM_ACTIONS = ["view", "add", "edit", "delete"];

const toKey = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

const PERMISSION_MODULES = window.SMART_SCHOOL_PERMISSIONS || ADMIN_MENU.filter((g) => g.title !== "Dashboard").map((g) => ({
  module: g.title,
  features: g.items.map((item) => {
    const label = typeof item === "string" ? item : item.label;
    return { key: `${toKey(g.title)}_${toKey(label)}`, label, actions: PERM_ACTIONS };
  }),
}));

const ALL_PERM_SLOTS = PERMISSION_MODULES.reduce(
  (sum, g) => sum + g.features.reduce((fs, f) => fs + (f.actions ? f.actions.length : PERM_ACTIONS.length), 0),
  0
);

const ACTION_ICONS = {
  perm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>`,
};

function buildPresetPerms(mode) {
  const perms = {};
  const teacherMods = new Set(["Student Information", "Attendance", "Examinations", "CBSE Examination", "Online Examinations", "Academics", "Lesson Plan", "Homework", "Download Center", "Behaviour Records"]);
  const accountantMods = new Set(["Fees Collection", "Income", "Expenses", "Reports"]);
  PERMISSION_MODULES.forEach((g) => {
    g.features.forEach((f) => {
      (f.actions || PERM_ACTIONS).forEach((act) => {
        const k = `${f.key}.${act}`;
        if (mode === "all") perms[k] = true;
        else if (mode === "view") perms[k] = act === "view";
        else if (mode === "teacher") perms[k] = teacherMods.has(g.module) && act !== "delete";
        else if (mode === "accountant") perms[k] = accountantMods.has(g.module);
        else perms[k] = act === "view" && g.module !== "System Setting";
      });
    });
  });
  return perms;
}

const rolesState = {
  roles: [
    { id: 1, name: "Super Admin", type: "System", locked: true, perms: buildPresetPerms("all") },
    { id: 2, name: "Admin", type: "System", locked: false, perms: buildPresetPerms("all") },
    { id: 3, name: "Teacher", type: "System", locked: false, perms: buildPresetPerms("teacher") },
    { id: 4, name: "Accountant", type: "System", locked: false, perms: buildPresetPerms("accountant") },
    { id: 5, name: "Librarian", type: "System", locked: false, perms: buildPresetPerms("view") },
    { id: 6, name: "Receptionist", type: "System", locked: false, perms: buildPresetPerms("other") },
  ],
  nextId: 7,
  search: "",
  editingRoleId: null,
  permRoleId: null,
  permSearch: "",
};

const MODULES_CATALOG = {
  system: [
    { name: "Front Office", desc: "Admission enquiries, visitors, phone logs, complaints", enabled: true },
    { name: "Student Information", desc: "Admissions, student profiles, categories, houses", enabled: true },
    { name: "Fees Collection", desc: "Collect fees, bank payments, fee master, reminders", enabled: true },
    { name: "Online Course", desc: "Digital courses, question banks, course reports", enabled: true },
    { name: "Behaviour Records", desc: "Student incidents and conduct reports", enabled: true },
    { name: "Multi Branch", desc: "Manage multiple school campuses from one panel", enabled: true },
    { name: "Gmeet Live Classes", desc: "Google Meet live classes and staff meetings", enabled: true },
    { name: "Zoom Live Classes", desc: "Zoom live classes and staff meetings", enabled: true },
    { name: "Income", desc: "Non-fee school income records and heads", enabled: true },
    { name: "Expenses", desc: "Operational expenses and category heads", enabled: true },
    { name: "QR Code Attendance", desc: "Fast QR scan attendance for students", enabled: true },
    { name: "CBSE Examination", desc: "CBSE exams, observations, and marksheets", enabled: true },
    { name: "Examinations", desc: "Exam groups, schedules, admit cards, results", enabled: true },
    { name: "Attendance", desc: "Daily student attendance and leave approvals", enabled: true },
    { name: "Online Examinations", desc: "Online tests and automated grading", enabled: true },
    { name: "Academics", desc: "Classes, sections, subjects, timetables, promotion", enabled: true },
    { name: "Annual Calendar", desc: "Academic holidays and school events", enabled: true },
    { name: "Calendar To Do List", desc: "Personal staff tasks and calendar reminders", enabled: true },
    { name: "Lesson Plan", desc: "Syllabus tracking, lessons, and topics", enabled: true },
    { name: "Human Resource", desc: "Staff directory, attendance, payroll, leaves", enabled: true },
    { name: "Communicate", desc: "Notice board, email, SMS, and WhatsApp alerts", enabled: true },
    { name: "Chat", desc: "Internal real-time messaging between staff and students", enabled: true },
    { name: "Download Center", desc: "Shared study materials and video tutorials", enabled: true },
    { name: "Homework", desc: "Class homework and daily assignments", enabled: true },
    { name: "Library", desc: "Book catalog, issue/return, library members", enabled: true },
    { name: "Inventory", desc: "Stock items, suppliers, stores, issue records", enabled: true },
    { name: "Student CV", desc: "Build and export student resumes", enabled: true },
    { name: "Transport", desc: "Routes, vehicles, pickup points, transport fees", enabled: true },
    { name: "Hostel", desc: "Hostel buildings, room types, student rooms", enabled: true },
    { name: "Certificate", desc: "Transfer certificates, ID cards, custom templates", enabled: true },
    { name: "Front CMS", desc: "Public school website pages, news, gallery", enabled: true },
    { name: "Multi Class", desc: "Assign students to multiple classes simultaneously", enabled: true },
    { name: "Online Admission", desc: "Public online admission form and verification", enabled: true },
    { name: "Alumni", desc: "Graduated student directory and alumni events", enabled: true },
    { name: "Reports", desc: "Student, finance, attendance, exam, and audit logs", enabled: true },
  ],
  student: [
    { name: "Fees", desc: "View fee ledger, due invoices, and pay online", enabled: true },
    { name: "Homework", desc: "View assigned homework and submit work", enabled: true },
    { name: "Download Center", desc: "Download study notes and video tutorials", enabled: true },
    { name: "Attendance", desc: "Monthly attendance summary and status", enabled: true },
    { name: "Examinations", desc: "Exam schedule, admit card, and result card", enabled: true },
    { name: "CBSE Examination", desc: "CBSE exam schedules and marksheets", enabled: true },
    { name: "Notice Board", desc: "School announcements and holiday calendar", enabled: true },
    { name: "Library", desc: "Browse books and view issued book due dates", enabled: true },
    { name: "Transport Routes", desc: "Assigned bus route, driver, and pickup point", enabled: true },
    { name: "Hostel Rooms", desc: "Assigned hostel room and fee details", enabled: true },
    { name: "Calendar To Do List", desc: "School calendar and personal study tasks", enabled: true },
    { name: "Online Examination", desc: "Attempt scheduled online tests and view scores", enabled: true },
    { name: "Teachers Rating", desc: "Rate subject teachers and submit feedback", enabled: true },
    { name: "Chat", desc: "Message teachers and school staff", enabled: true },
    { name: "Lesson Plan", desc: "Upcoming lessons and weekly timetable", enabled: true },
    { name: "Syllabus Status", desc: "Track subject-wise syllabus completion", enabled: true },
    { name: "Apply Leave", desc: "Submit student leave applications online", enabled: true },
    { name: "Zoom Live Classes", desc: "Join scheduled Zoom live classes", enabled: true },
    { name: "Gmeet Live Classes", desc: "Join scheduled Google Meet live classes", enabled: true },
    { name: "Online Course", desc: "Access enrolled video courses and quizzes", enabled: true },
    { name: "Visitor Book", desc: "View logged campus visitor entries", enabled: true },
    { name: "Student Timeline", desc: "View academic milestones and timeline notes", enabled: true },
    { name: "Behaviour Records", desc: "View conduct points and remarks", enabled: true },
    { name: "Class Timetable", desc: "Daily class schedule and subject teachers", enabled: true },
    { name: "Student CV", desc: "Build and download student resume", enabled: true },
  ],
  parent: [
    { name: "Fees", desc: "View child fee dues, receipts, and pay online", enabled: true },
    { name: "Homework", desc: "Monitor daily homework and submission status", enabled: true },
    { name: "Download Center", desc: "Access shared study materials and circulars", enabled: true },
    { name: "Attendance", desc: "Track child daily attendance summary", enabled: true },
    { name: "Examinations", desc: "View exam schedules and download report cards", enabled: true },
    { name: "CBSE Examination", desc: "View CBSE exam schedules and marksheets", enabled: true },
    { name: "Notice Board", desc: "School notices, PTM dates, and annual calendar", enabled: true },
    { name: "Library", desc: "View books issued to child and due dates", enabled: true },
    { name: "Transport Routes", desc: "Bus route, vehicle, and pickup timing", enabled: true },
    { name: "Hostel Rooms", desc: "Hostel room and warden contact details", enabled: true },
    { name: "Calendar To Do List", desc: "Academic calendar and parent reminders", enabled: true },
    { name: "Online Examination", desc: "View child online exam schedule and scores", enabled: true },
    { name: "Teachers Rating", desc: "Rate and view subject teacher feedback", enabled: true },
    { name: "Chat", desc: "Message teachers and school administration", enabled: true },
    { name: "Lesson Plan", desc: "Monitor child's upcoming lessons", enabled: true },
    { name: "Syllabus Status", desc: "Track subject-wise syllabus completion", enabled: true },
    { name: "Apply Leave", desc: "Submit leave requests on behalf of child", enabled: true },
    { name: "Zoom Live Classes", desc: "View child's Zoom live class schedule", enabled: true },
    { name: "Gmeet Live Classes", desc: "View child's Google Meet live class schedule", enabled: true },
    { name: "Online Course", desc: "Monitor child's enrolled online courses", enabled: true },
    { name: "Visitor Book", desc: "View campus visitor logs for child", enabled: true },
    { name: "Student Timeline", desc: "View child's academic milestones and remarks", enabled: true },
    { name: "Behaviour Records", desc: "View discipline and appreciation records", enabled: true },
    { name: "Class Timetable", desc: "View child's weekly class schedule", enabled: true },
  ],
};

const modulesState = { tab: "system", search: "" };

window.isSystemModuleEnabled = function (title) {
  const item = MODULES_CATALOG.system.find((m) => m.name === title);
  return item ? item.enabled : true;
};

function countRolePerms(role) {
  if (role.locked) return ALL_PERM_SLOTS;
  return Object.values(role.perms).filter(Boolean).length;
}

function renderRolesView() {
  const root = document.getElementById("view-roles");
  if (rolesState.permRoleId) {
    renderPermissionMatrix(root);
    return;
  }

  const editingRole = rolesState.editingRoleId
    ? rolesState.roles.find((r) => r.id === rolesState.editingRoleId)
    : null;
  const q = rolesState.search.toLowerCase();
  const filtered = rolesState.roles.filter((r) => r.name.toLowerCase().includes(q));

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Roles &amp; Permissions</h1>
        <p class="page-sub">System Setting &rarr; Create staff roles and control View, Add, Edit, and Delete access per module.</p>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn" type="button" data-view-link="modules">Module Toggles</button>
        <button class="btn" type="button" data-view-link="dashboard">&larr; Dashboard</button>
      </div>
    </div>

    <div class="roles-grid">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">${editingRole ? "Edit Role" : "Add Role"}</div>
            <div class="panel-sub">${editingRole ? `Updating "${editingRole.name}"` : "Create a custom staff role"}</div>
          </div>
        </div>
        <div class="panel-body">
          <form id="roleForm">
            <label class="field-label" for="roleNameInput">Name <span class="req">*</span></label>
            <input class="field-input" id="roleNameInput" type="text" placeholder="e.g. Exam Coordinator" value="${editingRole ? editingRole.name : ""}" required />
            <div class="form-actions">
              ${editingRole ? `<button class="btn" type="button" id="cancelEditRole">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${editingRole ? "Update Role" : "Save Role"}</button>
            </div>
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Role List</div>
            <div class="panel-sub">${rolesState.roles.length} roles configured</div>
          </div>
          <div class="search-wrap" style="width:220px;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="search-input" id="roleSearchInput" type="search" placeholder="Search role..." value="${rolesState.search}" />
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Role</th>
                <th>Type</th>
                <th>Permissions</th>
                <th style="text-align:right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map((r) => {
                        const count = countRolePerms(r);
                        return `
                  <tr>
                    <td><strong>${r.name}</strong></td>
                    <td><span class="badge ${r.type === "System" ? "b-paid" : "b-pending"}">${r.type}</span></td>
                    <td class="num">${count} / ${ALL_PERM_SLOTS}</td>
                    <td>
                      <div class="icon-actions">
                        ${
                          r.locked
                            ? `<span class="badge b-paid">Full Access (Locked)</span>`
                            : `
                          <button class="icon-btn primary" type="button" data-assign-role="${r.id}" data-tip="Assign Permission" aria-label="Assign Permission">${ACTION_ICONS.perm}</button>
                          <button class="icon-btn" type="button" data-edit-role="${r.id}" data-tip="Edit Role" aria-label="Edit Role">${ACTION_ICONS.edit}</button>
                          ${r.type === "Custom" ? `<button class="icon-btn danger" type="button" data-delete-role="${r.id}" data-tip="Delete Role" aria-label="Delete Role">${ACTION_ICONS.trash}</button>` : ""}
                        `
                        }
                      </div>
                    </td>
                  </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted)">No matching roles</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById("roleForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("roleNameInput");
    const name = input.value.trim();
    if (!name) return;
    const duplicate = rolesState.roles.some(
      (r) => r.name.toLowerCase() === name.toLowerCase() && r.id !== rolesState.editingRoleId
    );
    if (duplicate) {
      showToast(`Role "${name}" already exists`);
      return;
    }
    try {
      if (rolesState.editingRoleId) {
        const data = await csApi(`/api/roles/${rolesState.editingRoleId}`, {
          method: "PUT",
          body: JSON.stringify({ name }),
        });
        const target = rolesState.roles.find((r) => r.id === rolesState.editingRoleId);
        if (target) target.name = data.role.name;
        rolesState.editingRoleId = null;
        showToast(`Updated role "${data.role.name}"`);
      } else {
        const perms = buildPresetPerms("view");
        const data = await csApi("/api/roles", {
          method: "POST",
          body: JSON.stringify({ name, perms }),
        });
        rolesState.roles.push({
          id: data.role.id,
          name: data.role.name,
          type: data.role.type,
          locked: !!data.role.locked,
          perms: data.role.perms || perms,
        });
        showToast(`Created role "${data.role.name}"`);
      }
      renderRolesView();
    } catch (err) {
      showToast(err.message);
    }
  });

  const cancelBtn = document.getElementById("cancelEditRole");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      rolesState.editingRoleId = null;
      renderRolesView();
    });
  }

  const searchEl = document.getElementById("roleSearchInput");
  searchEl.addEventListener("input", (e) => {
    rolesState.search = e.target.value;
    renderRolesView();
    const next = document.getElementById("roleSearchInput");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });

  root.querySelectorAll("[data-assign-role]").forEach((btn) =>
    btn.addEventListener("click", () => {
      rolesState.permRoleId = Number(btn.dataset.assignRole);
      rolesState.permSearch = "";
      renderRolesView();
    })
  );

  root.querySelectorAll("[data-edit-role]").forEach((btn) =>
    btn.addEventListener("click", () => {
      rolesState.editingRoleId = Number(btn.dataset.editRole);
      renderRolesView();
    })
  );

  root.querySelectorAll("[data-delete-role]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = Number(btn.dataset.deleteRole);
      try {
        await csApi(`/api/roles/${id}`, { method: "DELETE" });
        rolesState.roles = rolesState.roles.filter((r) => r.id !== id);
        if (rolesState.editingRoleId === id) rolesState.editingRoleId = null;
        showToast("Custom role deleted");
        renderRolesView();
      } catch (err) {
        showToast(err.message);
      }
    })
  );
}

function renderPermissionMatrix(root) {
  const role = rolesState.roles.find((r) => r.id === rolesState.permRoleId);
  if (!role) {
    rolesState.permRoleId = null;
    renderRolesView();
    return;
  }

  const q = rolesState.permSearch.toLowerCase();

  const rowsHtml = PERMISSION_MODULES.map((group, gi) => {
    const visibleFeatures = group.features.filter(
      (f) => !q || group.module.toLowerCase().includes(q) || f.label.toLowerCase().includes(q)
    );
    if (!visibleFeatures.length) return "";
    const rowCls = gi % 2 === 1 ? "perm-row-alt" : "";
    return visibleFeatures
      .map(
        (f, fi) => `
      <tr class="${rowCls}">
        <td class="perm-module-cell">${fi === 0 ? group.module : ""}</td>
        <td>${f.label}</td>
        ${PERM_ACTIONS.map((act) => {
          if (f.actions && !f.actions.includes(act)) return `<td class="center"></td>`;
          const key = `${f.key}.${act}`;
          const checked = role.perms[key] ? "checked" : "";
          return `<td class="center"><input class="perm-check" type="checkbox" data-perm-key="${key}" ${checked} aria-label="${f.label} ${act}" /></td>`;
        }).join("")}
      </tr>`
      )
      .join("");
  }).join("");

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Assign Permission (${role.name})</h1>
        <p class="page-sub">Toggle View, Add, Edit, and Delete permissions for each module feature.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn" type="button" id="backToRoles">&larr; Back to Roles</button>
        <button class="btn" type="button" id="selectAllPerms">Select All</button>
        <button class="btn" type="button" id="clearAllPerms">Clear All</button>
        <button class="btn btn-primary" type="button" id="savePermsBtn">Save Permissions</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Permission Matrix</div>
          <div class="panel-sub num" id="permCountLabel">${countRolePerms(role)} / ${ALL_PERM_SLOTS} permissions enabled</div>
        </div>
        <div class="search-wrap" style="min-width:240px;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input class="search-input" id="permSearchInput" type="search" placeholder="Filter module or feature..." value="${rolesState.permSearch}" />
        </div>
      </div>
      <div class="table-wrap">
        <table class="perm-table">
          <thead>
            <tr>
              <th>Module</th>
              <th>Feature</th>
              <th class="center">View</th>
              <th class="center">Add</th>
              <th class="center">Edit</th>
              <th class="center">Delete</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted)">No matching features</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("backToRoles").addEventListener("click", () => {
    rolesState.permRoleId = null;
    renderRolesView();
  });

  document.getElementById("permSearchInput").addEventListener("input", (e) => {
    rolesState.permSearch = e.target.value;
    renderPermissionMatrix(root);
    const next = document.getElementById("permSearchInput");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });

  const updateCount = () => {
    document.getElementById("permCountLabel").textContent = `${countRolePerms(role)} / ${ALL_PERM_SLOTS} permissions enabled`;
  };

  root.querySelectorAll("[data-perm-key]").forEach((cb) =>
    cb.addEventListener("change", () => {
      role.perms[cb.dataset.permKey] = cb.checked;
      updateCount();
    })
  );

  const setAll = (val) => {
    PERMISSION_MODULES.forEach((g) =>
      g.features.forEach((f) => PERM_ACTIONS.forEach((a) => (role.perms[`${f.key}.${a}`] = val)))
    );
    renderPermissionMatrix(root);
  };

  document.getElementById("selectAllPerms").addEventListener("click", () => setAll(true));
  document.getElementById("clearAllPerms").addEventListener("click", () => setAll(false));
  document.getElementById("savePermsBtn").addEventListener("click", async () => {
    try {
      await csApi(`/api/roles/${role.id}`, {
        method: "PUT",
        body: JSON.stringify({ perms: role.perms }),
      });
      showToast(`Saved ${countRolePerms(role)} permissions for ${role.name}`);
    } catch (err) {
      showToast(err.message);
    }
  });
}

function renderModulesView() {
  const root = document.getElementById("view-modules");
  const list = MODULES_CATALOG[modulesState.tab];
  const q = modulesState.search.toLowerCase();
  const filtered = list.filter(
    (m) => !q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q)
  );
  const activeCount = list.filter((m) => m.enabled).length;
  const tabMeta = {
    system: "System (Staff & Main Admin)",
    student: "Student Panel",
    parent: "Parent Panel",
  };

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Modules</h1>
        <p class="page-sub">System Setting &rarr; Turn modules ON or OFF separately for System (Staff), Student, and Parent panels.</p>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn" type="button" data-view-link="roles">Roles Permissions</button>
        <button class="btn" type="button" data-view-link="dashboard">&larr; Dashboard</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head" style="flex-wrap:wrap;">
        <div>
          <div class="panel-title">${tabMeta[modulesState.tab]}</div>
          <div class="panel-sub num">${activeCount} / ${list.length} modules enabled</div>
        </div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
          <div class="search-wrap" style="width:220px;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="search-input" id="modSearchInput" type="search" placeholder="Search module..." value="${modulesState.search}" />
          </div>
          <div class="tabs">
            <button class="tab-btn ${modulesState.tab === "system" ? "active" : ""}" type="button" data-mod-tab="system">System</button>
            <button class="tab-btn ${modulesState.tab === "student" ? "active" : ""}" type="button" data-mod-tab="student">Student</button>
            <button class="tab-btn ${modulesState.tab === "parent" ? "active" : ""}" type="button" data-mod-tab="parent">Parent</button>
          </div>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Module</th>
              <th>What it controls</th>
              <th style="text-align:right">Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length
                ? filtered
                    .map(
                      (m) => `
                <tr>
                  <td><strong>${m.name}</strong></td>
                  <td style="color:var(--ink-muted)">${m.desc}</td>
                  <td style="text-align:right">
                    <label class="switch" aria-label="Toggle ${m.name}">
                      <input type="checkbox" data-mod-toggle="${m.name}" ${m.enabled ? "checked" : ""} />
                      <span class="switch-slider"></span>
                    </label>
                  </td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="3" style="text-align:center;color:var(--ink-muted)">No matching modules</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  root.querySelectorAll("[data-mod-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      modulesState.tab = btn.dataset.modTab;
      renderModulesView();
    })
  );

  document.getElementById("modSearchInput").addEventListener("input", (e) => {
    modulesState.search = e.target.value;
    renderModulesView();
    const next = document.getElementById("modSearchInput");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });

  root.querySelectorAll("[data-mod-toggle]").forEach((cb) =>
    cb.addEventListener("change", async () => {
      const target = list.find((m) => m.name === cb.dataset.modToggle);
      if (!target) return;
      target.enabled = cb.checked;
      try {
        await csApi("/api/settings/modules", {
          method: "PUT",
          body: JSON.stringify({ payload: MODULES_CATALOG }),
        });
        if (modulesState.tab === "system") {
          renderSidebar();
          renderQuickLinks();
        }
        showToast(`${target.name} (${modulesState.tab}) ${target.enabled ? "enabled" : "disabled"}`);
        renderModulesView();
      } catch (err) {
        target.enabled = !cb.checked;
        cb.checked = target.enabled;
        showToast(err.message);
      }
    })
  );
}

window.renderSettingsView = function (viewName) {
  if (viewName === "roles") renderRolesView();
  if (viewName === "modules") renderModulesView();
};
