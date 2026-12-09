// Homework & Daily Assignment — wired to /api/homework/*
(function () {
  const hw = {
    loaded: false,
    classes: [],
    subjectGroups: [],
    subjects: [],
    students: [],
    homeworks: [],
    assignments: [],
    tab: "upcoming",
    filter: { className: "", section: "", subjectGroup: "", subject: "" },
    daFilter: { className: "", section: "", subjectGroup: "", subject: "", date: "" },
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const opts = (list, sel, ph = "Select") =>
    `<option value="">${esc(ph)}</option>` + list.map((v) => `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded(force = false) {
    if (hw.loaded && !force) return;
    const d = await csApi("/api/homework/bootstrap");
    hw.classes = d.classes || [];
    hw.subjectGroups = d.subjectGroups || [];
    hw.subjects = d.subjects || [];
    hw.students = d.students || [];
    hw.homeworks = d.homeworks || [];
    hw.assignments = d.assignments || [];
    hw.loaded = true;
  }

  function sectionsFor(clsName) {
    const c = hw.classes.find((x) => x.name === clsName);
    return c && Array.isArray(c.sections) ? c.sections : [];
  }

  function groupsFor(clsName) {
    const filtered = hw.subjectGroups.filter((g) => !clsName || g.class_name === clsName);
    return filtered.length ? filtered.map((g) => g.name) : hw.subjectGroups.map((g) => g.name);
  }

  function subjectsFor(groupName) {
    const g = hw.subjectGroups.find((x) => x.name === groupName);
    if (g && Array.isArray(g.subjects) && g.subjects.length) return g.subjects;
    return hw.subjects.map((s) => s.name);
  }

  function openHwModal(title, html, wide = false) {
    return window.csOpenModal(title, html, wide);
  }

  function closeHwModal() {
    window.csCloseModal();
  }

  function openAddHomeworkModal(item = null) {
    const today = new Date().toISOString().slice(0, 10);
    let cls = item?.class_name || hw.classes[0]?.name || "";
    let sec = item?.section || sectionsFor(cls)[0] || "";
    let sg = item?.subject_group || groupsFor(cls)[0] || "";
    let sub = item?.subject || subjectsFor(sg)[0] || "";
    let attachmentUrl = item?.attachment_url || "";
    let attachmentName = item?.attachment_name || "";

    const m = openHwModal(item ? "Edit Homework" : "Add Homework", `
      <form id="addHwForm" style="display:grid;gap:12px;">
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
          <div><label class="field-label">Class *</label><select class="select-clean" name="class_name" id="hmCls" required style="width:100%;">${opts(hw.classes.map((c) => c.name), cls)}</select></div>
          <div><label class="field-label">Section *</label><select class="select-clean" name="section" id="hmSec" required style="width:100%;">${opts(sectionsFor(cls), sec)}</select></div>
          <div><label class="field-label">Subject Group *</label><select class="select-clean" name="subject_group" id="hmSg" required style="width:100%;">${opts(groupsFor(cls), sg)}</select></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
          <div><label class="field-label">Subject *</label><select class="select-clean" name="subject" id="hmSub" required style="width:100%;">${opts(subjectsFor(sg), sub)}</select></div>
          <div><label class="field-label">Homework Date *</label><input class="field-input" type="date" name="homework_date" required value="${esc(item?.homework_date || today)}" /></div>
          <div><label class="field-label">Submission Date *</label><input class="field-input" type="date" name="submit_date" required value="${esc(item?.submit_date || today)}" /></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Max Marks</label><input class="field-input" type="number" step="0.5" min="0" name="max_marks" value="${esc(item?.max_marks ?? "")}" /></div>
          <div>
            <label class="field-label">Attach Document</label>
            <input class="field-input" type="file" id="hmFile" />
            <div id="hmFileStatus" style="font-size:12px;color:var(--muted);margin-top:4px;">${attachmentName ? `Attached: ${esc(attachmentName)}` : ""}</div>
          </div>
        </div>
        <div><label class="field-label">Description *</label><textarea class="field-input" name="description" rows="4" required>${esc(item?.description || "")}</textarea></div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`, true);

    m.querySelector("#hmCls").onchange = (e) => {
      cls = e.target.value;
      m.querySelector("#hmSec").innerHTML = opts(sectionsFor(cls), sectionsFor(cls)[0] || "");
      m.querySelector("#hmSg").innerHTML = opts(groupsFor(cls), groupsFor(cls)[0] || "");
      const g = m.querySelector("#hmSg").value;
      m.querySelector("#hmSub").innerHTML = opts(subjectsFor(g), subjectsFor(g)[0] || "");
    };
    m.querySelector("#hmSg").onchange = (e) => {
      m.querySelector("#hmSub").innerHTML = opts(subjectsFor(e.target.value), "");
    };
    m.querySelector("#hmFile").onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const fd = new FormData();
      fd.append("file", f);
      const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
      const res = await fetch("/api/homework/upload", { method: "POST", headers: { "X-CSRF-TOKEN": csrf, Accept: "application/json" }, body: fd, credentials: "same-origin" });
      if (!res.ok) return showToast("Upload failed");
      const up = await res.json();
      attachmentUrl = up.url;
      attachmentName = up.name;
      m.querySelector("#hmFileStatus").textContent = `Attached: ${up.name}`;
    };
    m.querySelector("#addHwForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        class_name: fd.get("class_name"),
        section: fd.get("section"),
        subject_group: fd.get("subject_group"),
        subject: fd.get("subject"),
        homework_date: fd.get("homework_date"),
        submit_date: fd.get("submit_date"),
        max_marks: fd.get("max_marks") ? Number(fd.get("max_marks")) : null,
        description: fd.get("description"),
        attachment_url: attachmentUrl || null,
        attachment_name: attachmentName || null,
      };
      try {
        if (item) {
          await csApi(`/api/homework/items/${item.id}`, { method: "PUT", body: payload });
          showToast("Homework updated");
        } else {
          await csApi("/api/homework/items", { method: "POST", body: payload });
          showToast("Homework added");
        }
        closeHwModal();
        await ensureLoaded(true);
        renderAddHomework(document.getElementById("view-add-homework"));
      } catch (err) { showToast(err.message); }
    };
  }

  function openEvaluateModal(item) {
    const classStudents = hw.students.filter((s) => s.class_name === item.class_name && s.section === item.section);
    const evMap = new Map((item.evaluations || []).map((e) => [e.student_id, e]));
    const today = new Date().toISOString().slice(0, 10);

    const m = openHwModal(`Evaluate Homework — ${item.subject} (${item.class_name} ${item.section})`, `
      <form id="evalHwForm" style="display:grid;gap:12px;">
        <div style="max-width:220px;"><label class="field-label">Evaluation Date *</label><input class="field-input" type="date" name="evaluation_date" required value="${esc(item.evaluation_date || today)}" /></div>
        <div style="max-height:320px;overflow:auto;">
          <table class="table">
            <thead><tr><th>Complete</th><th>Admission No</th><th>Student Name</th><th>Marks${item.max_marks ? ` / ${item.max_marks}` : ""}</th><th>Note</th></tr></thead>
            <tbody>
              ${classStudents.length ? classStudents.map((s) => {
                const ev = evMap.get(s.id);
                return `
                  <tr>
                    <td><input type="checkbox" class="ev-chk" data-sid="${s.id}" ${ev?.status === "complete" ? "checked" : ""} /></td>
                    <td>${esc(s.admission_no)}</td>
                    <td>${esc(s.first_name)} ${esc(s.last_name || "")}</td>
                    <td><input class="field-input ev-marks" data-sid="${s.id}" type="number" step="0.5" min="0" value="${esc(ev?.marks ?? "")}" style="width:86px;" /></td>
                    <td><input class="field-input ev-note" data-sid="${s.id}" value="${esc(ev?.note ?? "")}" /></td>
                  </tr>`;
              }).join("") : `<tr><td colspan="5" style="text-align:center;color:var(--muted);">No students in ${esc(item.class_name)} (${esc(item.section)}).</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" type="submit">Save Evaluation</button>
        </div>
      </form>`, true);

    m.querySelector("#evalHwForm").onsubmit = async (e) => {
      e.preventDefault();
      const evalDate = new FormData(e.target).get("evaluation_date");
      const evaluations = classStudents.map((s) => ({
        student_id: s.id,
        status: m.querySelector(`.ev-chk[data-sid="${s.id}"]`)?.checked ? "complete" : "incomplete",
        marks: m.querySelector(`.ev-marks[data-sid="${s.id}"]`)?.value ? Number(m.querySelector(`.ev-marks[data-sid="${s.id}"]`).value) : null,
        note: m.querySelector(`.ev-note[data-sid="${s.id}"]`)?.value || "",
      }));
      await csApi(`/api/homework/items/${item.id}/evaluate`, { method: "POST", body: { evaluation_date: evalDate, evaluations } });
      closeHwModal();
      await ensureLoaded(true);
      renderAddHomework(document.getElementById("view-add-homework"));
      showToast("Evaluation saved");
    };
  }

  function renderAddHomework(container) {
    const f = hw.filter;
    const today = new Date().toISOString().slice(0, 10);
    const list = hw.homeworks.filter((h) => {
      if (f.className && h.class_name !== f.className) return false;
      if (f.section && h.section !== f.section) return false;
      if (f.subjectGroup && h.subject_group !== f.subjectGroup) return false;
      if (f.subject && h.subject !== f.subject) return false;
      return hw.tab === "upcoming" ? h.submit_date >= today : h.submit_date < today;
    });

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add Homework</h1>
          <p class="page-sub">Homework &rarr; Assign, track, and evaluate class homework.</p>
        </div>
        <button class="btn btn-primary" type="button" id="hwAddBtn">+ Add</button>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Class</label><select class="select-clean" id="hwFCls" style="width:100%;">${opts(hw.classes.map((c) => c.name), f.className, "All Classes")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="hwFSec" style="width:100%;">${opts(sectionsFor(f.className), f.section, "All Sections")}</select></div>
          <div><label class="field-label">Subject Group</label><select class="select-clean" id="hwFSg" style="width:100%;">${opts(groupsFor(f.className), f.subjectGroup, "All Groups")}</select></div>
          <div><label class="field-label">Subject</label><select class="select-clean" id="hwFSub" style="width:100%;">${opts(subjectsFor(f.subjectGroup), f.subject, "All Subjects")}</select></div>
          <div><button class="btn btn-primary" type="button" id="hwSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head" style="gap:12px;">
          <div class="panel-title">Homework List</div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-sm ${hw.tab === "upcoming" ? "btn-primary" : ""}" type="button" data-hw-tab="upcoming">Upcoming Homework</button>
            <button class="btn btn-sm ${hw.tab === "closed" ? "btn-primary" : ""}" type="button" data-hw-tab="closed">Closed Homework</button>
          </div>
        </div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Class</th><th>Section</th><th>Subject Group</th><th>Subject</th><th>Homework Date</th><th>Submission Date</th><th>Evaluation Date</th><th>Created By</th><th>Action</th></tr></thead>
            <tbody>
              ${list.length ? list.map((h) => `
                <tr>
                  <td>${esc(h.class_name)}</td>
                  <td>${esc(h.section)}</td>
                  <td>${esc(h.subject_group)}</td>
                  <td><strong>${esc(h.subject)}</strong></td>
                  <td>${esc(h.homework_date)}</td>
                  <td>${esc(h.submit_date)}</td>
                  <td>${esc(h.evaluation_date || "—")}</td>
                  <td>${esc(h.created_by || "—")}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      ${window.csActionBtn("view", "Evaluate", `data-eval-hw="${h.id}"`)}
                      ${window.csActionBtn("edit", "Edit", `data-edit-hw="${h.id}"`)}
                      ${window.csActionBtn("del", "Delete", `data-del-hw="${h.id}"`)}
                    </div>
                  </td>
                </tr>`).join("") : `<tr><td colspan="9" style="text-align:center;padding:28px;color:var(--muted);">No homework records found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#hwAddBtn").onclick = () => openAddHomeworkModal();
    container.querySelector("#hwFCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderAddHomework(container); };
    container.querySelector("#hwFSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#hwFSg").onchange = (e) => { f.subjectGroup = e.target.value; f.subject = ""; renderAddHomework(container); };
    container.querySelector("#hwFSub").onchange = (e) => { f.subject = e.target.value; };
    container.querySelector("#hwSearchBtn").onclick = () => renderAddHomework(container);
    container.querySelectorAll("[data-hw-tab]").forEach((b) => {
      b.onclick = () => { hw.tab = b.dataset.hwTab; renderAddHomework(container); };
    });
    container.querySelectorAll("[data-eval-hw]").forEach((b) => {
      b.onclick = () => {
        const item = hw.homeworks.find((x) => String(x.id) === b.dataset.evalHw);
        if (item) openEvaluateModal(item);
      };
    });
    container.querySelectorAll("[data-edit-hw]").forEach((b) => {
      b.onclick = () => {
        const item = hw.homeworks.find((x) => String(x.id) === b.dataset.editHw);
        if (item) openAddHomeworkModal(item);
      };
    });
    container.querySelectorAll("[data-del-hw]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/homework/items/${b.dataset.delHw}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderAddHomework(container);
        showToast("Homework deleted");
      };
    });
  }

  function openAddAssignmentModal() {
    const today = new Date().toISOString().slice(0, 10);
    let cls = hw.classes[0]?.name || "";
    let sec = sectionsFor(cls)[0] || "";
    const m = openHwModal("Add Daily Assignment", `
      <form id="addDaForm" style="display:grid;gap:12px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Class *</label><select class="select-clean" name="class_name" id="daMCls" required style="width:100%;">${opts(hw.classes.map((c) => c.name), cls)}</select></div>
          <div><label class="field-label">Section *</label><select class="select-clean" name="section" id="daMSec" required style="width:100%;">${opts(sectionsFor(cls), sec)}</select></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Student *</label><select class="select-clean" name="student_id" id="daMStu" required style="width:100%;"></select></div>
          <div><label class="field-label">Subject *</label><select class="select-clean" name="subject" required style="width:100%;">${opts(hw.subjects.map((s) => s.name), "")}</select></div>
        </div>
        <div style="display:grid;grid-template-columns:2fr 1fr;gap:10px;">
          <div><label class="field-label">Title *</label><input class="field-input" name="title" required /></div>
          <div><label class="field-label">Submission Date *</label><input class="field-input" type="date" name="submission_date" required value="${today}" /></div>
        </div>
        <div><label class="field-label">Description</label><textarea class="field-input" name="description" rows="2"></textarea></div>
        <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" type="submit">Save</button></div>
      </form>`);

    const syncStudents = () => {
      const list = hw.students.filter((s) => (!cls || s.class_name === cls) && (!sec || s.section === sec));
      m.querySelector("#daMStu").innerHTML = `<option value="">Select</option>` + list.map((s) => `<option value="${s.id}">${esc(s.first_name)} ${esc(s.last_name || "")} (${esc(s.admission_no)})</option>`).join("");
    };
    syncStudents();
    m.querySelector("#daMCls").onchange = (e) => {
      cls = e.target.value;
      sec = sectionsFor(cls)[0] || "";
      m.querySelector("#daMSec").innerHTML = opts(sectionsFor(cls), sec);
      syncStudents();
    };
    m.querySelector("#daMSec").onchange = (e) => { sec = e.target.value; syncStudents(); };
    m.querySelector("#addDaForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await csApi("/api/homework/assignments", {
        method: "POST",
        body: {
          student_id: Number(fd.get("student_id")) || null,
          class_name: fd.get("class_name"),
          section: fd.get("section"),
          subject: fd.get("subject"),
          title: fd.get("title"),
          submission_date: fd.get("submission_date"),
          description: fd.get("description"),
        },
      });
      closeHwModal();
      await ensureLoaded(true);
      renderDailyAssignment(document.getElementById("view-daily-assignment"));
      showToast("Daily assignment saved");
    };
  }

  function renderDailyAssignment(container) {
    const f = hw.daFilter;
    const list = hw.assignments.filter((a) => {
      if (f.className && a.class_name !== f.className) return false;
      if (f.section && a.section !== f.section) return false;
      if (f.subjectGroup && a.subject_group !== f.subjectGroup) return false;
      if (f.subject && a.subject !== f.subject) return false;
      if (f.date && a.submission_date !== f.date) return false;
      return true;
    });

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Daily Assignment</h1>
          <p class="page-sub">Homework &rarr; Review and evaluate student daily assignments.</p>
        </div>
        <button class="btn btn-primary" type="button" id="daAddBtn">+ Add Assignment</button>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Class</label><select class="select-clean" id="daCls" style="width:100%;">${opts(hw.classes.map((c) => c.name), f.className, "All Classes")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="daSec" style="width:100%;">${opts(sectionsFor(f.className), f.section, "All Sections")}</select></div>
          <div><label class="field-label">Subject Group</label><select class="select-clean" id="daSg" style="width:100%;">${opts(groupsFor(f.className), f.subjectGroup, "All Groups")}</select></div>
          <div><label class="field-label">Subject</label><select class="select-clean" id="daSub" style="width:100%;">${opts(subjectsFor(f.subjectGroup), f.subject, "All Subjects")}</select></div>
          <div><label class="field-label">Date</label><input class="field-input" type="date" id="daDate" value="${esc(f.date)}" /></div>
          <div><button class="btn btn-primary" type="button" id="daSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Daily Assignment List</div></div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Student Name</th><th>Class</th><th>Section</th><th>Subject</th><th>Title</th><th>Submission Date</th><th>Evaluation Date</th><th>Evaluated By</th><th>Action</th></tr></thead>
            <tbody>
              ${list.length ? list.map((a) => `
                <tr>
                  <td><strong>${esc(a.student_name || "—")}</strong></td>
                  <td>${esc(a.class_name)}</td>
                  <td>${esc(a.section)}</td>
                  <td>${esc(a.subject)}</td>
                  <td>${esc(a.title)}</td>
                  <td>${esc(a.submission_date)}</td>
                  <td>${esc(a.evaluation_date || "—")}</td>
                  <td>${esc(a.evaluated_by || "—")}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      ${window.csActionBtn("edit", "Mark Evaluated", `data-eval-da="${a.id}"`)}
                      ${window.csActionBtn("del", "Delete", `data-del-da="${a.id}"`)}
                    </div>
                  </td>
                </tr>`).join("") : `<tr><td colspan="9" style="text-align:center;padding:28px;color:var(--muted);">No daily assignments found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#daAddBtn").onclick = () => openAddAssignmentModal();
    container.querySelector("#daCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderDailyAssignment(container); };
    container.querySelector("#daSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#daSg").onchange = (e) => { f.subjectGroup = e.target.value; f.subject = ""; renderDailyAssignment(container); };
    container.querySelector("#daSub").onchange = (e) => { f.subject = e.target.value; };
    container.querySelector("#daDate").onchange = (e) => { f.date = e.target.value; };
    container.querySelector("#daSearchBtn").onclick = () => renderDailyAssignment(container);
    container.querySelectorAll("[data-eval-da]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/homework/assignments/${b.dataset.evalDa}`, {
          method: "PUT",
          body: { evaluation_date: new Date().toISOString().slice(0, 10) },
        });
        await ensureLoaded(true);
        renderDailyAssignment(container);
        showToast("Assignment marked evaluated");
      };
    });
    container.querySelectorAll("[data-del-da]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/homework/assignments/${b.dataset.delDa}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderDailyAssignment(container);
        showToast("Assignment deleted");
      };
    });
  }

  window.renderHomeworkView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "add-homework") renderAddHomework(container);
    else if (viewName === "daily-assignment") renderDailyAssignment(container);
  };
})();
