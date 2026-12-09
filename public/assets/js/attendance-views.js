// Attendance Module (Student Attendance, Approve Leave, Attendance By Date)
(function () {
  const att = {
    loaded: false,
    loading: null,
    students: [],
    leaves: [],
    classes: [],
    sections: [],
    criteria: { cls: "Class 1", section: "A", date: new Date().toISOString().slice(0, 10) },
    rows: null,
    byDateRows: null,
    leaveFilter: { cls: "", section: "" },
    leaveSearch: "",
    byDateSearch: "",
  };

  const STATUSES = ["Present", "Late", "Absent", "Holiday", "Half Day"];
  const BADGE_STYLE = {
    Present: "background:#16a34a;color:#fff;",
    Late: "background:#d97706;color:#fff;",
    Absent: "background:#dc2626;color:#fff;",
    Holiday: "background:#64748b;color:#fff;",
    "Half Day": "background:#2563eb;color:#fff;",
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const todayIso = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (iso) => {
    if (!iso) return "—";
    const p = String(iso).split("-");
    return p.length === 3 ? `${p[1]}/${p[2]}/${p[0]}` : iso;
  };

  function getClasses() {
    const set = new Set(att.classes.length ? att.classes : ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5"]);
    att.students.forEach((s) => s.class_name && set.add(s.class_name));
    return [...set];
  }

  function getSections() {
    const set = new Set(att.sections.length ? att.sections : ["A", "B", "C"]);
    att.students.forEach((s) => s.section && set.add(s.section));
    return [...set];
  }

  const opts = (list, selected, placeholder = "Select") =>
    `<option value="">${esc(placeholder)}</option>` +
    list.map((v) => `<option value="${esc(v)}" ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded() {
    if (att.loaded) return;
    if (!att.loading) {
      att.loading = csApi("/api/attendance/bootstrap")
        .then((data) => {
          att.students = data.students || [];
          att.leaves = data.leaves || [];
          att.classes = data.classes || [];
          att.sections = data.sections || [];
          att.loaded = true;
        })
        .catch((err) => {
          att.loading = null;
          showToast(err.message || "Failed to load attendance data");
        });
    }
    await att.loading;
  }

  async function fetchRecords(cls, section, date) {
    const q = new URLSearchParams({ cls, section, date }).toString();
    const res = await csApi(`/api/attendance/records?${q}`);
    return res.rows || [];
  }

  function exportCsv(filename, headers, rows) {
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} rows`);
  }

  async function uploadLeaveDoc(file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
    const res = await fetch("/api/attendance/upload", {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "File upload failed");
    return data;
  }

  // ==================== 1. STUDENT ATTENDANCE ====================
  function renderStudentAttendance(container) {
    const classes = getClasses();
    const sections = getSections();
    const rows = att.rows;

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Student Attendance</h1><p class="page-sub">Attendance &rarr; Mark daily student attendance by class and section.</p></div>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:end;">
            <div><label class="field-label">Class *</label><select class="input" id="attCls">${opts(classes, att.criteria.cls)}</select></div>
            <div><label class="field-label">Section *</label><select class="input" id="attSec">${opts(sections, att.criteria.section)}</select></div>
            <div><label class="field-label">Attendance Date *</label><input class="input" type="date" id="attDate" value="${esc(att.criteria.date)}"/></div>
            <div><button class="btn btn-primary" id="attSearchBtn" type="button">Search</button></div>
          </div>
        </div>
      </div>
      ${
        rows === null
          ? ""
          : `<div class="panel">
              <div class="panel-head" style="flex-wrap:wrap;gap:12px;">
                <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                  <span class="panel-title">Student List (${rows.length})</span>
                  <span style="font-size:13px;color:var(--muted);">Set attendance for all students as:</span>
                  ${STATUSES.map((st) => `<label style="font-size:13px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="radio" name="attBulkAll" value="${st}"/> ${st}</label>`).join("")}
                </div>
                <button class="btn btn-primary btn-sm" id="attSaveBtn" type="button" ${rows.length ? "" : "disabled"}>Save Attendance</button>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Admission No</th><th>Roll Number</th><th>Name</th><th>Attendance</th><th>Date</th><th>Source</th><th>Entry Time</th><th>Exit Time</th><th>Note</th></tr></thead>
                  <tbody>
                    ${
                      rows.length
                        ? rows
                            .map(
                              (r, idx) => `<tr data-sid="${r.student_id}">
                                <td class="num">${idx + 1}</td>
                                <td class="num">${esc(r.admission_no)}</td>
                                <td class="num">${esc(r.roll_no || "—")}</td>
                                <td><strong>${esc(r.name)}</strong></td>
                                <td style="white-space:nowrap;">
                                  <div style="display:flex;flex-direction:column;gap:2px;">
                                    ${STATUSES.map((st) => `<label style="font-size:12.5px;display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="radio" name="att_${r.student_id}" value="${st}" ${r.status === st ? "checked" : ""}/> ${st}</label>`).join("")}
                                  </div>
                                </td>
                                <td class="num">${r.saved ? fmtDate(r.date) : "—"}</td>
                                <td>${esc(r.source || "Manual")}</td>
                                <td><input class="input" data-field="entry_time" value="${esc(r.entry_time)}" placeholder="08:30 AM" style="width:105px;"/></td>
                                <td><input class="input" data-field="exit_time" value="${esc(r.exit_time)}" placeholder="02:30 PM" style="width:105px;"/></td>
                                <td><input class="input" data-field="note" value="${esc(r.note)}" placeholder="Note" style="width:130px;"/></td>
                              </tr>`
                            )
                            .join("")
                        : `<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--muted);">No students found in ${esc(att.criteria.cls)} - ${esc(att.criteria.section)}</td></tr>`
                    }
                  </tbody>
                </table>
              </div>
            </div>`
      }`;

    container.querySelector("#attSearchBtn").onclick = async () => {
      const cls = container.querySelector("#attCls").value;
      const section = container.querySelector("#attSec").value;
      const date = container.querySelector("#attDate").value;
      if (!cls || !section || !date) return showToast("Please select Class, Section, and Date");
      att.criteria = { cls, section, date };
      att.rows = await fetchRecords(cls, section, date);
      renderStudentAttendance(container);
    };

    if (rows && rows.length) {
      container.querySelectorAll('input[name="attBulkAll"]').forEach((rad) => {
        rad.onchange = () => {
          att.rows.forEach((r) => (r.status = rad.value));
          container.querySelectorAll("tr[data-sid]").forEach((tr) => {
            const target = tr.querySelector(`input[type="radio"][value="${rad.value}"]`);
            if (target) target.checked = true;
          });
        };
      });

      container.querySelectorAll("tr[data-sid]").forEach((tr) => {
        const sid = Number(tr.dataset.sid);
        const rec = att.rows.find((x) => x.student_id === sid);
        if (!rec) return;
        tr.querySelectorAll(`input[name="att_${sid}"]`).forEach((rad) => {
          rad.onchange = () => (rec.status = rad.value);
        });
        tr.querySelectorAll("input[data-field]").forEach((inp) => {
          inp.oninput = () => (rec[inp.dataset.field] = inp.value);
        });
      });

      container.querySelector("#attSaveBtn").onclick = async () => {
        try {
          await csApi("/api/attendance/records", {
            method: "POST",
            body: JSON.stringify({
              date: att.criteria.date,
              records: att.rows.map((r) => ({
                student_id: r.student_id,
                status: r.status,
                entry_time: r.entry_time,
                exit_time: r.exit_time,
                note: r.note,
              })),
            }),
          });
          att.rows.forEach((r) => {
            r.saved = true;
            r.date = att.criteria.date;
          });
          showToast("Attendance saved successfully");
          renderStudentAttendance(container);
        } catch (err) {
          showToast(err.message);
        }
      };
    }
  }

  // ==================== 2. APPROVE LEAVE ====================
  function renderApproveLeave(container) {
    const classes = getClasses();
    const sections = getSections();
    const f = att.leaveFilter;
    const term = att.leaveSearch.trim().toLowerCase();
    const list = att.leaves.filter((l) => {
      if (f.cls && l.cls !== f.cls) return false;
      if (f.section && l.section !== f.section) return false;
      if (term && !`${l.student_name} ${l.cls} ${l.status} ${l.reason}`.toLowerCase().includes(term)) return false;
      return true;
    });

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Approve Leave</h1><p class="page-sub">Attendance &rarr; Review, approve, or disapprove student leave requests.</p></div>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:end;">
            <div><label class="field-label">Class</label><select class="input" id="lvCls">${opts(classes, f.cls, "All Classes")}</select></div>
            <div><label class="field-label">Section</label><select class="input" id="lvSec">${opts(sections, f.section, "All Sections")}</select></div>
            <div style="display:flex;gap:8px;"><button class="btn btn-primary" id="lvSearchBtn" type="button">Search</button><button class="btn" id="lvResetBtn" type="button">Reset</button></div>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Approve Leave List (${list.length})</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input class="input" id="lvQ" placeholder="Search..." value="${esc(att.leaveSearch)}" style="width:200px;"/>
            <button class="btn btn-sm" id="lvCsv" type="button">CSV</button>
            <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            <button class="btn btn-primary btn-sm" id="lvAddBtn" type="button">+ Add</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Student Name</th><th>Class</th><th>Section</th><th>Apply Date</th><th>From Date</th><th>To Date</th><th>Status</th><th>Approve Disapprove By</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map((l) => {
                        const statusLabel =
                          l.status === "Approve"
                            ? `Approved${l.status_date ? ` (${fmtDate(l.status_date)})` : ""}`
                            : l.status === "Disapprove"
                            ? "Disapproved"
                            : "Pending";
                        const badgeCls = l.status === "Approve" ? "b-paid" : l.status === "Disapprove" ? "b-due" : "";
                        return `<tr>
                          <td><strong>${esc(l.student_name)}</strong>${l.doc_url ? `<div><a href="${esc(l.doc_url)}" target="_blank" rel="noopener" style="font-size:12px;color:var(--brand);">${esc(l.doc_name || "Attachment")}</a></div>` : ""}</td>
                          <td>${esc(l.cls)}</td>
                          <td>${esc(l.section)}</td>
                          <td class="num">${fmtDate(l.apply_date)}</td>
                          <td class="num">${fmtDate(l.from_date)}</td>
                          <td class="num">${fmtDate(l.to_date)}</td>
                          <td><span class="badge ${badgeCls}">${esc(statusLabel)}</span></td>
                          <td>${esc(l.approved_by || "—")}</td>
                          <td style="text-align:right;white-space:nowrap;">
                            <div class="icon-actions">
                              <button class="icon-btn" type="button" data-act="edit" data-id="${l.id}" data-tip="Edit" aria-label="Edit">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                              </button>
                              <button class="icon-btn danger" type="button" data-act="del" data-id="${l.id}" data-tip="Delete" aria-label="Delete">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                              </button>
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--muted);">No leave requests found</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#lvSearchBtn").onclick = () => {
      att.leaveFilter = {
        cls: container.querySelector("#lvCls").value,
        section: container.querySelector("#lvSec").value,
      };
      renderApproveLeave(container);
    };
    container.querySelector("#lvResetBtn").onclick = () => {
      att.leaveFilter = { cls: "", section: "" };
      att.leaveSearch = "";
      renderApproveLeave(container);
    };
    container.querySelector("#lvQ").oninput = (ev) => {
      att.leaveSearch = ev.target.value;
      renderApproveLeave(container);
    };
    container.querySelector("#lvCsv").onclick = () =>
      exportCsv(
        "approve-leave.csv",
        ["Student Name", "Class", "Section", "Apply Date", "From Date", "To Date", "Status", "Approved By"],
        list.map((l) => [l.student_name, l.cls, l.section, l.apply_date, l.from_date, l.to_date, l.status, l.approved_by])
      );
    container.querySelector("#lvAddBtn").onclick = () => openLeaveModal(null, container);

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = att.leaves.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") return openLeaveModal(item, container);
        if (btn.dataset.act === "del" && confirm(`Delete leave request for ${item.student_name}?`)) {
          await csApi(`/api/attendance/leaves/${id}`, { method: "DELETE" });
          att.leaves = att.leaves.filter((x) => x.id !== id);
          showToast("Leave deleted");
          renderApproveLeave(container);
        }
      };
    });
  }

  function openLeaveModal(item, container) {
    const classes = getClasses();
    const sections = getSections();
    const d = item || { cls: classes[0] || "Class 1", section: sections[0] || "A", apply_date: todayIso(), status: "Pending" };

    const studentOpts = (cls, sec, selectedId) => {
      const matches = att.students.filter((s) => (!cls || s.class_name === cls) && (!sec || s.section === sec));
      return (
        `<option value="">Select</option>` +
        matches
          .map((s) => `<option value="${s.id}" ${Number(selectedId) === s.id ? "selected" : ""}>${esc(s.first_name + " " + s.last_name)} (${esc(s.admission_no)})</option>`)
          .join("")
      );
    };

    openModal(`
      <div class="modal-head"><h3>${item ? "Edit" : "Add"} Leave</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="lvForm" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Class *</label><select class="input" name="cls" id="lvMCls" required>${opts(classes, d.cls)}</select></div>
        <div><label class="field-label">Section *</label><select class="input" name="section" id="lvMSec" required>${opts(sections, d.section)}</select></div>
        <div><label class="field-label">Student *</label><select class="input" name="student_id" id="lvMStu" required>${studentOpts(d.cls, d.section, d.student_id)}</select></div>
        <div><label class="field-label">Apply Date *</label><input class="input" type="date" name="apply_date" required value="${esc(d.apply_date)}"/></div>
        <div><label class="field-label">From Date *</label><input class="input" type="date" name="from_date" required value="${esc(d.from_date)}"/></div>
        <div><label class="field-label">To Date *</label><input class="input" type="date" name="to_date" required value="${esc(d.to_date)}"/></div>
        <div style="grid-column:1/-1;"><label class="field-label">Reason</label><textarea class="input" name="reason" rows="2">${esc(d.reason)}</textarea></div>
        <div style="grid-column:1/-1;">
          <label class="field-label">Leave Status *</label>
          <div style="display:flex;gap:18px;margin-top:4px;">
            ${["Pending", "Disapprove", "Approve"].map((st) => `<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="radio" name="status" value="${st}" ${(d.status || "Pending") === st ? "checked" : ""}/> ${st}</label>`).join("")}
          </div>
        </div>
        <div style="grid-column:1/-1;"><label class="field-label">Attach Document ${d.doc_name ? `(${esc(d.doc_name)})` : ""}</label><input class="input" type="file" name="doc_file"/></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    const refreshStudents = () => {
      document.getElementById("lvMStu").innerHTML = studentOpts(
        document.getElementById("lvMCls").value,
        document.getElementById("lvMSec").value,
        null
      );
    };
    document.getElementById("lvMCls").onchange = refreshStudents;
    document.getElementById("lvMSec").onchange = refreshStudents;

    document.getElementById("lvForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("doc_file");
      fd.delete("doc_file");
      const payload = Object.fromEntries(fd.entries());
      payload.student_id = Number(payload.student_id);
      payload.doc_url = d.doc_url || null;
      payload.doc_name = d.doc_name || null;
      try {
        if (file && file.size > 0) {
          const up = await uploadLeaveDoc(file);
          payload.doc_url = up.url;
          payload.doc_name = up.name;
        }
        if (item) {
          const res = await csApi(`/api/attendance/leaves/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
          att.leaves = att.leaves.map((x) => (x.id === item.id ? res.leave : x));
          showToast("Leave updated");
        } else {
          const res = await csApi("/api/attendance/leaves", { method: "POST", body: JSON.stringify(payload) });
          att.leaves.unshift(res.leave);
          showToast("Leave added");
        }
        closeModal();
        renderApproveLeave(container);
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // ==================== 3. ATTENDANCE BY DATE ====================
  function renderAttendanceByDate(container) {
    const classes = getClasses();
    const sections = getSections();
    const term = att.byDateSearch.trim().toLowerCase();
    const rows = (att.byDateRows || []).filter(
      (r) => !term || `${r.name} ${r.admission_no} ${r.roll_no} ${r.status}`.toLowerCase().includes(term)
    );

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Attendance By Date</h1><p class="page-sub">Attendance &rarr; View saved attendance report by class, section, and date.</p></div>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:end;">
            <div><label class="field-label">Class *</label><select class="input" id="abdCls">${opts(classes, att.criteria.cls)}</select></div>
            <div><label class="field-label">Section *</label><select class="input" id="abdSec">${opts(sections, att.criteria.section)}</select></div>
            <div><label class="field-label">Attendance Date *</label><input class="input" type="date" id="abdDate" value="${esc(att.criteria.date)}"/></div>
            <div><button class="btn btn-primary" id="abdSearchBtn" type="button">Search</button></div>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Attendance List (${rows.length})</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input class="input" id="abdQ" placeholder="Search..." value="${esc(att.byDateSearch)}" style="width:200px;"/>
            <button class="btn btn-sm" id="abdCsv" type="button">CSV</button>
            <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Admission No</th><th>Roll Number</th><th>Name</th><th>Attendance</th><th>Note</th></tr></thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map(
                        (r, idx) => `<tr>
                          <td class="num">${idx + 1}</td>
                          <td class="num">${esc(r.admission_no)}</td>
                          <td class="num">${esc(r.roll_no || "—")}</td>
                          <td><strong>${esc(r.name)}</strong></td>
                          <td><span class="badge" style="${BADGE_STYLE[r.status] || ""}">${esc(r.saved ? r.status : "Not Marked")}</span></td>
                          <td>${esc(r.note || "—")}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted);">Click Search to load attendance for the selected date</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#abdSearchBtn").onclick = async () => {
      const cls = container.querySelector("#abdCls").value;
      const section = container.querySelector("#abdSec").value;
      const date = container.querySelector("#abdDate").value;
      if (!cls || !section || !date) return showToast("Please select Class, Section, and Date");
      att.criteria = { cls, section, date };
      att.byDateRows = await fetchRecords(cls, section, date);
      renderAttendanceByDate(container);
    };
    container.querySelector("#abdQ").oninput = (ev) => {
      att.byDateSearch = ev.target.value;
      renderAttendanceByDate(container);
    };
    container.querySelector("#abdCsv").onclick = () =>
      exportCsv(
        `attendance-${att.criteria.date}.csv`,
        ["#", "Admission No", "Roll Number", "Name", "Attendance", "Note"],
        rows.map((r, i) => [i + 1, r.admission_no, r.roll_no, r.name, r.saved ? r.status : "Not Marked", r.note])
      );
  }

  // ==================== ROUTER ====================
  window.renderAttendanceView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "student-attendance") {
      if (att.rows === null) {
        att.rows = await fetchRecords(att.criteria.cls, att.criteria.section, att.criteria.date);
      }
      return renderStudentAttendance(container);
    }
    if (viewName === "approve-leave") return renderApproveLeave(container);
    if (viewName === "attendance-by-date") {
      if (att.byDateRows === null) {
        att.byDateRows = await fetchRecords(att.criteria.cls, att.criteria.section, att.criteria.date);
      }
      return renderAttendanceByDate(container);
    }
  };
})();
