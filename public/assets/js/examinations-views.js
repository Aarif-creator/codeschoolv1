// Examinations Module — All 9 screens wired to /api/examinations/*
(function () {
  const ex = {
    loaded: false,
    loading: null,
    examTypes: [],
    examGroups: [],
    exams: [],
    connections: [],
    classes: [],
    subjects: [],
    students: [],
    grades: [],
    divisions: [],
    admitCards: [],
    marksheets: [],
    activeGroupId: null,
    editingGroup: null,
    editingGrade: null,
    editingDivision: null,
    editingAdmit: null,
    editingMarksheet: null,
    admitFormFiles: {},
    marksheetFormFiles: {},
    scheduleFilter: { groupId: "", examId: "", rows: [] },
    resultFilter: { groupId: "", examId: "", session: "", className: "", section: "", isGpa: false, subjects: [], rows: [], consolidated: null },
    printAdmit: { groupId: "", examId: "", session: "", className: "", section: "", templateId: "", students: [], selectedIds: [] },
    printMarksheet: { groupId: "", examId: "", session: "", className: "", section: "", templateId: "", rows: [], subjects: [], selectedIds: [] },
    search: {},
  };

  const SESSIONS = ["2026-27", "2025-26", "2024-25"];
  const ADMIT_TOGGLES = [
    ["name", "Name"], ["father_name", "Father Name"], ["mother_name", "Mother Name"],
    ["dob", "Date Of Birth"], ["admission_no", "Admission No"], ["roll_no", "Roll Number"],
    ["address", "Address"], ["gender", "Gender"], ["photo", "Photo"],
    ["class", "Class"], ["section", "Section"],
  ];
  const MARKSHEET_TOGGLES = [
    ["name", "Name"], ["father_name", "Father Name"], ["mother_name", "Mother Name"],
    ["exam_session", "Exam Session"], ["admission_no", "Admission No"], ["division", "Division"],
    ["rank", "Rank"], ["roll_no", "Roll Number"], ["photo", "Photo"],
    ["class", "Class"], ["section", "Section"], ["dob", "Date Of Birth"], ["remark", "Remark"],
  ];

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const SVG = {
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    del: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
    view: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  };
  const opts = (list, selected, placeholder = "Select") =>
    `<option value="">${esc(placeholder)}</option>` +
    list.map((v) => `<option value="${esc(v)}" ${String(v) === String(selected) ? "selected" : ""}>${esc(v)}</option>`).join("");
  const objOpts = (list, selected, valKey, labelKey, placeholder = "Select") =>
    `<option value="">${esc(placeholder)}</option>` +
    list.map((v) => `<option value="${esc(v[valKey])}" ${String(v[valKey]) === String(selected) ? "selected" : ""}>${esc(v[labelKey])}</option>`).join("");

  async function ensureLoaded(force = false) {
    if (ex.loaded && !force) return;
    if (!ex.loading || force) {
      ex.loading = csApi("/api/examinations/bootstrap")
        .then((d) => {
          ex.examTypes = d.examTypes || [];
          ex.examGroups = d.examGroups || [];
          ex.exams = d.exams || [];
          ex.connections = d.connections || [];
          ex.classes = d.classes || [];
          ex.subjects = d.subjects || [];
          ex.students = d.students || [];
          ex.grades = d.grades || [];
          ex.divisions = d.divisions || [];
          ex.admitCards = d.admitCards || [];
          ex.marksheets = d.marksheets || [];
          ex.loaded = true;
        })
        .catch((err) => {
          ex.loading = null;
          showToast(err.message || "Failed to load Examinations");
        });
    }
    await ex.loading;
  }

  function sectionsForClass(className) {
    const cls = ex.classes.find((c) => c.name === className);
    return cls && Array.isArray(cls.sections) ? cls.sections : [];
  }

  function examsForGroup(groupId) {
    return ex.exams.filter((e) => String(e.exam_group_id) === String(groupId));
  }

  async function uploadExamImage(file) {
    const fd = new FormData();
    fd.append("file", file);
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
    const res = await fetch("/api/examinations/upload", {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Upload failed");
    return data.url;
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

  function openModal(title, bodyHtml, wide = false) {
    closeModal();
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.id = "examModalBackdrop";
    wrap.innerHTML = `
      <div class="modal-card" style="max-width:${wide ? "920px" : "600px"};width:95vw;max-height:88vh;display:flex;flex-direction:column;">
        <div class="panel-head" style="border-bottom:1px solid var(--border);flex-shrink:0;">
          <div class="panel-title">${esc(title)}</div>
          <button class="btn btn-sm" type="button" id="closeExamModal">Close</button>
        </div>
        <div class="panel-body" style="overflow-y:auto;">${bodyHtml}</div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.querySelector("#closeExamModal").onclick = closeModal;
    wrap.onclick = (e) => { if (e.target === wrap) closeModal(); };
    return wrap;
  }

  function closeModal() {
    document.getElementById("examModalBackdrop")?.remove();
  }

  // ==================== 1. EXAM GROUP & EXAM LIST ====================
  function renderExamGroup(container) {
    if (ex.activeGroupId) {
      return renderExamList(container);
    }
    const ed = ex.editingGroup;
    const kw = (ex.search.groups || "").toLowerCase();
    const rows = ex.examGroups.filter((g) => !kw || `${g.name} ${g.exam_type}`.toLowerCase().includes(kw));

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Exam Group</h1>
          <p class="page-sub">Examinations &rarr; Create exam groups and click + to manage exams inside each group.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Exam Group" : "Add Exam Group"}</div></div>
          <form id="examGroupForm" class="panel-body" style="display:grid;gap:14px;">
            <div>
              <label class="field-label">Name <span style="color:var(--danger)">*</span></label>
              <input class="field-input" name="name" required value="${esc(ed?.name || "")}" placeholder="e.g. Term 1 Examination" />
            </div>
            <div>
              <label class="field-label">Exam Type <span style="color:var(--danger)">*</span></label>
              <select class="select-clean" name="exam_type" required style="width:100%;">${opts(ex.examTypes, ed?.exam_type || "", "Select")}</select>
            </div>
            <div>
              <label class="field-label">Description</label>
              <textarea class="field-input" name="description" rows="3">${esc(ed?.description || "")}</textarea>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              ${ed ? `<button class="btn" type="button" id="cancelEditGroup">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${ed ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Exam Group List</div>
            <input class="field-input" id="searchExamGroups" style="max-width:240px;" placeholder="Search exam groups..." value="${esc(ex.search.groups || "")}" />
          </div>
          <div class="panel-body" style="padding:0;">
            <table class="table">
              <thead><tr><th>Name</th><th>No Of Exams</th><th>Exam Type</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${rows.length ? rows.map((g) => `
                  <tr>
                    <td><strong>${esc(g.name)}</strong></td>
                    <td class="num">${ex.exams.filter((e) => e.exam_group_id === g.id).length}</td>
                    <td>${esc(g.exam_type)}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div class="icon-actions">
                        <button class="icon-btn primary" type="button" data-add-exams="${g.id}" data-tip="Manage Exams">${SVG.plus}</button>
                        <button class="icon-btn" type="button" data-edit-group="${g.id}" data-tip="Edit">${SVG.edit}</button>
                        <button class="icon-btn danger" type="button" data-del-group="${g.id}" data-tip="Delete">${SVG.del}</button>
                      </div>
                    </td>
                  </tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--muted);">No exam groups found.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelector("#searchExamGroups").oninput = (e) => { ex.search.groups = e.target.value; renderExamGroup(container); };
    container.querySelector("#cancelEditGroup")?.addEventListener("click", () => { ex.editingGroup = null; renderExamGroup(container); });

    container.querySelector("#examGroupForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      try {
        if (ed) {
          await csApi(`/api/examinations/groups/${ed.id}`, { method: "PUT", body: payload });
          ex.editingGroup = null;
          showToast("Exam group updated");
        } else {
          await csApi("/api/examinations/groups", { method: "POST", body: payload });
          showToast("Exam group created");
        }
        await ensureLoaded(true);
        renderExamGroup(container);
      } catch (err) {
        showToast(err.message);
      }
    };

    container.querySelectorAll("[data-add-exams]").forEach((b) => {
      b.onclick = () => { ex.activeGroupId = Number(b.dataset.addExams); renderExamGroup(container); };
    });
    container.querySelectorAll("[data-edit-group]").forEach((b) => {
      b.onclick = () => { ex.editingGroup = ex.examGroups.find((g) => g.id === Number(b.dataset.editGroup)); renderExamGroup(container); };
    });
    container.querySelectorAll("[data-del-group]").forEach((b) => {
      b.onclick = async () => {
        if (!confirm("Delete this exam group and all its exams?")) return;
        try {
          await csApi(`/api/examinations/groups/${b.dataset.delGroup}`, { method: "DELETE" });
          await ensureLoaded(true);
          renderExamGroup(container);
          showToast("Exam group deleted");
        } catch (err) { showToast(err.message); }
      };
    });
  }

  function renderExamList(container) {
    const group = ex.examGroups.find((g) => g.id === ex.activeGroupId);
    if (!group) { ex.activeGroupId = null; return renderExamGroup(container); }
    const groupExams = examsForGroup(group.id);

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Exam List</h1>
          <p class="page-sub">Examinations &rarr; ${esc(group.name)} (${esc(group.exam_type)})</p>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn" type="button" id="backToGroups">&larr; Exam Groups</button>
          <button class="btn btn-primary" type="button" id="openNewExamBtn">+ New Exam</button>
          <button class="btn" type="button" id="openLinkExamsBtn">Link Exams</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head" style="display:flex;gap:28px;flex-wrap:wrap;">
          <div><div class="panel-sub">Exam Group</div><strong>${esc(group.name)}</strong></div>
          <div><div class="panel-sub">Exam Type</div><strong>${esc(group.exam_type)}</strong></div>
          <div><div class="panel-sub">Description</div><span>${esc(group.description || "—")}</span></div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th><th>Session</th><th>Subjects</th><th>Publish Exam</th><th>Publish Result</th><th>Description</th><th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${groupExams.length ? groupExams.map((m) => `
                <tr>
                  <td><strong>${esc(m.name)}</strong></td>
                  <td>${esc(m.session)}</td>
                  <td class="num">${m.subjects_count ?? 0}</td>
                  <td><span class="badge ${m.is_publish ? "b-paid" : ""}">${m.is_publish ? "Yes" : "No"}</span></td>
                  <td><span class="badge ${m.is_publish_result ? "b-paid" : ""}">${m.is_publish_result ? "Yes" : "No"}</span></td>
                  <td>${esc(m.description || "—")}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    <button class="btn btn-sm" data-ex-students="${m.id}" title="Assign / View Students">Students (${m.exam_students_count ?? 0})</button>
                    <button class="btn btn-sm" data-ex-subjects="${m.id}" title="Exam Subjects">Subjects</button>
                    <button class="btn btn-sm" data-ex-marks="${m.id}" title="Enter Marks">Marks</button>
                    <button class="btn btn-sm" data-ex-remark="${m.id}" title="Teacher Remark">Remark</button>
                    <button class="btn btn-sm" data-ex-rank="${m.id}" title="Generate Rank">Rank</button>
                    <button class="icon-btn" type="button" data-ex-edit="${m.id}" data-tip="Edit Exam">${SVG.edit}</button>
                    <button class="icon-btn danger" type="button" data-ex-del="${m.id}" data-tip="Delete Exam">${SVG.del}</button>
                  </td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">No exams yet. Click "+ New Exam" to add one.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#backToGroups").onclick = () => { ex.activeGroupId = null; renderExamGroup(container); };
    container.querySelector("#openNewExamBtn").onclick = () => openExamFormModal(group, null, container);
    container.querySelector("#openLinkExamsBtn").onclick = () => openLinkExamsModal(group);

    container.querySelectorAll("[data-ex-edit]").forEach((b) => {
      b.onclick = () => openExamFormModal(group, ex.exams.find((x) => x.id === Number(b.dataset.exEdit)), container);
    });
    container.querySelectorAll("[data-ex-del]").forEach((b) => {
      b.onclick = async () => {
        if (!confirm("Delete this exam?")) return;
        await csApi(`/api/examinations/exams/${b.dataset.exDel}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderExamList(container);
        showToast("Exam deleted");
      };
    });
    container.querySelectorAll("[data-ex-students]").forEach((b) => {
      b.onclick = () => openAssignStudentsModal(ex.exams.find((x) => x.id === Number(b.dataset.exStudents)), container);
    });
    container.querySelectorAll("[data-ex-subjects]").forEach((b) => {
      b.onclick = () => openExamSubjectsModal(ex.exams.find((x) => x.id === Number(b.dataset.exSubjects)), container);
    });
    container.querySelectorAll("[data-ex-marks]").forEach((b) => {
      b.onclick = () => openExamMarksModal(ex.exams.find((x) => x.id === Number(b.dataset.exMarks)));
    });
    container.querySelectorAll("[data-ex-remark]").forEach((b) => {
      b.onclick = () => openTeacherRemarkModal(ex.exams.find((x) => x.id === Number(b.dataset.exRemark)));
    });
    container.querySelectorAll("[data-ex-rank]").forEach((b) => {
      b.onclick = async () => {
        try {
          const res = await csApi(`/api/examinations/exams/${b.dataset.exRank}/rank`, { method: "POST" });
          showToast(`Generated ranks for ${res.ranked} student(s)`);
        } catch (err) { showToast(err.message); }
      };
    });
  }

  function openExamFormModal(group, exam, container) {
    const isAvg = group.exam_type === "Average Passing";
    const modal = openModal(exam ? "Edit Exam" : "Exam", `
      <form id="examModalForm" style="display:grid;gap:14px;">
        <div style="display:grid;grid-template-columns:1fr 180px;gap:12px;">
          <div>
            <label class="field-label">Exam <span style="color:var(--danger)">*</span></label>
            <input class="field-input" name="name" required value="${esc(exam?.name || "")}" />
          </div>
          <div>
            <label class="field-label">Session <span style="color:var(--danger)">*</span></label>
            <select class="select-clean" name="session" required style="width:100%;">${opts(SESSIONS, exam?.session || "2026-27")}</select>
          </div>
        </div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;">
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="is_publish" ${exam?.is_publish ?? true ? "checked" : ""} /> Publish</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="is_publish_result" ${exam?.is_publish_result ? "checked" : ""} /> Publish Result</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="radio" name="roll_mode" value="exam" ${exam?.use_exam_roll_no ?? true ? "checked" : ""} /> Admit Card Roll No.</label>
          <label style="display:flex;align-items:center;gap:6px;"><input type="radio" name="roll_mode" value="profile" ${exam && !exam.use_exam_roll_no ? "checked" : ""} /> Profile Roll No</label>
        </div>
        ${isAvg ? `<div><label class="field-label">Passing Percentage (%)</label><input class="field-input" type="number" step="0.01" name="passing_percentage" value="${esc(exam?.passing_percentage ?? 33)}" /></div>` : ""}
        <div>
          <label class="field-label">Marksheet Template</label>
          <select class="select-clean" name="marksheet_template_id" style="width:100%;">${objOpts(ex.marksheets, exam?.marksheet_template_id || "", "id", "template", "Select")}</select>
        </div>
        <div>
          <label class="field-label">Description</label>
          <textarea class="field-input" name="description" rows="2">${esc(exam?.description || "")}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    modal.querySelector("#examModalForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        exam_group_id: group.id,
        name: fd.get("name"),
        session: fd.get("session"),
        is_publish: fd.get("is_publish") === "on",
        is_publish_result: fd.get("is_publish_result") === "on",
        use_exam_roll_no: fd.get("roll_mode") === "exam",
        marksheet_template_id: fd.get("marksheet_template_id") ? Number(fd.get("marksheet_template_id")) : null,
        passing_percentage: fd.get("passing_percentage") ? Number(fd.get("passing_percentage")) : null,
        description: fd.get("description"),
      };
      try {
        if (exam) {
          await csApi(`/api/examinations/exams/${exam.id}`, { method: "PUT", body: payload });
          showToast("Exam updated");
        } else {
          await csApi("/api/examinations/exams", { method: "POST", body: payload });
          showToast("Exam created");
        }
        closeModal();
        await ensureLoaded(true);
        renderExamList(container);
      } catch (err) { showToast(err.message); }
    };
  }

  function openLinkExamsModal(group) {
    const groupExams = examsForGroup(group.id);
    const connMap = new Map(ex.connections.filter((c) => c.exam_group_id === group.id).map((c) => [c.exam_id, c.weightage]));
    const modal = openModal("Link Exam", `
      <form id="linkExamForm">
        <table class="table">
          <thead><tr><th><input type="checkbox" id="linkSelectAll" /> Exam</th><th>Weightage (%)</th></tr></thead>
          <tbody>
            ${groupExams.map((m) => `
              <tr>
                <td><label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" class="link-chk" data-id="${m.id}" ${connMap.has(m.id) ? "checked" : ""} /> ${esc(m.name)}</label></td>
                <td><input class="input link-wt" data-id="${m.id}" type="number" step="0.01" min="0" max="100" value="${esc(connMap.get(m.id) ?? "0.00")}" style="max-width:140px;" /></td>
              </tr>`).join("")}
          </tbody>
        </table>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button class="btn" type="button" id="resetLinkBtn">Reset Link Exam</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    modal.querySelector("#linkSelectAll").onchange = (e) => {
      modal.querySelectorAll(".link-chk").forEach((c) => { c.checked = e.target.checked; });
    };
    modal.querySelector("#resetLinkBtn").onclick = async () => {
      await csApi(`/api/examinations/groups/${group.id}/connections`, { method: "POST", body: { items: [] } });
      await ensureLoaded(true);
      closeModal();
      showToast("Linked exams reset");
    };
    modal.querySelector("#linkExamForm").onsubmit = async (e) => {
      e.preventDefault();
      const items = [];
      modal.querySelectorAll(".link-chk:checked").forEach((chk) => {
        const id = Number(chk.dataset.id);
        const wt = Number(modal.querySelector(`.link-wt[data-id="${id}"]`).value || 0);
        items.push({ exam_id: id, weightage: wt });
      });
      await csApi(`/api/examinations/groups/${group.id}/connections`, { method: "POST", body: { items } });
      await ensureLoaded(true);
      closeModal();
      showToast("Linked exams saved");
    };
  }

  async function openExamSubjectsModal(exam, container) {
    const group = ex.examGroups.find((g) => String(g.id) === String(exam.exam_group_id));
    const isGpa = group?.exam_type === "GPA Grading System";
    const res = await csApi(`/api/examinations/exams/${exam.id}/subjects`);
    let rows = res.items || [];
    if (!rows.length) {
      rows = [{ subject_name: "", subject_code: "", date_from: "", time_from: "08:00:00", duration: 120, room_no: "100", max_marks: 100, min_marks: 33, credit_hours: isGpa ? 1 : "" }];
    }

    const modal = openModal(`Exam Subjects — ${exam.name}`, `<div id="exSubWrap"></div>`, true);
    const draw = () => {
      modal.querySelector("#exSubWrap").innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button class="btn btn-sm btn-primary" type="button" id="addSubRowBtn">+ Add Subject</button>
        </div>
        <div style="overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Subject</th><th>Code</th><th>Date From</th><th>Start Time</th><th>Duration (min)</th><th>Room</th>${isGpa ? "<th>Credit Hours</th>" : ""}<th>Max Marks</th><th>Min Marks</th><th></th></tr></thead>
            <tbody>
              ${rows.map((r, i) => `
                <tr data-idx="${i}">
                  <td><input class="field-input" list="acSubjectList" data-f="subject_name" value="${esc(r.subject_name || "")}" style="min-width:130px;" /></td>
                  <td><input class="field-input" data-f="subject_code" value="${esc(r.subject_code || "")}" style="width:72px;" /></td>
                  <td><input class="field-input" type="date" data-f="date_from" value="${esc(r.date_from || "")}" /></td>
                  <td><input class="field-input" data-f="time_from" value="${esc(r.time_from || "08:00:00")}" style="width:90px;" /></td>
                  <td><input class="field-input" type="number" data-f="duration" value="${esc(r.duration ?? 120)}" style="width:72px;" /></td>
                  <td><input class="field-input" data-f="room_no" value="${esc(r.room_no || "")}" style="width:72px;" /></td>
                  ${isGpa ? `<td><input class="field-input" type="number" step="0.5" min="0" data-f="credit_hours" value="${esc(r.credit_hours ?? 1)}" style="width:78px;" /></td>` : ""}
                  <td><input class="field-input" type="number" step="0.01" data-f="max_marks" value="${esc(r.max_marks ?? 100)}" style="width:78px;" /></td>
                  <td><input class="field-input" type="number" step="0.01" data-f="min_marks" value="${esc(r.min_marks ?? 33)}" style="width:78px;" /></td>
                  <td><button class="btn btn-sm" type="button" data-del-sub="${i}">&times;</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
          <datalist id="acSubjectList">${ex.subjects.map((s) => `<option value="${esc(s.name)}">`).join("")}</datalist>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button class="btn btn-primary" type="button" id="saveExSubsBtn">Save Subjects</button>
        </div>`;

      modal.querySelectorAll("tbody tr").forEach((tr) => {
        const idx = Number(tr.dataset.idx);
        tr.querySelectorAll("[data-f]").forEach((inp) => {
          inp.oninput = () => { rows[idx][inp.dataset.f] = inp.value; };
        });
        tr.querySelector("[data-del-sub]").onclick = () => { rows.splice(idx, 1); draw(); };
      });
      modal.querySelector("#addSubRowBtn").onclick = () => {
        rows.push({ subject_name: "", subject_code: "", date_from: "", time_from: "08:00:00", duration: 120, room_no: "100", max_marks: 100, min_marks: 33, credit_hours: isGpa ? 1 : "" });
        draw();
      };
      modal.querySelector("#saveExSubsBtn").onclick = async () => {
        const clean = rows.filter((r) => (r.subject_name || "").trim());
        await csApi(`/api/examinations/exams/${exam.id}/subjects`, { method: "POST", body: { subjects: clean } });
        closeModal();
        await ensureLoaded(true);
        renderExamList(container);
        showToast("Exam subjects saved");
      };
    };
    draw();
  }

  async function openAssignStudentsModal(exam, container) {
    let cls = ex.classes[0]?.name || "";
    let sec = sectionsForClass(cls)[0] || "";
    const existing = await csApi(`/api/examinations/exams/${exam.id}/students`);
    const assignedMap = new Map((existing.items || []).map((i) => [i.student_id, i.exam_roll_no || ""]));

    const modal = openModal(`Assign Students — ${exam.name}`, `<div id="exStuWrap"></div>`, true);
    const draw = () => {
      const list = ex.students.filter((s) => (!cls || s.class_name === cls) && (!sec || s.section === sec));
      modal.querySelector("#exStuWrap").innerHTML = `
        <div style="display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
          <select class="select-clean" id="asCls">${objOpts(ex.classes, cls, "name", "name", "All Classes")}</select>
          <select class="select-clean" id="asSec">${opts(sectionsForClass(cls), sec, "All Sections")}</select>
        </div>
        <table class="table">
          <thead><tr><th><input type="checkbox" id="asAllChk" /> All</th><th>Admission No</th><th>Student Name</th><th>Class</th><th>Roll No</th></tr></thead>
          <tbody>
            ${list.length ? list.map((s) => `
              <tr>
                <td><input type="checkbox" class="as-chk" data-id="${s.id}" ${assignedMap.has(s.id) ? "checked" : ""} /></td>
                <td>${esc(s.admission_no)}</td>
                <td>${esc(s.first_name)} ${esc(s.last_name || "")}</td>
                <td>${esc(s.class_name)} (${esc(s.section)})</td>
                <td><input class="input as-roll" data-id="${s.id}" value="${esc(assignedMap.get(s.id) ?? s.roll_no ?? "")}" style="max-width:110px;" /></td>
              </tr>`).join("") : `<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--muted);">No students in this class/section.</td></tr>`}
          </tbody>
        </table>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button class="btn btn-primary" type="button" id="saveAsStuBtn">Save</button>
        </div>`;

      modal.querySelector("#asCls").onchange = (e) => { cls = e.target.value; sec = sectionsForClass(cls)[0] || ""; draw(); };
      modal.querySelector("#asSec").onchange = (e) => { sec = e.target.value; draw(); };
      modal.querySelector("#asAllChk").onchange = (e) => { modal.querySelectorAll(".as-chk").forEach((c) => { c.checked = e.target.checked; }); };
      modal.querySelector("#saveAsStuBtn").onclick = async () => {
        const students = [];
        modal.querySelectorAll(".as-chk:checked").forEach((c) => {
          const sid = Number(c.dataset.id);
          const roll = modal.querySelector(`.as-roll[data-id="${sid}"]`)?.value || "";
          students.push({ student_id: sid, exam_roll_no: roll });
        });
        await csApi(`/api/examinations/exams/${exam.id}/students`, {
          method: "POST",
          body: { class_name: cls || null, section: sec || null, students },
        });
        closeModal();
        await ensureLoaded(true);
        renderExamList(container);
        showToast("Assigned students saved");
      };
    };
    draw();
  }

  async function openExamMarksModal(exam) {
    const subRes = await csApi(`/api/examinations/exams/${exam.id}/subjects`);
    const subs = subRes.items || [];
    if (!subs.length) return showToast("Add Exam Subjects first");

    let subjectId = subs[0].id;
    let cls = "";
    let sec = "";
    let rows = [];

    const modal = openModal(`Exam Marks — ${exam.name}`, `<div id="exMarksWrap"></div>`, true);
    const loadAndDraw = async () => {
      const q = new URLSearchParams({ exam_subject_id: subjectId, class_name: cls, section: sec });
      const res = await csApi(`/api/examinations/exams/${exam.id}/marks?${q}`);
      rows = res.rows || [];
      const curSub = subs.find((s) => s.id === Number(subjectId));
      modal.querySelector("#exMarksWrap").innerHTML = `
        <div style="display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap;align-items:center;">
          <select class="select-clean" id="mkSub">${objOpts(subs, subjectId, "id", "subject_name")}</select>
          <select class="select-clean" id="mkCls">${objOpts(ex.classes, cls, "name", "name", "All Classes")}</select>
          <select class="select-clean" id="mkSec">${opts(sectionsForClass(cls), sec, "All Sections")}</select>
          <span class="badge">Max: ${curSub?.max_marks ?? 100} | Min: ${curSub?.min_marks ?? 33}</span>
        </div>
        <table class="table">
          <thead><tr><th>Admission No</th><th>Roll No</th><th>Student Name</th><th>Absent</th><th>Marks</th><th>Note</th></tr></thead>
          <tbody>
            ${rows.length ? rows.map((r, i) => `
              <tr>
                <td>${esc(r.admission_no)}</td>
                <td>${esc(r.roll_no || "—")}</td>
                <td>${esc(r.student_name)}</td>
                <td><input type="checkbox" class="mk-abs" data-i="${i}" ${r.is_absent ? "checked" : ""} /></td>
                <td><input class="input mk-val" data-i="${i}" type="number" step="0.01" max="${curSub?.max_marks ?? 100}" value="${esc(r.marks ?? "")}" style="width:95px;" ${r.is_absent ? "disabled" : ""} /></td>
                <td><input class="input mk-note" data-i="${i}" value="${esc(r.note || "")}" /></td>
              </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--muted);">No students assigned to this exam yet.</td></tr>`}
          </tbody>
        </table>
        <div style="display:flex;justify-content:flex-end;margin-top:14px;">
          <button class="btn btn-primary" type="button" id="saveMarksBtn">Save Marks</button>
        </div>`;

      modal.querySelector("#mkSub").onchange = (e) => { subjectId = Number(e.target.value); loadAndDraw(); };
      modal.querySelector("#mkCls").onchange = (e) => { cls = e.target.value; sec = ""; loadAndDraw(); };
      modal.querySelector("#mkSec").onchange = (e) => { sec = e.target.value; loadAndDraw(); };
      modal.querySelectorAll(".mk-abs").forEach((chk) => {
        chk.onchange = () => {
          const i = Number(chk.dataset.i);
          rows[i].is_absent = chk.checked;
          const inp = modal.querySelector(`.mk-val[data-i="${i}"]`);
          inp.disabled = chk.checked;
          if (chk.checked) { inp.value = ""; rows[i].marks = 0; }
        };
      });
      modal.querySelectorAll(".mk-val").forEach((inp) => { inp.oninput = () => { rows[Number(inp.dataset.i)].marks = inp.value === "" ? null : Number(inp.value); }; });
      modal.querySelectorAll(".mk-note").forEach((inp) => { inp.oninput = () => { rows[Number(inp.dataset.i)].note = inp.value; }; });
      modal.querySelector("#saveMarksBtn").onclick = async () => {
        await csApi(`/api/examinations/exams/${exam.id}/marks`, {
          method: "POST",
          body: { exam_subject_id: subjectId, rows },
        });
        closeModal();
        showToast("Marks saved");
      };
    };
    loadAndDraw();
  }

  async function openTeacherRemarkModal(exam) {
    const res = await csApi(`/api/examinations/exams/${exam.id}/marks`);
    const rows = res.rows || [];
    const modal = openModal(`Teacher Remark — ${exam.name}`, `
      <table class="table">
        <thead><tr><th>Admission No</th><th>Roll No</th><th>Student Name</th><th>Remark</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map((r, i) => `
            <tr>
              <td>${esc(r.admission_no)}</td>
              <td>${esc(r.roll_no || "—")}</td>
              <td>${esc(r.student_name)}</td>
              <td><input class="input rm-inp" data-i="${i}" value="${esc(r.teacher_remark || "")}" /></td>
            </tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--muted);">No assigned students.</td></tr>`}
        </tbody>
      </table>
      <div style="display:flex;justify-content:flex-end;margin-top:14px;">
        <button class="btn btn-primary" type="button" id="saveRemarksBtn">Save Remarks</button>
      </div>`, true);

    modal.querySelectorAll(".rm-inp").forEach((inp) => { inp.oninput = () => { rows[Number(inp.dataset.i)].teacher_remark = inp.value; }; });
    modal.querySelector("#saveRemarksBtn").onclick = async () => {
      await csApi(`/api/examinations/exams/${exam.id}/remarks`, { method: "POST", body: { rows } });
      closeModal();
      showToast("Teacher remarks saved");
    };
  }

  // ==================== 2. EXAM SCHEDULE ====================
  function renderExamSchedule(container) {
    const f = ex.scheduleFilter;
    const groupExams = f.groupId ? examsForGroup(f.groupId) : [];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Exam Schedule</h1>
          <p class="page-sub">Examinations &rarr; View subject-wise dates, timings, rooms, and marks.</p>
        </div>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end;">
          <div style="flex:1;min-width:220px;">
            <label class="field-label">Exam Group <span style="color:var(--danger)">*</span></label>
            <select class="select-clean" id="schGroup" style="width:100%;">${objOpts(ex.examGroups, f.groupId, "id", "name", "Select")}</select>
          </div>
          <div style="flex:1;min-width:220px;">
            <label class="field-label">Exam <span style="color:var(--danger)">*</span></label>
            <select class="select-clean" id="schExam" style="width:100%;">${objOpts(groupExams, f.examId, "id", "name", "Select")}</select>
          </div>
          <button class="btn btn-primary" type="button" id="schSearchBtn">Search</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Exam Schedule</div>
          <button class="btn btn-sm" type="button" id="schCsvBtn">Export CSV</button>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Subject</th><th>Date From</th><th>Start Time</th><th>Duration</th><th>Room No.</th><th>Marks (Max..)</th><th>Marks (Min..)</th></tr></thead>
            <tbody>
              ${f.rows.length ? f.rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.subject_name)}</strong> ${r.subject_code ? `(${esc(r.subject_code)})` : ""}</td>
                  <td>${esc(r.date_from || "—")}</td>
                  <td>${esc(r.time_from || "—")}</td>
                  <td class="num">${esc(r.duration)}</td>
                  <td>${esc(r.room_no || "—")}</td>
                  <td class="num">${Number(r.max_marks).toFixed(2)}</td>
                  <td class="num">${Number(r.min_marks).toFixed(2)}</td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">Click Search to load exam schedule.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    const loadSchedule = async () => {
      if (!f.groupId || !f.examId) return showToast("Please select Exam Group and Exam");
      const res = await csApi(`/api/examinations/exams/${f.examId}/subjects`);
      f.rows = res.items || [];
      renderExamSchedule(container);
    };

    container.querySelector("#schGroup").onchange = (e) => {
      f.groupId = e.target.value;
      f.examId = "";
      f.rows = [];
      renderExamSchedule(container);
    };
    container.querySelector("#schExam").onchange = (e) => { f.examId = e.target.value; };
    container.querySelector("#schSearchBtn").onclick = loadSchedule;
    container.querySelector("#schCsvBtn").onclick = () => {
      exportCsv("exam-schedule.csv", ["Subject", "Date", "Time", "Duration", "Room", "Max", "Min"],
        f.rows.map((r) => [r.subject_name, r.date_from, r.time_from, r.duration, r.room_no, r.max_marks, r.min_marks]));
    };
  }

  // ==================== 3. EXAM RESULT ====================
  function renderExamResult(container) {
    const f = ex.resultFilter;
    const groupExams = f.groupId ? examsForGroup(f.groupId) : [];
    const secs = f.className ? sectionsForClass(f.className) : [];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Exam Result</h1>
          <p class="page-sub">Examinations &rarr; View computed student marks, percentages, ranks, and pass/fail status.</p>
        </div>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Exam Group *</label><select class="select-clean" id="resGrp" style="width:100%;">${objOpts(ex.examGroups, f.groupId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Exam *</label><select class="select-clean" id="resEx" style="width:100%;">${objOpts(groupExams, f.examId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Session *</label><select class="select-clean" id="resSes" style="width:100%;">${opts(SESSIONS, f.session, "Select")}</select></div>
          <div><label class="field-label">Class *</label><select class="select-clean" id="resCls" style="width:100%;">${objOpts(ex.classes, f.className, "name", "name", "Select")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="resSec" style="width:100%;">${opts(secs, f.section, "All Sections")}</select></div>
          <div><button class="btn btn-primary" type="button" id="resSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Exam Result</div>
          <button class="btn btn-sm" type="button" id="resCsvBtn">Export CSV</button>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead>
              <tr>
                <th>Admission No</th><th>Roll Number</th><th>Student Name</th><th>Class</th>
                ${f.subjects.map((s) => `<th>${esc(s.subject_name)} (${Number(s.min_marks)}/${Number(s.max_marks)})${f.isGpa ? `<div style="font-size:11px;font-weight:500;color:var(--muted);">GP × CH (${Number(s.credit_hours || 0)})</div>` : ""}</th>`).join("")}
                ${f.isGpa ? `<th>Rank</th><th>GPA / Grade</th>` : `<th>Grand Total</th><th>Percent (%)</th><th>Rank</th><th>Result</th>`}
              </tr>
            </thead>
            <tbody>
              ${f.rows.length ? f.rows.map((r) => `
                <tr>
                  <td>${esc(r.admission_no)}</td>
                  <td>${esc(r.roll_no || "—")}</td>
                  <td><strong>${esc(r.student_name)}</strong></td>
                  <td>${esc(r.class_name || "")} (${esc(r.section || "")})</td>
                  ${f.subjects.map((s) => {
                    const sm = r.subject_marks?.[s.id];
                    if (!sm) return `<td>—</td>`;
                    if (f.isGpa) {
                      return `<td>${sm.is_absent ? `<span class="badge">ABS</span>` : `${sm.grade_point} × ${sm.credit_hours} = <strong>${sm.quality_point}</strong>`}</td>`;
                    }
                    return `<td>${sm.is_absent ? `<span class="badge">ABS</span>` : esc(sm.marks ?? "—")}</td>`;
                  }).join("")}
                  ${f.isGpa
                    ? `<td class="num">${r.rank ?? "—"}</td><td class="num"><strong>${r.gpa}</strong> [${esc(r.grade)}]</td>`
                    : `<td class="num">${r.total_obtained} / ${r.total_max}</td>
                       <td class="num">${r.percent}% (${esc(r.grade)})</td>
                       <td class="num">${r.rank ?? "—"}</td>
                       <td><span class="badge ${r.result === "Pass" ? "b-paid" : "b-due"}">${esc(r.result)}</span></td>`}
                </tr>`).join("") : `<tr><td colspan="${(f.isGpa ? 6 : 8) + f.subjects.length}" style="text-align:center;padding:24px;color:var(--muted);">Select criteria and click Search to load results.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
      ${f.consolidated?.rows?.length ? `
      <div class="panel" style="margin-top:20px;">
        <div class="panel-head">
          <div class="panel-title">Consolidated Linked-Exam Result</div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead>
              <tr>
                <th>Admission No</th><th>Student Name</th>
                ${f.consolidated.exams.map((ce) => `<th>${esc(ce.name)} (${ce.weightage}%)</th>`).join("")}
                <th>${f.isGpa ? "CGPA" : "Combined (%)"}</th><th>Result</th>
              </tr>
            </thead>
            <tbody>
              ${f.consolidated.rows.map((cr) => `
                <tr>
                  <td>${esc(cr.admission_no)}</td>
                  <td><strong>${esc(cr.student_name)}</strong></td>
                  ${f.consolidated.exams.map((ce) => {
                    const pe = cr.per_exam?.[ce.exam_id];
                    if (!pe) return `<td>N/A</td>`;
                    return f.isGpa
                      ? `<td class="num">${pe.gpa}</td>`
                      : `<td class="num">${pe.total_obtained}/${pe.total_max} (${pe.percent}%)</td>`;
                  }).join("")}
                  <td class="num"><strong>${f.isGpa ? cr.cgpa : `${cr.combined_percent}%`}</strong> (${esc(cr.grade)})</td>
                  <td><span class="badge ${cr.result === "Pass" ? "b-paid" : "b-due"}">${esc(cr.result)}</span></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>` : ""}`;

    container.querySelector("#resGrp").onchange = (e) => {
      f.groupId = e.target.value;
      f.examId = "";
      f.rows = [];
      f.consolidated = null;
      renderExamResult(container);
    };
    container.querySelector("#resEx").onchange = (e) => { f.examId = e.target.value; };
    container.querySelector("#resSes").onchange = (e) => { f.session = e.target.value; };
    container.querySelector("#resCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderExamResult(container); };
    container.querySelector("#resSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#resSearchBtn").onclick = async () => {
      if (!f.groupId || !f.examId || !f.className) return showToast("Please select Exam Group, Exam, and Class");
      const q = new URLSearchParams({ exam_id: f.examId, class_name: f.className, section: f.section });
      const res = await csApi(`/api/examinations/results?${q}`);
      f.isGpa = Boolean(res.is_gpa);
      f.subjects = res.subjects || [];
      f.rows = res.rows || [];
      f.consolidated = res.consolidated || null;
      renderExamResult(container);
    };
    container.querySelector("#resCsvBtn").onclick = () => {
      const hdr = ["Admission No", "Roll No", "Student", ...f.subjects.map((s) => s.subject_name), "Total", "Percent", "Rank", "Result"];
      const body = f.rows.map((r) => [
        r.admission_no, r.roll_no, r.student_name,
        ...f.subjects.map((s) => r.subject_marks?.[s.id]?.is_absent ? "ABS" : (r.subject_marks?.[s.id]?.marks ?? "")),
        `${r.total_obtained}/${r.total_max}`, `${r.percent}%`, r.rank ?? "", r.result,
      ]);
      exportCsv("exam-result.csv", hdr, body);
    };
  }

  // ==================== 4. DESIGN ADMIT CARD ====================
  function renderDesignAdmitCard(container) {
    const ed = ex.editingAdmit;
    const fields = ed?.fields || {};
    const imgFields = [
      ["left_logo", "Left Logo"], ["right_logo", "Right Logo"],
      ["sign", "Sign"], ["background_img", "Background Image"],
    ];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Design Admit Card</h1>
          <p class="page-sub">Examinations &rarr; Configure printable admit card templates and visible student fields.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Admit Card" : "Add Admit Card"}</div></div>
          <form id="admitCardForm" class="panel-body" style="display:grid;gap:12px;">
            ${[
              ["template", "Template *", true], ["heading", "Heading", false], ["title", "Title", false],
              ["exam_name", "Exam Name", false], ["school_name", "School Name", false],
              ["exam_center", "Exam Center", false], ["footer_text", "Footer Text", false],
            ].map(([k, lbl, req]) => `
              <div>
                <label class="field-label">${lbl}</label>
                <input class="field-input" name="${k}" ${req ? "required" : ""} value="${esc(ed?.[k] || "")}" />
              </div>`).join("")}
            ${imgFields.map(([k, lbl]) => `
              <div>
                <label class="field-label">${lbl}</label>
                <input class="field-input" type="file" accept="image/*" data-admit-upload="${k}" />
                ${(ex.admitFormFiles[k] || ed?.[k]) ? `<div class="panel-sub" style="margin-top:4px;">Uploaded: ${esc(ex.admitFormFiles[k] || ed?.[k])}</div>` : ""}
              </div>`).join("")}
            <div style="display:grid;gap:8px;padding-top:6px;">
              ${ADMIT_TOGGLES.map(([k, lbl]) => `
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span>${lbl}</span>
                  <label class="switch"><input type="checkbox" name="f_${k}" ${fields[k] ? "checked" : ""} /><span class="switch-slider"></span></label>
                </div>`).join("")}
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
              ${ed ? `<button class="btn" type="button" id="cancelAdmitEdit">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${ed ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Admit Card List</div></div>
          <div class="panel-body" style="padding:0;">
            <table class="table">
              <thead><tr><th>Certificate Name</th><th>Background Image</th><th>Active</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${ex.admitCards.map((c) => `
                  <tr>
                    <td><strong>${esc(c.template)}</strong></td>
                    <td>${c.background_img ? `<img src="${esc(c.background_img)}" alt="" style="height:28px;border-radius:4px;" />` : "—"}</td>
                    <td><input type="radio" name="activeAdmit" data-act-admit="${c.id}" ${c.is_active ? "checked" : ""} /></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div class="icon-actions">
                        <button class="icon-btn primary" type="button" data-prev-admit="${c.id}" data-tip="Preview">${SVG.view}</button>
                        <button class="icon-btn" type="button" data-edit-admit="${c.id}" data-tip="Edit">${SVG.edit}</button>
                        <button class="icon-btn danger" type="button" data-del-admit="${c.id}" data-tip="Delete">${SVG.del}</button>
                      </div>
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelectorAll("[data-admit-upload]").forEach((inp) => {
      inp.onchange = async () => {
        if (!inp.files?.[0]) return;
        try {
          ex.admitFormFiles[inp.dataset.admitUpload] = await uploadExamImage(inp.files[0]);
          showToast("Image uploaded");
        } catch (err) { showToast(err.message); }
      };
    });
    container.querySelector("#cancelAdmitEdit")?.addEventListener("click", () => { ex.editingAdmit = null; ex.admitFormFiles = {}; renderDesignAdmitCard(container); });

    container.querySelector("#admitCardForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const toggleMap = {};
      ADMIT_TOGGLES.forEach(([k]) => { toggleMap[k] = fd.get(`f_${k}`) === "on"; });
      const payload = {
        template: fd.get("template"),
        heading: fd.get("heading"),
        title: fd.get("title"),
        exam_name: fd.get("exam_name"),
        school_name: fd.get("school_name"),
        exam_center: fd.get("exam_center"),
        footer_text: fd.get("footer_text"),
        left_logo: ex.admitFormFiles.left_logo ?? ed?.left_logo ?? null,
        right_logo: ex.admitFormFiles.right_logo ?? ed?.right_logo ?? null,
        sign: ex.admitFormFiles.sign ?? ed?.sign ?? null,
        background_img: ex.admitFormFiles.background_img ?? ed?.background_img ?? null,
        fields: toggleMap,
      };
      if (ed) {
        await csApi(`/api/examinations/admit-cards/${ed.id}`, { method: "PUT", body: payload });
        ex.editingAdmit = null;
      } else {
        await csApi("/api/examinations/admit-cards", { method: "POST", body: payload });
      }
      ex.admitFormFiles = {};
      await ensureLoaded(true);
      renderDesignAdmitCard(container);
      showToast("Admit card template saved");
    };

    container.querySelectorAll("[data-act-admit]").forEach((r) => {
      r.onchange = async () => {
        await csApi(`/api/examinations/admit-cards/${r.dataset.actAdmit}/activate`, { method: "POST" });
        await ensureLoaded(true);
        showToast("Active admit card updated");
      };
    });
    container.querySelectorAll("[data-edit-admit]").forEach((b) => {
      b.onclick = () => { ex.editingAdmit = ex.admitCards.find((c) => c.id === Number(b.dataset.editAdmit)); ex.admitFormFiles = {}; renderDesignAdmitCard(container); };
    });
    container.querySelectorAll("[data-del-admit]").forEach((b) => {
      b.onclick = async () => {
        if (!confirm("Delete this admit card template?")) return;
        await csApi(`/api/examinations/admit-cards/${b.dataset.delAdmit}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderDesignAdmitCard(container);
        showToast("Deleted");
      };
    });
    container.querySelectorAll("[data-prev-admit]").forEach((b) => {
      b.onclick = () => {
        const tpl = ex.admitCards.find((c) => c.id === Number(b.dataset.prevAdmit));
        openAdmitPreviewModal(tpl, [{ student_name: "Sample Student", admission_no: "CS-1001", roll_no: "101", father_name: "Parent Name", mother_name: "Mother Name", dob: "2014-05-12", gender: "Male", class_name: "Class 1", section: "A" }], []);
      };
    });
  }

  // ==================== 5. PRINT ADMIT CARD ====================
  function renderPrintAdmitCard(container) {
    const f = ex.printAdmit;
    const groupExams = f.groupId ? examsForGroup(f.groupId) : [];
    const secs = f.className ? sectionsForClass(f.className) : [];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Print Admit Card</h1>
          <p class="page-sub">Examinations &rarr; Filter students and generate printable admit cards.</p>
        </div>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Exam Group *</label><select class="select-clean" id="paGrp" style="width:100%;">${objOpts(ex.examGroups, f.groupId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Exam *</label><select class="select-clean" id="paEx" style="width:100%;">${objOpts(groupExams, f.examId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Session *</label><select class="select-clean" id="paSes" style="width:100%;">${opts(SESSIONS, f.session, "Select")}</select></div>
          <div><label class="field-label">Class *</label><select class="select-clean" id="paCls" style="width:100%;">${objOpts(ex.classes, f.className, "name", "name", "Select")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="paSec" style="width:100%;">${opts(secs, f.section, "All Sections")}</select></div>
          <div><label class="field-label">Template *</label><select class="select-clean" id="paTpl" style="width:100%;">${objOpts(ex.admitCards, f.templateId, "id", "template", "Select")}</select></div>
          <div><button class="btn btn-primary" type="button" id="paSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Student List</div>
          <button class="btn btn-primary btn-sm" type="button" id="paGenerateBtn">Generate</button>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th><input type="checkbox" id="paAllChk" /></th><th>Admission No</th><th>Student Name</th><th>Father Name</th><th>Date Of Birth</th><th>Gender</th><th>Mobile Number</th></tr></thead>
            <tbody>
              ${f.students.length ? f.students.map((s) => `
                <tr>
                  <td><input type="checkbox" class="pa-chk" data-id="${s.student_id}" checked /></td>
                  <td>${esc(s.admission_no)}</td>
                  <td><strong>${esc(s.student_name)}</strong></td>
                  <td>${esc(s.father_name || "—")}</td>
                  <td>${esc(s.dob || "—")}</td>
                  <td>${esc(s.gender || "—")}</td>
                  <td>${esc(s.mobile_no || "—")}</td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">Click Search to load students.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#paGrp").onchange = (e) => { f.groupId = e.target.value; f.examId = ""; f.students = []; renderPrintAdmitCard(container); };
    container.querySelector("#paEx").onchange = (e) => { f.examId = e.target.value; };
    container.querySelector("#paSes").onchange = (e) => { f.session = e.target.value; };
    container.querySelector("#paCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderPrintAdmitCard(container); };
    container.querySelector("#paSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#paTpl").onchange = (e) => { f.templateId = e.target.value; };
    container.querySelector("#paAllChk").onchange = (e) => { container.querySelectorAll(".pa-chk").forEach((c) => { c.checked = e.target.checked; }); };
    container.querySelector("#paSearchBtn").onclick = async () => {
      if (!f.groupId || !f.examId || !f.className) return showToast("Please select Exam Group, Exam, and Class");
      const q = new URLSearchParams({ exam_id: f.examId, class_name: f.className, section: f.section });
      const res = await csApi(`/api/examinations/results?${q}`);
      f.students = res.rows || [];
      f.subjects = res.subjects || [];
      renderPrintAdmitCard(container);
    };
    container.querySelector("#paGenerateBtn").onclick = () => {
      const ids = Array.from(container.querySelectorAll(".pa-chk:checked")).map((c) => Number(c.dataset.id));
      const picked = f.students.filter((s) => ids.includes(s.student_id));
      if (!picked.length) return showToast("Select at least one student");
      const tpl = ex.admitCards.find((c) => String(c.id) === String(f.templateId)) || ex.admitCards[0];
      openAdmitPreviewModal(tpl, picked, f.subjects || []);
    };
  }

  function openAdmitPreviewModal(tpl, students, subjects) {
    const f = tpl?.fields || {};
    openModal(`Admit Card Preview (${students.length})`, `
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
        <button class="btn btn-primary btn-sm" type="button" onclick="window.print()">Print</button>
      </div>
      <div style="display:grid;gap:18px;">
        ${students.map((s) => `
          <div style="border:2px solid var(--border);border-radius:10px;padding:18px;background:var(--card);">
            <div style="text-align:center;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:12px;">
              <div style="font-size:18px;font-weight:800;">${esc(tpl?.school_name || "CodeSchool")}</div>
              <div style="font-weight:700;color:var(--brand);">${esc(tpl?.heading || "Admit Card")}</div>
              <div class="panel-sub">${esc(tpl?.title || "")} &bull; ${esc(tpl?.exam_name || "")} &bull; Center: ${esc(tpl?.exam_center || "Main Campus")}</div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;margin-bottom:12px;">
              ${f.name !== false ? `<div><strong>Name:</strong> ${esc(s.student_name)}</div>` : ""}
              ${f.admission_no !== false ? `<div><strong>Admission No:</strong> ${esc(s.admission_no)}</div>` : ""}
              ${f.roll_no !== false ? `<div><strong>Roll No:</strong> ${esc(s.roll_no || "—")}</div>` : ""}
              ${f.class !== false ? `<div><strong>Class:</strong> ${esc(s.class_name || "")} (${esc(s.section || "")})</div>` : ""}
              ${f.father_name ? `<div><strong>Father Name:</strong> ${esc(s.father_name || "—")}</div>` : ""}
              ${f.dob ? `<div><strong>DOB:</strong> ${esc(s.dob || "—")}</div>` : ""}
            </div>
            ${subjects.length ? `
              <table class="table" style="font-size:12px;">
                <thead><tr><th>Subject</th><th>Date</th><th>Time</th><th>Room</th></tr></thead>
                <tbody>${subjects.map((sub) => `<tr><td>${esc(sub.subject_name)}</td><td>${esc(sub.date_from || "—")}</td><td>${esc(sub.time_from || "—")}</td><td>${esc(sub.room_no || "—")}</td></tr>`).join("")}</tbody>
              </table>` : ""}
            <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:16px;font-size:12px;color:var(--muted);">
              <span>${esc(tpl?.footer_text || "")}</span>
              <span>Controller Signature</span>
            </div>
          </div>`).join("")}
      </div>`, true);
  }

  // ==================== 6. DESIGN MARKSHEET ====================
  function renderDesignMarksheet(container) {
    const ed = ex.editingMarksheet;
    const fields = ed?.fields || {};
    const imgFields = [
      ["header_img", "Header Image"], ["left_logo", "Left Logo"], ["right_logo", "Right Logo"],
      ["left_sign", "Left Sign"], ["middle_sign", "Middle Sign"], ["right_sign", "Right Sign"],
      ["background_img", "Background Image"],
    ];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Design Marksheet</h1>
          <p class="page-sub">Examinations &rarr; Design printable marksheet templates and toggle visible fields.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Marksheet" : "Add Marksheet"}</div></div>
          <form id="marksheetForm" class="panel-body" style="display:grid;gap:12px;">
            ${[
              ["template", "Template *", true], ["heading", "Heading", false], ["title", "Title", false],
              ["exam_name", "Exam Name", false], ["school_name", "School Name", false],
              ["exam_center", "Exam Center", false], ["body_text", "Body Text", false],
              ["footer_text", "Footer Text", false], ["printing_date", "Printing Date", false],
            ].map(([k, lbl, req]) => `
              <div>
                <label class="field-label">${lbl}</label>
                <input class="field-input" name="${k}" ${req ? "required" : ""} value="${esc(ed?.[k] || "")}" />
              </div>`).join("")}
            ${imgFields.map(([k, lbl]) => `
              <div>
                <label class="field-label">${lbl}</label>
                <input class="field-input" type="file" accept="image/*" data-ms-upload="${k}" />
              </div>`).join("")}
            <div style="display:grid;gap:8px;padding-top:6px;">
              ${MARKSHEET_TOGGLES.map(([k, lbl]) => `
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span>${lbl}</span>
                  <label class="switch"><input type="checkbox" name="f_${k}" ${fields[k] ? "checked" : ""} /><span class="switch-slider"></span></label>
                </div>`).join("")}
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
              ${ed ? `<button class="btn" type="button" id="cancelMsEdit">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${ed ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Marksheet List</div></div>
          <div class="panel-body" style="padding:0;">
            <table class="table">
              <thead><tr><th>Certificate Name</th><th>Background Image</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${ex.marksheets.map((m) => `
                  <tr>
                    <td><strong>${esc(m.template)}</strong></td>
                    <td>${m.background_img ? `<img src="${esc(m.background_img)}" alt="" style="height:28px;border-radius:4px;" />` : "—"}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div class="icon-actions">
                        <button class="icon-btn" type="button" data-edit-ms="${m.id}" data-tip="Edit">${SVG.edit}</button>
                        <button class="icon-btn danger" type="button" data-del-ms="${m.id}" data-tip="Delete">${SVG.del}</button>
                      </div>
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelectorAll("[data-ms-upload]").forEach((inp) => {
      inp.onchange = async () => {
        if (!inp.files?.[0]) return;
        try { ex.marksheetFormFiles[inp.dataset.msUpload] = await uploadExamImage(inp.files[0]); showToast("Uploaded"); }
        catch (err) { showToast(err.message); }
      };
    });
    container.querySelector("#cancelMsEdit")?.addEventListener("click", () => { ex.editingMarksheet = null; ex.marksheetFormFiles = {}; renderDesignMarksheet(container); });

    container.querySelector("#marksheetForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const toggleMap = {};
      MARKSHEET_TOGGLES.forEach(([k]) => { toggleMap[k] = fd.get(`f_${k}`) === "on"; });
      const payload = {
        template: fd.get("template"),
        heading: fd.get("heading"),
        title: fd.get("title"),
        exam_name: fd.get("exam_name"),
        school_name: fd.get("school_name"),
        exam_center: fd.get("exam_center"),
        body_text: fd.get("body_text"),
        footer_text: fd.get("footer_text"),
        printing_date: fd.get("printing_date"),
        fields: toggleMap,
      };
      imgFields.forEach(([k]) => { payload[k] = ex.marksheetFormFiles[k] ?? ed?.[k] ?? null; });

      if (ed) {
        await csApi(`/api/examinations/marksheets/${ed.id}`, { method: "PUT", body: payload });
        ex.editingMarksheet = null;
      } else {
        await csApi("/api/examinations/marksheets", { method: "POST", body: payload });
      }
      ex.marksheetFormFiles = {};
      await ensureLoaded(true);
      renderDesignMarksheet(container);
      showToast("Marksheet template saved");
    };

    container.querySelectorAll("[data-edit-ms]").forEach((b) => {
      b.onclick = () => { ex.editingMarksheet = ex.marksheets.find((m) => m.id === Number(b.dataset.editMs)); ex.marksheetFormFiles = {}; renderDesignMarksheet(container); };
    });
    container.querySelectorAll("[data-del-ms]").forEach((b) => {
      b.onclick = async () => {
        if (!confirm("Delete this marksheet template?")) return;
        await csApi(`/api/examinations/marksheets/${b.dataset.delMs}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderDesignMarksheet(container);
        showToast("Deleted");
      };
    });
  }

  // ==================== 7. PRINT MARKSHEET ====================
  function renderPrintMarksheet(container) {
    const f = ex.printMarksheet;
    const groupExams = f.groupId ? examsForGroup(f.groupId) : [];
    const secs = f.className ? sectionsForClass(f.className) : [];

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Print Marksheet</h1>
          <p class="page-sub">Examinations &rarr; Select exam, class, and marksheet template to print student report cards.</p>
        </div>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Exam Group *</label><select class="select-clean" id="pmGrp" style="width:100%;">${objOpts(ex.examGroups, f.groupId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Exam *</label><select class="select-clean" id="pmEx" style="width:100%;">${objOpts(groupExams, f.examId, "id", "name", "Select")}</select></div>
          <div><label class="field-label">Session *</label><select class="select-clean" id="pmSes" style="width:100%;">${opts(SESSIONS, f.session, "Select")}</select></div>
          <div><label class="field-label">Class *</label><select class="select-clean" id="pmCls" style="width:100%;">${objOpts(ex.classes, f.className, "name", "name", "Select")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="pmSec" style="width:100%;">${opts(secs, f.section, "All Sections")}</select></div>
          <div><label class="field-label">Marksheet Template *</label><select class="select-clean" id="pmTpl" style="width:100%;">${objOpts(ex.marksheets, f.templateId, "id", "template", "Select")}</select></div>
          <div><button class="btn btn-primary" type="button" id="pmSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Student List</div>
          <button class="btn btn-primary btn-sm" type="button" id="pmGenerateBtn">Generate</button>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th><input type="checkbox" id="pmAllChk" /></th><th>Admission No</th><th>Roll No</th><th>Student Name</th><th>Grand Total</th><th>Percent</th><th>Result</th></tr></thead>
            <tbody>
              ${f.rows.length ? f.rows.map((r) => `
                <tr>
                  <td><input type="checkbox" class="pm-chk" data-id="${r.student_id}" checked /></td>
                  <td>${esc(r.admission_no)}</td>
                  <td>${esc(r.roll_no || "—")}</td>
                  <td><strong>${esc(r.student_name)}</strong></td>
                  <td class="num">${r.total_obtained} / ${r.total_max}</td>
                  <td class="num">${r.percent}%</td>
                  <td><span class="badge ${r.result === "Pass" ? "b-paid" : "b-due"}">${esc(r.result)}</span></td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">Click Search to load students.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#pmGrp").onchange = (e) => { f.groupId = e.target.value; f.examId = ""; f.rows = []; renderPrintMarksheet(container); };
    container.querySelector("#pmEx").onchange = (e) => { f.examId = e.target.value; };
    container.querySelector("#pmSes").onchange = (e) => { f.session = e.target.value; };
    container.querySelector("#pmCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderPrintMarksheet(container); };
    container.querySelector("#pmSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#pmTpl").onchange = (e) => { f.templateId = e.target.value; };
    container.querySelector("#pmAllChk").onchange = (e) => { container.querySelectorAll(".pm-chk").forEach((c) => { c.checked = e.target.checked; }); };
    container.querySelector("#pmSearchBtn").onclick = async () => {
      if (!f.groupId || !f.examId || !f.className) return showToast("Please select Exam Group, Exam, and Class");
      const q = new URLSearchParams({ exam_id: f.examId, class_name: f.className, section: f.section });
      const res = await csApi(`/api/examinations/results?${q}`);
      f.rows = res.rows || [];
      f.subjects = res.subjects || [];
      renderPrintMarksheet(container);
    };
    container.querySelector("#pmGenerateBtn").onclick = () => {
      const ids = Array.from(container.querySelectorAll(".pm-chk:checked")).map((c) => Number(c.dataset.id));
      const picked = f.rows.filter((r) => ids.includes(r.student_id));
      if (!picked.length) return showToast("Select at least one student");
      const tpl = ex.marksheets.find((m) => String(m.id) === String(f.templateId)) || ex.marksheets[0];
      openModal(`Marksheet Preview (${picked.length})`, `
        <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
          <button class="btn btn-primary btn-sm" type="button" onclick="window.print()">Print</button>
        </div>
        <div style="display:grid;gap:20px;">
          ${picked.map((r) => `
            <div style="border:2px solid var(--border);border-radius:10px;padding:20px;background:var(--card);">
              <div style="text-align:center;border-bottom:1px solid var(--border);padding-bottom:10px;margin-bottom:12px;">
                <div style="font-size:18px;font-weight:800;">${esc(tpl?.school_name || "CodeSchool")}</div>
                <div style="font-weight:700;color:var(--brand);">${esc(tpl?.heading || "Marksheet")}</div>
                <div class="panel-sub">${esc(tpl?.title || "")} &bull; ${esc(tpl?.exam_name || "")} (${esc(f.session)})</div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:13px;margin-bottom:12px;">
                <div><strong>Name:</strong> ${esc(r.student_name)}</div>
                <div><strong>Admission No:</strong> ${esc(r.admission_no)}</div>
                <div><strong>Roll No:</strong> ${esc(r.roll_no || "—")}</div>
                <div><strong>Class:</strong> ${esc(r.class_name)} (${esc(r.section)})</div>
                <div><strong>Division:</strong> ${esc(r.division)}</div>
                <div><strong>Rank:</strong> ${esc(r.rank ?? "—")}</div>
              </div>
              <table class="table" style="font-size:12.5px;">
                <thead><tr><th>Subject</th><th>Max Marks</th><th>Min Marks</th><th>Obtained</th><th>Status</th></tr></thead>
                <tbody>
                  ${f.subjects.map((s) => {
                    const sm = r.subject_marks?.[s.id];
                    return `<tr><td>${esc(s.subject_name)}</td><td>${s.max_marks}</td><td>${s.min_marks}</td><td>${sm?.is_absent ? "ABS" : (sm?.marks ?? "—")}</td><td>${sm?.passed ? "Pass" : "Fail"}</td></tr>`;
                  }).join("")}
                </tbody>
              </table>
              <div style="display:flex;justify-content:space-between;margin-top:12px;font-weight:700;">
                <span>Total: ${r.total_obtained} / ${r.total_max}</span>
                <span>Percentage: ${r.percent}% (${esc(r.grade)})</span>
                <span>Result: ${esc(r.result)}</span>
              </div>
              ${r.teacher_remark ? `<div class="panel-sub" style="margin-top:8px;"><strong>Remark:</strong> ${esc(r.teacher_remark)}</div>` : ""}
            </div>`).join("")}
        </div>`, true);
    };
  }

  // ==================== 8. MARKS GRADE ====================
  function renderMarksGrade(container) {
    const ed = ex.editingGrade;
    const grouped = {};
    ex.grades.forEach((g) => {
      grouped[g.exam_type] = grouped[g.exam_type] || [];
      grouped[g.exam_type].push(g);
    });

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Marks Grade</h1>
          <p class="page-sub">Examinations &rarr; Define grade bands and grade points per exam type.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Marks Grade" : "Add Marks Grade"}</div></div>
          <form id="gradeForm" class="panel-body" style="display:grid;gap:12px;">
            <div><label class="field-label">Exam Type *</label><select class="select-clean" name="exam_type" required style="width:100%;">${opts(ex.examTypes, ed?.exam_type || "", "Select")}</select></div>
            <div><label class="field-label">Grade Name *</label><input class="field-input" name="name" required placeholder="e.g. A+" value="${esc(ed?.name || "")}" /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label class="field-label">Percent From *</label><input class="field-input" type="number" step="0.01" name="percent_from" required value="${esc(ed?.percent_from ?? "")}" /></div>
              <div><label class="field-label">Percent Upto *</label><input class="field-input" type="number" step="0.01" name="percent_upto" required value="${esc(ed?.percent_upto ?? "")}" /></div>
            </div>
            <div><label class="field-label">Grade Point *</label><input class="field-input" type="number" step="0.01" name="grade_point" required value="${esc(ed?.grade_point ?? "0.0")}" /></div>
            <div><label class="field-label">Description</label><textarea class="field-input" name="description" rows="2">${esc(ed?.description || "")}</textarea></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              ${ed ? `<button class="btn" type="button" id="cancelGradeEdit">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${ed ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Grade List</div></div>
          <div class="panel-body" style="padding:0;">
            <table class="table">
              <thead><tr><th>Exam Type</th><th>Grade Name</th><th>Percent From / Upto</th><th>Grade Point</th><th>Description</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${Object.entries(grouped).map(([type, items]) => items.map((g, i) => `
                  <tr>
                    <td>${i === 0 ? `<strong>${esc(type)}</strong>` : ""}</td>
                    <td><strong>${esc(g.name)}</strong></td>
                    <td class="num">${Number(g.percent_from).toFixed(2)} To ${Number(g.percent_upto).toFixed(2)}</td>
                    <td class="num">${Number(g.grade_point).toFixed(1)}</td>
                    <td>${esc(g.description || "—")}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div class="icon-actions">
                        <button class="icon-btn" type="button" data-edit-grade="${g.id}" data-tip="Edit">${SVG.edit}</button>
                        <button class="icon-btn danger" type="button" data-del-grade="${g.id}" data-tip="Delete">${SVG.del}</button>
                      </div>
                    </td>
                  </tr>`).join("")).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelector("#cancelGradeEdit")?.addEventListener("click", () => { ex.editingGrade = null; renderMarksGrade(container); });
    container.querySelector("#gradeForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      if (ed) {
        await csApi(`/api/examinations/grades/${ed.id}`, { method: "PUT", body: payload });
        ex.editingGrade = null;
      } else {
        await csApi("/api/examinations/grades", { method: "POST", body: payload });
      }
      await ensureLoaded(true);
      renderMarksGrade(container);
      showToast("Marks grade saved");
    };
    container.querySelectorAll("[data-edit-grade]").forEach((b) => {
      b.onclick = () => { ex.editingGrade = ex.grades.find((g) => g.id === Number(b.dataset.editGrade)); renderMarksGrade(container); };
    });
    container.querySelectorAll("[data-del-grade]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/examinations/grades/${b.dataset.delGrade}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderMarksGrade(container);
        showToast("Grade deleted");
      };
    });
  }

  // ==================== 9. MARKS DIVISION ====================
  function renderMarksDivision(container) {
    const ed = ex.editingDivision;
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Marks Division</h1>
          <p class="page-sub">Examinations &rarr; Configure First, Second, and Third division percentage ranges.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Marks Division" : "Add Marks Division"}</div></div>
          <form id="divisionForm" class="panel-body" style="display:grid;gap:12px;">
            <div><label class="field-label">Division Name *</label><input class="field-input" name="name" required placeholder="e.g. First" value="${esc(ed?.name || "")}" /></div>
            <div><label class="field-label">Percent From *</label><input class="field-input" type="number" step="0.01" name="percent_from" required value="${esc(ed?.percent_from ?? "")}" /></div>
            <div><label class="field-label">Percent Upto *</label><input class="field-input" type="number" step="0.01" name="percent_upto" required value="${esc(ed?.percent_upto ?? "")}" /></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              ${ed ? `<button class="btn" type="button" id="cancelDivEdit">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${ed ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Division List</div></div>
          <div class="panel-body" style="padding:0;">
            <table class="table">
              <thead><tr><th>Division Name</th><th>Percentage From</th><th>Percentage Upto</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${ex.divisions.map((d) => `
                  <tr>
                    <td><strong>${esc(d.name)}</strong></td>
                    <td class="num">${Number(d.percent_from).toFixed(2)}</td>
                    <td class="num">${Number(d.percent_upto).toFixed(2)}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div class="icon-actions">
                        <button class="icon-btn" type="button" data-edit-div="${d.id}" data-tip="Edit">${SVG.edit}</button>
                        <button class="icon-btn danger" type="button" data-del-div="${d.id}" data-tip="Delete">${SVG.del}</button>
                      </div>
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelector("#cancelDivEdit")?.addEventListener("click", () => { ex.editingDivision = null; renderMarksDivision(container); });
    container.querySelector("#divisionForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      if (ed) {
        await csApi(`/api/examinations/divisions/${ed.id}`, { method: "PUT", body: payload });
        ex.editingDivision = null;
      } else {
        await csApi("/api/examinations/divisions", { method: "POST", body: payload });
      }
      await ensureLoaded(true);
      renderMarksDivision(container);
      showToast("Division saved");
    };
    container.querySelectorAll("[data-edit-div]").forEach((b) => {
      b.onclick = () => { ex.editingDivision = ex.divisions.find((d) => d.id === Number(b.dataset.editDiv)); renderMarksDivision(container); };
    });
    container.querySelectorAll("[data-del-div]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/examinations/divisions/${b.dataset.delDiv}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderMarksDivision(container);
        showToast("Division deleted");
      };
    });
  }

  // ==================== ROUTER ====================
  window.renderExaminationsView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "exam-group") return renderExamGroup(container);
    if (viewName === "exam-schedule") return renderExamSchedule(container);
    if (viewName === "exam-result") return renderExamResult(container);
    if (viewName === "design-admit-card") return renderDesignAdmitCard(container);
    if (viewName === "print-admit-card") return renderPrintAdmitCard(container);
    if (viewName === "design-marksheet") return renderDesignMarksheet(container);
    if (viewName === "print-marksheet") return renderPrintMarksheet(container);
    if (viewName === "marks-grade") return renderMarksGrade(container);
    if (viewName === "marks-division") return renderMarksDivision(container);
  };
})();
