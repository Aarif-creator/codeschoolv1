// Human Resource (HR) — All 10 screens wired to /api/hr/*
(function () {
  const hr = {
    loaded: false,
    loading: null,
    lookups: { department: [], designation: [], leave_type: [] },
    roles: [],
    staff: [],
    leaves: [],
    ratings: [],
    dir: { role: "", kw: "", tab: "card", formOpen: false, editing: null },
    dis: { role: "", kw: "", tab: "card" },
    att: { role: "Teacher", date: new Date().toISOString().slice(0, 10), rows: null },
    pay: { role: "Admin", month: "November", year: "2026", rows: null },
    editingLookup: { department: null, designation: null, leave_type: null },
    search: {},
  };

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const YEARS = ["2025", "2026", "2027"];
  const ATT_STATUSES = ["Present", "Late", "Absent", "Half Day", "Holiday", "Half Day (Second Half)"];

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const todayIso = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (iso) => {
    if (!iso) return "—";
    const p = String(iso).split("-");
    return p.length === 3 ? `${p[1]}/${p[2]}/${p[0]}` : iso;
  };
  const opts = (list, selected, placeholder = "Select") =>
    `<option value="">${esc(placeholder)}</option>` +
    list.map((v) => `<option value="${esc(v)}" ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded() {
    if (hr.loaded) return;
    if (!hr.loading) {
      hr.loading = csApi("/api/hr/bootstrap")
        .then((d) => {
          hr.lookups = d.lookups || hr.lookups;
          hr.roles = d.roles || [];
          hr.staff = d.staff || [];
          hr.leaves = d.leaves || [];
          hr.ratings = d.ratings || [];
          hr.loaded = true;
        })
        .catch((err) => {
          hr.loading = null;
          showToast(err.message || "Failed to load HR");
        });
    }
    await hr.loading;
  }

  function filterList(rows, q, fields) {
    const term = (q || "").trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) => fields.some((f) => String(r[f] ?? "").toLowerCase().includes(term)));
  }

  function exportCsv(filename, headers, rows) {
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} rows`);
  }

  async function uploadHrFile(file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
    const res = await fetch("/api/hr/upload", {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Upload failed");
    return data;
  }

  // ==================== 1. STAFF DIRECTORY & DISABLED STAFF ====================
  function renderStaffDirectory(container, isDisabled) {
    if (!isDisabled && hr.dir.formOpen) return renderStaffForm(container);
    const state = isDisabled ? hr.dis : hr.dir;
    const targetStatus = isDisabled ? "disabled" : "active";
    const list = hr.staff.filter((s) => {
      if (s.status !== targetStatus) return false;
      if (state.role && s.role !== state.role) return false;
      if (state.kw) {
        const hay = `${s.staff_id} ${s.first_name} ${s.last_name} ${s.role} ${s.department} ${s.designation} ${s.phone}`.toLowerCase();
        if (!hay.includes(state.kw.toLowerCase())) return false;
      }
      return true;
    });

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">${isDisabled ? "Disabled Staff" : "Staff Directory"}</h1><p class="page-sub">Human Resource &rarr; ${isDisabled ? "Manage disabled staff records." : "Browse, add, and manage school staff."}</p></div>
        ${!isDisabled ? `<button class="btn btn-primary" id="hrAddStaffBtn" type="button">+ Add Staff</button>` : ""}
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:1fr auto 1fr auto;gap:12px;align-items:end;">
          <div><label class="field-label">Role</label><select class="input" id="hrDirRole">${opts(hr.roles, state.role, "All Roles")}</select></div>
          <button class="btn btn-primary" id="hrDirSearchRole" type="button">Search</button>
          <div><label class="field-label">Search By Keyword</label><input class="input" id="hrDirKw" placeholder="Search By Staff ID, Name, Role etc..." value="${esc(state.kw)}"/></div>
          <button class="btn btn-primary" id="hrDirSearchKw" type="button">Search</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-sm ${state.tab === "card" ? "btn-primary" : ""}" id="hrTabCard" type="button">Card View</button>
            <button class="btn btn-sm ${state.tab === "list" ? "btn-primary" : ""}" id="hrTabList" type="button">List View</button>
          </div>
          <div class="panel-title">${list.length} Staff</div>
        </div>
        <div class="panel-body">
          ${
            state.tab === "card"
              ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;">
                  ${
                    list.length
                      ? list
                          .map((s) => {
                            const init = `${s.first_name?.[0] || ""}${s.last_name?.[0] || ""}`.toUpperCase();
                            return `<div style="border:1px solid var(--border);border-radius:12px;padding:14px;display:flex;gap:12px;align-items:flex-start;background:var(--card);">
                              <div class="avatar" style="width:54px;height:54px;font-size:16px;flex-shrink:0;">${s.photo_url ? `<img src="${esc(s.photo_url)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;"/>` : esc(init)}</div>
                              <div style="min-width:0;flex:1;">
                                <div style="font-weight:700;font-size:15px;">${esc(s.first_name + " " + (s.last_name || ""))}</div>
                                <div class="panel-sub" style="font-size:12px;">${esc(s.staff_id)} &bull; ${esc(s.phone || "—")}</div>
                                <div class="panel-sub" style="font-size:12px;">${esc(s.work_location || s.department || "—")}</div>
                                <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
                                  <span class="badge">${esc(s.role)}</span>
                                  ${s.designation ? `<span class="badge">${esc(s.designation)}</span>` : ""}
                                </div>
                                <div style="display:flex;gap:6px;margin-top:10px;">
                                  <button class="btn btn-sm" data-sact="edit" data-id="${s.id}" type="button">Edit</button>
                                  <button class="btn btn-sm" data-sact="toggle" data-id="${s.id}" type="button">${isDisabled ? "Enable" : "Disable"}</button>
                                  ${isDisabled ? `<button class="btn btn-sm" data-sact="del" data-id="${s.id}" style="color:#ef4444;" type="button">Delete</button>` : ""}
                                </div>
                              </div>
                            </div>`;
                          })
                          .join("")
                      : `<div style="color:var(--muted);">No staff records found.</div>`
                  }
                </div>`
              : `<div class="table-wrap"><table>
                  <thead><tr><th>Staff ID</th><th>Name</th><th>Role</th><th>Department</th><th>Designation</th><th>Mobile</th><th style="text-align:right;">Action</th></tr></thead>
                  <tbody>
                    ${list.map((s) => `<tr>
                      <td class="num">${esc(s.staff_id)}</td>
                      <td><strong>${esc(s.first_name + " " + (s.last_name || ""))}</strong></td>
                      <td>${esc(s.role)}</td>
                      <td>${esc(s.department || "—")}</td>
                      <td>${esc(s.designation || "—")}</td>
                      <td class="num">${esc(s.phone || "—")}</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button class="btn btn-sm" data-sact="edit" data-id="${s.id}" type="button">&#9998;</button>
                        <button class="btn btn-sm" data-sact="toggle" data-id="${s.id}" type="button">${isDisabled ? "Enable" : "Disable"}</button>
                      </td>
                    </tr>`).join("")}
                  </tbody>
                </table></div>`
          }
        </div>
      </div>`;

    container.querySelector("#hrAddStaffBtn")?.addEventListener("click", () => {
      hr.dir.formOpen = true;
      hr.dir.editing = null;
      renderStaffDirectory(container, false);
    });
    const applyFilter = () => {
      state.role = container.querySelector("#hrDirRole").value;
      state.kw = container.querySelector("#hrDirKw").value.trim();
      renderStaffDirectory(container, isDisabled);
    };
    container.querySelector("#hrDirSearchRole").onclick = applyFilter;
    container.querySelector("#hrDirSearchKw").onclick = applyFilter;
    container.querySelector("#hrTabCard").onclick = () => { state.tab = "card"; renderStaffDirectory(container, isDisabled); };
    container.querySelector("#hrTabList").onclick = () => { state.tab = "list"; renderStaffDirectory(container, isDisabled); };

    container.querySelectorAll("button[data-sact]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = hr.staff.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.sact === "edit") {
          hr.dir.editing = item;
          hr.dir.formOpen = true;
          renderStaffDirectory(container, false);
        } else if (btn.dataset.sact === "toggle") {
          const next = isDisabled ? "active" : "disabled";
          const res = await csApi(`/api/hr/staff/${id}/status`, { method: "PUT", body: JSON.stringify({ status: next }) });
          hr.staff = hr.staff.map((x) => (x.id === id ? res.item : x));
          showToast(isDisabled ? "Staff enabled" : "Staff disabled");
          renderStaffDirectory(container, isDisabled);
        } else if (btn.dataset.sact === "del" && confirm(`Delete ${item.first_name}?`)) {
          await csApi(`/api/hr/staff/${id}`, { method: "DELETE" });
          hr.staff = hr.staff.filter((x) => x.id !== id);
          showToast("Staff deleted");
          renderStaffDirectory(container, isDisabled);
        }
      };
    });
  }

  function renderStaffForm(container) {
    const d = hr.dir.editing || { dob: "1990-01-01", date_of_joining: todayIso(), gender: "Male", basic_salary: 0 };
    const ex = d.extra || {};
    const depts = hr.lookups.department.map((x) => x.name);
    const desigs = hr.lookups.designation.map((x) => x.name);

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">${hr.dir.editing ? "Edit" : "Add"} Staff</h1><p class="page-sub">Human Resource &rarr; Staff basic, payroll, leave, and bank details.</p></div>
        <button class="btn" id="hrStaffBack" type="button">&larr; Back</button>
      </div>
      <form id="hrStaffForm" class="panel">
        <div class="panel-head"><div class="panel-title">Basic Information</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
          <div><label class="field-label">Staff ID *</label><input class="input" name="staff_id" required value="${esc(d.staff_id)}"/></div>
          <div><label class="field-label">Role *</label><select class="input" name="role" required>${opts(hr.roles, d.role)}</select></div>
          <div><label class="field-label">Designation</label><select class="input" name="designation">${opts(desigs, d.designation)}</select></div>
          <div><label class="field-label">Department</label><select class="input" name="department">${opts(depts, d.department)}</select></div>
          <div><label class="field-label">First Name *</label><input class="input" name="first_name" required value="${esc(d.first_name)}"/></div>
          <div><label class="field-label">Last Name</label><input class="input" name="last_name" value="${esc(d.last_name)}"/></div>
          <div><label class="field-label">Father Name</label><input class="input" name="father_name" value="${esc(d.father_name)}"/></div>
          <div><label class="field-label">Mother Name</label><input class="input" name="mother_name" value="${esc(d.mother_name)}"/></div>
          <div><label class="field-label">Email (Login Username) *</label><input class="input" type="email" name="email" required value="${esc(d.email)}"/></div>
          <div><label class="field-label">Gender *</label><select class="input" name="gender" required>${opts(["Male", "Female", "Other"], d.gender)}</select></div>
          <div><label class="field-label">Date Of Birth *</label><input class="input" type="date" name="dob" required value="${esc(d.dob)}"/></div>
          <div><label class="field-label">Date Of Joining</label><input class="input" type="date" name="date_of_joining" value="${esc(d.date_of_joining)}"/></div>
          <div><label class="field-label">Phone</label><input class="input" name="phone" value="${esc(d.phone)}"/></div>
          <div><label class="field-label">Emergency Contact Number</label><input class="input" name="emergency_phone" value="${esc(d.emergency_phone)}"/></div>
          <div><label class="field-label">Marital Status</label><select class="input" name="marital_status">${opts(["Single", "Married", "Widowed", "Separated"], d.marital_status)}</select></div>
          <div><label class="field-label">Photo</label><input class="input" type="file" name="photo_file" accept="image/*"/></div>
          <div style="grid-column:span 2;"><label class="field-label">Address</label><input class="input" name="address" value="${esc(d.address)}"/></div>
          <div style="grid-column:span 2;"><label class="field-label">Permanent Address</label><input class="input" name="permanent_address" value="${esc(d.permanent_address)}"/></div>
          <div><label class="field-label">Qualification</label><input class="input" name="qualification" value="${esc(d.qualification)}"/></div>
          <div><label class="field-label">Work Experience</label><input class="input" name="work_experience" value="${esc(d.work_experience)}"/></div>
          <div><label class="field-label">PAN Number</label><input class="input" name="pan_number" value="${esc(d.pan_number)}"/></div>
          <div><label class="field-label">Note</label><input class="input" name="note" value="${esc(d.note)}"/></div>
        </div>
        <div class="panel-head"><div class="panel-title">Payroll &amp; Bank Details</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
          <div><label class="field-label">EPF No.</label><input class="input" name="epf_no" value="${esc(ex.epf_no)}"/></div>
          <div><label class="field-label">Basic Salary</label><input class="input" type="number" step="0.01" name="basic_salary" value="${esc(d.basic_salary || 0)}"/></div>
          <div><label class="field-label">Contract Type</label><select class="input" name="contract_type">${opts(["Permanent", "Probation"], d.contract_type)}</select></div>
          <div><label class="field-label">Work Shift</label><input class="input" name="work_shift" value="${esc(d.work_shift)}"/></div>
          <div><label class="field-label">Work Location</label><input class="input" name="work_location" value="${esc(d.work_location)}"/></div>
          <div><label class="field-label">Bank Account Title</label><input class="input" name="bank_title" value="${esc(ex.bank_title)}"/></div>
          <div><label class="field-label">Bank Account Number</label><input class="input" name="bank_account" value="${esc(ex.bank_account)}"/></div>
          <div><label class="field-label">Bank Name</label><input class="input" name="bank_name" value="${esc(ex.bank_name)}"/></div>
          <div><label class="field-label">IFSC Code</label><input class="input" name="ifsc" value="${esc(ex.ifsc)}"/></div>
        </div>
        <div class="panel-body" style="display:flex;justify-content:flex-end;gap:10px;border-top:1px solid var(--border);">
          <button class="btn" type="button" id="hrStaffCancel">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`;

    const goBack = () => { hr.dir.formOpen = false; hr.dir.editing = null; renderStaffDirectory(container, false); };
    container.querySelector("#hrStaffBack").onclick = goBack;
    container.querySelector("#hrStaffCancel").onclick = goBack;
    container.querySelector("#hrStaffForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const photoFile = fd.get("photo_file");
      fd.delete("photo_file");
      const raw = Object.fromEntries(fd.entries());
      const extra = { epf_no: raw.epf_no, bank_title: raw.bank_title, bank_account: raw.bank_account, bank_name: raw.bank_name, ifsc: raw.ifsc };
      ["epf_no", "bank_title", "bank_account", "bank_name", "ifsc"].forEach((k) => delete raw[k]);
      raw.extra = extra;
      raw.photo_url = d.photo_url || null;
      try {
        if (photoFile && photoFile.size > 0) {
          const up = await uploadHrFile(photoFile);
          raw.photo_url = up.url;
        }
        if (hr.dir.editing) {
          const id = hr.dir.editing.id;
          const res = await csApi(`/api/hr/staff/${id}`, { method: "PUT", body: JSON.stringify(raw) });
          hr.staff = hr.staff.map((x) => (x.id === id ? res.item : x));
          showToast("Staff updated");
        } else {
          const res = await csApi("/api/hr/staff", { method: "POST", body: JSON.stringify(raw) });
          hr.staff.push(res.item);
          showToast("Staff added");
        }
        goBack();
      } catch (err) { showToast(err.message); }
    };
  }

  // ==================== 2. STAFF ATTENDANCE ====================
  async function loadStaffAttendance() {
    const q = new URLSearchParams({ role: hr.att.role, date: hr.att.date }).toString();
    const res = await csApi(`/api/hr/attendance?${q}`);
    hr.att.rows = res.rows || [];
  }

  function renderStaffAttendance(container) {
    const rows = hr.att.rows || [];
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Staff Attendance</h1><p class="page-sub">Human Resource &rarr; Mark daily staff attendance by role.</p></div></div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:end;">
          <div><label class="field-label">Role</label><select class="input" id="hraRole">${opts(hr.roles, hr.att.role, "All Roles")}</select></div>
          <div><label class="field-label">Attendance Date *</label><input class="input" type="date" id="hraDate" value="${esc(hr.att.date)}"/></div>
          <button class="btn btn-primary" id="hraSearch" type="button">Search</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span class="panel-title">Staff List (${rows.length})</span>
            <span style="font-size:13px;color:var(--muted);">Set attendance for all Staff as:</span>
            ${ATT_STATUSES.map((st) => `<label style="font-size:12.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="hraAll" value="${st}"/> ${st}</label>`).join("")}
          </div>
          <button class="btn btn-primary btn-sm" id="hraSave" type="button" ${rows.length ? "" : "disabled"}>Save Attendance</button>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>#</th><th>Staff ID</th><th>Name</th><th>Role</th><th>Attendance</th><th>Date</th><th>Source</th><th>Entry Time</th><th>Exit Time</th><th>Note</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((r, i) => `<tr data-sid="${r.hr_staff_id}">
              <td class="num">${i + 1}</td>
              <td class="num">${esc(r.staff_id)}</td>
              <td><strong>${esc(r.name)}</strong></td>
              <td>${esc(r.role)}</td>
              <td><div style="display:flex;flex-wrap:wrap;gap:6px 12px;max-width:340px;">${ATT_STATUSES.map((st) => `<label style="font-size:12.5px;display:inline-flex;align-items:center;gap:4px;"><input type="radio" name="hra_${r.hr_staff_id}" value="${st}" ${r.status === st ? "checked" : ""}/> ${st}</label>`).join("")}</div></td>
              <td class="num">${r.saved ? fmtDate(r.date) : "—"}</td>
              <td>${esc(r.source)}</td>
              <td><input class="input" data-f="entry_time" value="${esc(r.entry_time)}" style="width:95px;"/></td>
              <td><input class="input" data-f="exit_time" value="${esc(r.exit_time)}" style="width:95px;"/></td>
              <td><input class="input" data-f="note" value="${esc(r.note)}" style="width:120px;"/></td>
            </tr>`).join("") : `<tr><td colspan="10" style="text-align:center;padding:24px;">No staff found</td></tr>`}
          </tbody>
        </table></div>
      </div>`;

    container.querySelector("#hraSearch").onclick = async () => {
      hr.att.role = container.querySelector("#hraRole").value;
      hr.att.date = container.querySelector("#hraDate").value || todayIso();
      await loadStaffAttendance();
      renderStaffAttendance(container);
    };
    container.querySelectorAll('input[name="hraAll"]').forEach((rad) => {
      rad.onchange = () => {
        hr.att.rows.forEach((r) => (r.status = rad.value));
        container.querySelectorAll("tr[data-sid]").forEach((tr) => {
          const t = tr.querySelector(`input[value="${rad.value}"]`);
          if (t) t.checked = true;
        });
      };
    });
    container.querySelectorAll("tr[data-sid]").forEach((tr) => {
      const sid = Number(tr.dataset.sid);
      const rec = hr.att.rows.find((x) => x.hr_staff_id === sid);
      if (!rec) return;
      tr.querySelectorAll(`input[name="hra_${sid}"]`).forEach((rad) => (rad.onchange = () => (rec.status = rad.value)));
      tr.querySelectorAll("input[data-f]").forEach((inp) => (inp.oninput = () => (rec[inp.dataset.f] = inp.value)));
    });
    container.querySelector("#hraSave").onclick = async () => {
      await csApi("/api/hr/attendance", { method: "POST", body: JSON.stringify({ date: hr.att.date, records: hr.att.rows }) });
      hr.att.rows.forEach((r) => { r.saved = true; r.date = hr.att.date; r.source = "Manual"; });
      showToast("Staff attendance saved");
      renderStaffAttendance(container);
    };
  }

  // ==================== 3. PAYROLL ====================
  async function loadPayroll() {
    const q = new URLSearchParams({ role: hr.pay.role, month: hr.pay.month, year: hr.pay.year }).toString();
    const res = await csApi(`/api/hr/payroll?${q}`);
    hr.pay.rows = res.rows || [];
  }

  function renderPayroll(container) {
    const rows = hr.pay.rows || [];
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Payroll</h1><p class="page-sub">Human Resource &rarr; Generate payroll, record salary payment, and view payslips.</p></div></div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:14px;align-items:end;">
          <div><label class="field-label">Role</label><select class="input" id="payRole">${opts(hr.roles, hr.pay.role, "All Roles")}</select></div>
          <div><label class="field-label">Month</label><select class="input" id="payMonth">${opts(MONTHS, hr.pay.month)}</select></div>
          <div><label class="field-label">Year</label><select class="input" id="payYear">${opts(YEARS, hr.pay.year)}</select></div>
          <button class="btn btn-primary" id="paySearch" type="button">Search</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Staff List (${rows.length})</div><button class="btn btn-sm" onclick="window.print()" type="button">Print</button></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Staff ID</th><th>Name</th><th>Role</th><th>Department</th><th>Designation</th><th>Phone</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((r) => `<tr>
              <td class="num">${esc(r.staff_id)}</td>
              <td><strong>${esc(r.name)}</strong></td>
              <td>${esc(r.role)}</td>
              <td>${esc(r.department)}</td>
              <td>${esc(r.designation)}</td>
              <td class="num">${esc(r.phone)}</td>
              <td><span class="badge ${r.status === "Paid" ? "b-paid" : r.status === "Generated" ? "" : "b-due"}">${esc(r.status)}</span></td>
              <td style="text-align:right;white-space:nowrap;">
                ${
                  r.status === "Not Generated"
                    ? `<button class="btn btn-primary btn-sm" data-pact="gen" data-id="${r.hr_staff_id}" type="button">Generate Payroll</button>`
                    : r.status === "Generated"
                    ? `<button class="btn btn-primary btn-sm" data-pact="pay" data-id="${r.hr_staff_id}" type="button">Proceed To Pay</button>
                       <button class="btn btn-sm" data-pact="rev" data-id="${r.hr_staff_id}" type="button">Revert</button>`
                    : `<button class="btn btn-sm" data-pact="rev" data-id="${r.hr_staff_id}" title="Revert" type="button">&#8634;</button>
                       <button class="btn btn-primary btn-sm" data-pact="slip" data-id="${r.hr_staff_id}" type="button">View Payslip</button>`
                }
              </td>
            </tr>`).join("") : `<tr><td colspan="8" style="text-align:center;padding:24px;">No staff found</td></tr>`}
          </tbody>
        </table></div>
      </div>`;

    container.querySelector("#paySearch").onclick = async () => {
      hr.pay.role = container.querySelector("#payRole").value;
      hr.pay.month = container.querySelector("#payMonth").value || hr.pay.month;
      hr.pay.year = container.querySelector("#payYear").value || hr.pay.year;
      await loadPayroll();
      renderPayroll(container);
    };

    container.querySelectorAll("button[data-pact]").forEach((btn) => {
      const sid = Number(btn.dataset.id);
      const row = rows.find((x) => x.hr_staff_id === sid);
      if (!row) return;
      btn.onclick = async () => {
        const act = btn.dataset.pact;
        if (act === "gen") return openGeneratePayrollModal(row, container);
        if (act === "pay") return openPayModal(row, container);
        if (act === "slip") return openPayslipModal(row);
        if (act === "rev" && row.payroll && confirm("Revert this payroll?")) {
          await csApi(`/api/hr/payroll/${row.payroll.id}`, { method: "DELETE" });
          await loadPayroll();
          showToast("Payroll reverted");
          renderPayroll(container);
        }
      };
    });
  }

  function openGeneratePayrollModal(row, container) {
    openModal(`
      <div class="modal-head"><h3>Generate Payroll — ${esc(row.name)} (${esc(hr.pay.month)} ${esc(hr.pay.year)})</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="genPayForm" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Basic Salary ($)</label><input class="input" type="number" step="0.01" name="basic" required value="${row.basic_salary}"/></div>
        <div><label class="field-label">Total Allowance ($)</label><input class="input" type="number" step="0.01" name="total_allowance" value="0"/></div>
        <div><label class="field-label">Total Deduction ($)</label><input class="input" type="number" step="0.01" name="total_deduction" value="0"/></div>
        <div><label class="field-label">Tax ($)</label><input class="input" type="number" step="0.01" name="tax" value="0"/></div>
        <div style="grid-column:1/-1;"><label class="field-label">Note</label><input class="input" name="note"/></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Generate</button>
        </div>
      </form>`);
    document.getElementById("genPayForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      await csApi("/api/hr/payroll/generate", {
        method: "POST",
        body: JSON.stringify({ ...payload, hr_staff_id: row.hr_staff_id, month: hr.pay.month, year: hr.pay.year }),
      });
      closeModal();
      await loadPayroll();
      showToast("Payroll generated");
      renderPayroll(container);
    };
  }

  function openPayModal(row, container) {
    openModal(`
      <div class="modal-head"><h3>Proceed To Pay — ${esc(row.name)}</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="payModalForm" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Net Salary</label><input class="input" readonly value="$${Number(row.payroll.net_salary).toFixed(2)}"/></div>
        <div><label class="field-label">Payment Mode *</label><select class="input" name="payment_mode" required>${opts(["Cash", "Bank Transfer", "Cheque"], "Bank Transfer")}</select></div>
        <div><label class="field-label">Payment Date *</label><input class="input" type="date" name="payment_date" required value="${todayIso()}"/></div>
        <div><label class="field-label">Note</label><input class="input" name="note"/></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Confirm Payment</button>
        </div>
      </form>`);
    document.getElementById("payModalForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      await csApi(`/api/hr/payroll/${row.payroll.id}/pay`, { method: "POST", body: JSON.stringify(payload) });
      closeModal();
      await loadPayroll();
      showToast("Salary paid");
      renderPayroll(container);
    };
  }

  function openPayslipModal(row) {
    const p = row.payroll;
    openModal(`
      <div class="modal-head"><h3>Payslip — ${esc(hr.pay.month)} ${esc(hr.pay.year)}</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 0;font-size:14px;">
        <div><strong>Name:</strong> ${esc(row.name)} (${esc(row.staff_id)})</div>
        <div><strong>Role:</strong> ${esc(row.role)}</div>
        <div><strong>Basic Salary:</strong> $${Number(p.basic).toFixed(2)}</div>
        <div><strong>Allowance:</strong> +$${Number(p.total_allowance).toFixed(2)}</div>
        <div><strong>Deduction:</strong> -$${Number(p.total_deduction).toFixed(2)}</div>
        <div><strong>Tax:</strong> -$${Number(p.tax).toFixed(2)}</div>
        <div><strong>Payment Mode:</strong> ${esc(p.payment_mode)}</div>
        <div><strong>Payment Date:</strong> ${fmtDate(p.payment_date)}</div>
        <div style="grid-column:1/-1;font-size:16px;font-weight:700;padding-top:8px;border-top:1px solid var(--border);">Net Salary Paid: $${Number(p.net_salary).toFixed(2)}</div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;"><button class="btn" onclick="window.print()" type="button">Print</button><button class="btn btn-primary" onclick="closeModal()" type="button">Close</button></div>`);
  }

  // ==================== 4 & 5. APPROVE LEAVE REQUEST & APPLY LEAVE ====================
  function renderStaffLeaves(container, isAdminView) {
    const list = filterList(hr.leaves, hr.search.leaves, ["staff_name", "leave_type", "status", "reason"]);
    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">${isAdminView ? "Approve Leave Request" : "Leaves"}</h1><p class="page-sub">Human Resource &rarr; ${isAdminView ? "Review and approve staff leave requests." : "Apply for leave and track request status."}</p></div>
        <button class="btn btn-primary" id="hrLvAddBtn" type="button">${isAdminView ? "Add Leave Request" : "Apply Leave"}</button>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Leave List (${list.length})</div>
          <div style="display:flex;gap:8px;">
            <input class="input" id="hrLvQ" placeholder="Search..." value="${esc(hr.search.leaves || "")}" style="width:200px;"/>
            <button class="btn btn-sm" id="hrLvCsv" type="button">CSV</button>
            <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
          </div>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Staff</th><th>Leave Type</th><th>Half Day</th><th>Leave Date</th><th>Days</th><th>Apply Date</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
          <tbody>
            ${list.length ? list.map((l) => `<tr>
              <td><strong>${esc(l.staff_name)}</strong></td>
              <td>${esc(l.leave_type)}</td>
              <td>${esc(l.half_day || "—")}</td>
              <td class="num">${fmtDate(l.from_date)} - ${fmtDate(l.to_date)}</td>
              <td class="num">${Number(l.days).toFixed(2)}</td>
              <td class="num">${fmtDate(l.apply_date)}</td>
              <td><span class="badge ${l.status === "Approved" ? "b-paid" : l.status === "Disapproved" ? "b-due" : ""}">${esc(l.status)}</span></td>
              <td style="text-align:right;white-space:nowrap;">
                <button class="btn btn-sm" data-lact="edit" data-id="${l.id}" type="button">&#9776;</button>
                <button class="btn btn-sm" data-lact="del" data-id="${l.id}" style="color:#ef4444;" type="button">&times;</button>
              </td>
            </tr>`).join("") : `<tr><td colspan="8" style="text-align:center;padding:24px;">No leave requests</td></tr>`}
          </tbody>
        </table></div>
      </div>`;

    container.querySelector("#hrLvQ").oninput = (e) => { hr.search.leaves = e.target.value; renderStaffLeaves(container, isAdminView); };
    container.querySelector("#hrLvCsv").onclick = () => exportCsv("staff-leaves.csv", ["Staff", "Leave Type", "From", "To", "Days", "Status"], list.map((l) => [l.staff_name, l.leave_type, l.from_date, l.to_date, l.days, l.status]));
    container.querySelector("#hrLvAddBtn").onclick = () => openStaffLeaveModal(null, isAdminView, container);
    container.querySelectorAll("button[data-lact]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = hr.leaves.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.lact === "edit") return openStaffLeaveModal(item, isAdminView, container);
        if (btn.dataset.lact === "del" && confirm("Delete this leave request?")) {
          await csApi(`/api/hr/leaves/${id}`, { method: "DELETE" });
          hr.leaves = hr.leaves.filter((x) => x.id !== id);
          showToast("Leave deleted");
          renderStaffLeaves(container, isAdminView);
        }
      };
    });
  }

  function openStaffLeaveModal(item, isAdminView, container) {
    const leaveTypes = hr.lookups.leave_type.map((x) => x.name);
    const activeStaff = hr.staff.filter((s) => s.status === "active");
    const d = item || { apply_date: todayIso(), status: "Pending", half_day: "" };
    const selStaff = activeStaff.find((s) => s.id === d.hr_staff_id);
    const initRole = selStaff?.role || hr.roles[0] || "";

    const staffOpts = (role, selectedId) =>
      `<option value="">Select</option>` +
      activeStaff
        .filter((s) => !role || s.role === role)
        .map((s) => `<option value="${s.id}" ${Number(selectedId) === s.id ? "selected" : ""}>${esc(s.first_name + " " + (s.last_name || ""))} (${esc(s.staff_id)})</option>`)
        .join("");

    openModal(`
      <div class="modal-head"><h3>${item ? "Edit" : "Add"} Staff Leave</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="hrLvForm" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Role *</label><select class="input" id="hrLvRole">${opts(hr.roles, initRole, "All Roles")}</select></div>
        <div><label class="field-label">Name *</label><select class="input" name="hr_staff_id" id="hrLvStaff" required>${staffOpts(initRole, d.hr_staff_id)}</select></div>
        <div><label class="field-label">Apply Date *</label><input class="input" type="date" name="apply_date" required value="${esc(d.apply_date)}"/></div>
        <div><label class="field-label">Leave Type *</label><select class="input" name="leave_type" required>${opts(leaveTypes, d.leave_type)}</select></div>
        <div><label class="field-label">Leave From Date *</label><input class="input" type="date" name="from_date" required value="${esc(d.from_date)}"/></div>
        <div><label class="field-label">Leave To Date *</label><input class="input" type="date" name="to_date" required value="${esc(d.to_date)}"/></div>
        <div style="grid-column:1/-1;display:flex;gap:16px;">
          <label><input type="radio" name="half_day" value="" ${!d.half_day ? "checked" : ""}/> Full Day</label>
          <label><input type="radio" name="half_day" value="First Half" ${d.half_day === "First Half" ? "checked" : ""}/> Half Day (First Half)</label>
          <label><input type="radio" name="half_day" value="Second Half" ${d.half_day === "Second Half" ? "checked" : ""}/> Half Day (Second Half)</label>
        </div>
        <div><label class="field-label">Reason</label><textarea class="input" name="reason" rows="2">${esc(d.reason)}</textarea></div>
        <div><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
        <div><label class="field-label">Attach Document</label><input class="input" type="file" name="doc_file"/></div>
        ${
          isAdminView
            ? `<div><label class="field-label">Status</label><div style="display:flex;gap:12px;margin-top:8px;">
                ${["Pending", "Approved", "Disapproved"].map((st) => `<label><input type="radio" name="status" value="${st}" ${(d.status || "Pending") === st ? "checked" : ""}/> ${st}</label>`).join("")}
              </div></div>`
            : `<input type="hidden" name="status" value="${esc(d.status || "Pending")}"/>`
        }
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    document.getElementById("hrLvRole").onchange = (e) => {
      document.getElementById("hrLvStaff").innerHTML = staffOpts(e.target.value, null);
    };
    document.getElementById("hrLvForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("doc_file");
      fd.delete("doc_file");
      const payload = Object.fromEntries(fd.entries());
      payload.hr_staff_id = Number(payload.hr_staff_id);
      if (file && file.size > 0) {
        const up = await uploadHrFile(file);
        payload.doc_url = up.url;
        payload.doc_name = up.name;
      }
      if (item) {
        const res = await csApi(`/api/hr/leaves/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
        hr.leaves = hr.leaves.map((x) => (x.id === item.id ? res.leave : x));
        showToast("Leave updated");
      } else {
        const res = await csApi("/api/hr/leaves", { method: "POST", body: JSON.stringify(payload) });
        hr.leaves.unshift(res.leave);
        showToast("Leave submitted");
      }
      closeModal();
      renderStaffLeaves(container, isAdminView);
    };
  }

  // ==================== 6. TEACHERS RATING ====================
  function renderTeachersRating(container) {
    const list = filterList(hr.ratings, hr.search.rating, ["staff_id", "staff_name", "comment", "student_name", "status"]);
    const stars = (n) => `<span style="color:#f59e0b;">${"&#9733;".repeat(n)}</span><span style="color:#cbd5e1;">${"&#9733;".repeat(5 - n)}</span> ${n}`;
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Teachers Rating List</h1><p class="page-sub">Human Resource &rarr; Approve or reject teacher ratings submitted by students &amp; parents.</p></div></div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Teachers Rating List (${list.length})</div>
          <div style="display:flex;gap:8px;">
            <input class="input" id="hrRatQ" placeholder="Search..." value="${esc(hr.search.rating || "")}" style="width:200px;"/>
            <button class="btn btn-sm" id="hrRatCsv" type="button">CSV</button>
          </div>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Staff ID</th><th>Name</th><th>Rating</th><th>Comment</th><th>Status</th><th>Student Name</th><th style="text-align:right;">Action</th></tr></thead>
          <tbody>
            ${list.length ? list.map((r) => `<tr>
              <td class="num">${esc(r.staff_id)}</td>
              <td><strong>${esc(r.staff_name)}</strong></td>
              <td style="white-space:nowrap;">${stars(r.rating)}</td>
              <td>${esc(r.comment)}</td>
              <td><span class="badge ${r.status === "Approved" ? "b-paid" : r.status === "Rejected" ? "b-due" : ""}">${esc(r.status)}</span></td>
              <td>${esc(r.student_name)}</td>
              <td style="text-align:right;white-space:nowrap;">
                ${r.status !== "Approved" ? `<button class="btn btn-primary btn-sm" data-ract="Approved" data-id="${r.id}" type="button">Approve</button>` : ""}
                ${r.status !== "Rejected" ? `<button class="btn btn-sm" data-ract="Rejected" data-id="${r.id}" style="color:#d97706;" type="button">Reject</button>` : ""}
                <button class="btn btn-sm" data-ract="del" data-id="${r.id}" style="color:#ef4444;" type="button">&times;</button>
              </td>
            </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;">No ratings</td></tr>`}
          </tbody>
        </table></div>
      </div>`;

    container.querySelector("#hrRatQ").oninput = (e) => { hr.search.rating = e.target.value; renderTeachersRating(container); };
    container.querySelector("#hrRatCsv").onclick = () => exportCsv("teachers-rating.csv", ["Staff ID", "Name", "Rating", "Comment", "Status", "Student"], list.map((r) => [r.staff_id, r.staff_name, r.rating, r.comment, r.status, r.student_name]));
    container.querySelectorAll("button[data-ract]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const act = btn.dataset.ract;
      btn.onclick = async () => {
        if (act === "del") {
          if (!confirm("Delete this rating?")) return;
          await csApi(`/api/hr/ratings/${id}`, { method: "DELETE" });
          hr.ratings = hr.ratings.filter((x) => x.id !== id);
          showToast("Rating deleted");
        } else {
          const res = await csApi(`/api/hr/ratings/${id}`, { method: "PUT", body: JSON.stringify({ status: act }) });
          hr.ratings = hr.ratings.map((x) => (x.id === id ? { ...x, status: res.status } : x));
          showToast(`Rating ${act.toLowerCase()}`);
        }
        renderTeachersRating(container);
      };
    });
  }

  // ==================== 7, 8, 9. LOOKUPS (DEPARTMENT, DESIGNATION, LEAVE TYPE) ====================
  function renderLookup(container, type, title, fieldLabel) {
    const items = hr.lookups[type] || [];
    const list = filterList(items, hr.search[type], ["name"]);
    const d = hr.editingLookup[type] || {};
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">${title}</h1><p class="page-sub">Human Resource &rarr; Manage ${title.toLowerCase()} options.</p></div></div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${hr.editingLookup[type] ? "Edit" : "Add"} ${title}</div></div>
          <form class="panel-body" id="hrLkForm" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="field-label">${fieldLabel} *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${hr.editingLookup[type] ? `<button class="btn" type="button" id="hrLkCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">${title} List (${list.length})</div>
            <input class="input" id="hrLkQ" placeholder="Search..." value="${esc(hr.search[type] || "")}" style="width:180px;"/>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th>${fieldLabel}</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody>
              ${list.map((x) => `<tr><td><strong>${esc(x.name)}</strong></td><td style="text-align:right;"><button class="btn btn-sm" data-act="edit" data-id="${x.id}" type="button">&#9998;</button> <button class="btn btn-sm" data-act="del" data-id="${x.id}" style="color:#ef4444;" type="button">&times;</button></td></tr>`).join("")}
            </tbody>
          </table></div>
        </div>
      </div>`;

    if (hr.editingLookup[type]) {
      container.querySelector("#hrLkCancel").onclick = () => { hr.editingLookup[type] = null; renderLookup(container, type, title, fieldLabel); };
    }
    container.querySelector("#hrLkQ").oninput = (e) => { hr.search[type] = e.target.value; renderLookup(container, type, title, fieldLabel); };
    container.querySelector("#hrLkForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      if (hr.editingLookup[type]) {
        const id = hr.editingLookup[type].id;
        const res = await csApi(`/api/hr/lookups/${id}`, { method: "PUT", body: JSON.stringify(payload) });
        hr.lookups[type] = items.map((x) => (x.id === id ? res.item : x));
        hr.editingLookup[type] = null;
        showToast(`${title} updated`);
      } else {
        const res = await csApi(`/api/hr/lookups/${type}`, { method: "POST", body: JSON.stringify(payload) });
        hr.lookups[type].push(res.item);
        showToast(`${title} added`);
      }
      renderLookup(container, type, title, fieldLabel);
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = items.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { hr.editingLookup[type] = item; renderLookup(container, type, title, fieldLabel); }
        if (btn.dataset.act === "del" && confirm(`Delete "${item.name}"?`)) {
          await csApi(`/api/hr/lookups/${id}`, { method: "DELETE" });
          hr.lookups[type] = items.filter((x) => x.id !== id);
          showToast(`${title} deleted`);
          renderLookup(container, type, title, fieldLabel);
        }
      };
    });
  }

  // ==================== ROUTER ====================
  window.renderHrView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "staff-directory") return renderStaffDirectory(container, false);
    if (viewName === "disabled-staff") return renderStaffDirectory(container, true);
    if (viewName === "staff-attendance") {
      if (hr.att.rows === null) await loadStaffAttendance();
      return renderStaffAttendance(container);
    }
    if (viewName === "payroll") {
      if (hr.pay.rows === null) await loadPayroll();
      return renderPayroll(container);
    }
    if (viewName === "approve-leave-request") return renderStaffLeaves(container, true);
    if (viewName === "apply-leave") return renderStaffLeaves(container, false);
    if (viewName === "teachers-rating") return renderTeachersRating(container);
    if (viewName === "department") return renderLookup(container, "department", "Department", "Name");
    if (viewName === "designation") return renderLookup(container, "designation", "Designation", "Designation");
    if (viewName === "leave-type") return renderLookup(container, "leave_type", "Leave Type", "Name");
  };
})();
