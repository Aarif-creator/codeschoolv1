// Academics Module (Class Timetable, Teachers Timetable, Assign Class Teacher, Promote Students, Subject Group, Subjects, Class, Sections)
(function () {
  const aca = {
    loaded: false,
    loading: null,
    sections: [],
    classes: [],
    subjects: [],
    subjectGroups: [],
    classTeachers: [],
    timetables: [],
    teachers: [],
    students: [],
    editing: { section: null, cls: null, subject: null, group: null, classTeacher: null },
    search: {},
    tt: { cls: "Class 1", section: "A", mode: "view", day: "Monday", group: "", draft: [] },
    teacherTt: { teacher: "Shivam Verma (9002)" },
    promo: { cls: "Class 1", section: "A", targetSession: "2027-28", targetCls: "Class 2", targetSec: "A", searched: false },
  };

  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const opts = (list, selected, placeholder = "Select") =>
    `<option value="">${esc(placeholder)}</option>` +
    list.map((v) => `<option value="${esc(v)}" ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded() {
    if (aca.loaded) return;
    if (!aca.loading) {
      aca.loading = csApi("/api/academics/bootstrap")
        .then((d) => {
          aca.sections = d.sections || [];
          aca.classes = d.classes || [];
          aca.subjects = d.subjects || [];
          aca.subjectGroups = d.subjectGroups || [];
          aca.classTeachers = d.classTeachers || [];
          aca.timetables = d.timetables || [];
          aca.teachers = d.teachers || [];
          aca.students = d.students || [];
          if (aca.teachers.length && !aca.teachers.includes(aca.teacherTt.teacher)) {
            aca.teacherTt.teacher = aca.teachers[0];
          }
          aca.loaded = true;
        })
        .catch((err) => {
          aca.loading = null;
          showToast(err.message || "Failed to load Academics");
        });
    }
    await aca.loading;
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

  function actBtns(id) {
    return `<div style="display:flex;gap:5px;justify-content:flex-end;">
      <button class="btn btn-sm" data-act="edit" data-id="${id}" title="Edit">&#9998;</button>
      <button class="btn btn-sm" data-act="del" data-id="${id}" title="Delete" style="color:#ef4444;">&times;</button>
    </div>`;
  }

  function dayGridHtml(slotsByDay, showClass = false) {
    return `<div style="display:grid;grid-template-columns:repeat(7,minmax(160px,1fr));gap:12px;overflow-x:auto;padding-bottom:6px;">
      ${DAYS.map((day) => {
        const list = slotsByDay[day] || [];
        return `<div>
          <div style="font-weight:700;padding:8px 4px;border-bottom:2px solid var(--border);margin-bottom:8px;">${day}</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${
              list.length
                ? list
                    .map(
                      (s) => `<div style="padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--card);font-size:12.5px;line-height:1.5;">
                        <div style="color:#16a34a;font-weight:700;">${showClass ? `Class: ${esc(s.class_name)}(${esc(s.section)}) ` : ""}Subject: ${esc(s.subject)}</div>
                        <div>&#128339; ${esc(s.time_from)} - ${esc(s.time_to)}</div>
                        ${!showClass && s.teacher ? `<div>&#128100; ${esc(s.teacher)}</div>` : ""}
                        <div>&#127970; Room No.: ${esc(s.room_no || "—")}</div>
                      </div>`
                    )
                    .join("")
                : `<div style="padding:10px;border:1px solid var(--border);border-radius:10px;color:#ef4444;font-size:12.5px;font-weight:600;">Not Scheduled</div>`
            }
          </div>
        </div>`;
      }).join("")}
    </div>`;
  }

  // ==================== 1. SECTIONS ====================
  function renderSections(container) {
    const d = aca.editing.section || {};
    const list = filterList(aca.sections, aca.search.sec, ["name"]);
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Sections</h1><p class="page-sub">Academics &rarr; Manage class sections (A, B, C...).</p></div></div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${aca.editing.section ? "Edit" : "Add"} Section</div></div>
          <form class="panel-body" id="acaSecForm" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="field-label">Section Name *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${aca.editing.section ? `<button class="btn" type="button" id="acaSecCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Section List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="acaSecQ" placeholder="Search..." value="${esc(aca.search.sec || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="acaSecCsv" type="button">CSV</button>
              <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Section</th><th style="text-align:right;">Action</th></tr></thead><tbody>
            ${list.length ? list.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${actBtns(s.id)}</td></tr>`).join("") : `<tr><td colspan="2" style="text-align:center;padding:24px;">No sections</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    if (aca.editing.section) {
      container.querySelector("#acaSecCancel").onclick = () => { aca.editing.section = null; renderSections(container); };
    }
    container.querySelector("#acaSecQ").oninput = (e) => { aca.search.sec = e.target.value; renderSections(container); };
    container.querySelector("#acaSecCsv").onclick = () => exportCsv("sections.csv", ["Section"], list.map((s) => [s.name]));
    container.querySelector("#acaSecForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        if (aca.editing.section) {
          const res = await csApi(`/api/academics/sections/${aca.editing.section.id}`, { method: "PUT", body: JSON.stringify(payload) });
          aca.sections = aca.sections.map((x) => (x.id === aca.editing.section.id ? res.item : x));
          aca.editing.section = null;
          showToast("Section updated");
        } else {
          const res = await csApi("/api/academics/sections", { method: "POST", body: JSON.stringify(payload) });
          aca.sections.push(res.item);
          showToast("Section added");
        }
        renderSections(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = aca.sections.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { aca.editing.section = item; renderSections(container); }
        if (btn.dataset.act === "del" && confirm(`Delete section ${item.name}?`)) {
          await csApi(`/api/academics/sections/${id}`, { method: "DELETE" });
          aca.sections = aca.sections.filter((x) => x.id !== id);
          showToast("Section deleted");
          renderSections(container);
        }
      };
    });
  }

  // ==================== 2. CLASS ====================
  function renderClasses(container) {
    const d = aca.editing.cls || { sections: [] };
    const list = filterList(aca.classes, aca.search.cls, ["name"]);
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Class</h1><p class="page-sub">Academics &rarr; Manage classes and their assigned sections.</p></div></div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${aca.editing.cls ? "Edit" : "Add"} Class</div></div>
          <form class="panel-body" id="acaClsForm" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="field-label">Class *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div>
              <label class="field-label">Sections *</label>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                ${aca.sections.map((s) => `<label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" name="sections" value="${esc(s.name)}" ${(d.sections || []).includes(s.name) ? "checked" : ""}/> ${esc(s.name)}</label>`).join("")}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${aca.editing.cls ? `<button class="btn" type="button" id="acaClsCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Class List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="acaClsQ" placeholder="Search..." value="${esc(aca.search.cls || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="acaClsCsv" type="button">CSV</button>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Class</th><th>Sections</th><th style="text-align:right;">Action</th></tr></thead><tbody>
            ${list.length ? list.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${(c.sections || []).map((s) => `<div>${esc(s)}</div>`).join("")}</td><td>${actBtns(c.id)}</td></tr>`).join("") : `<tr><td colspan="3" style="text-align:center;padding:24px;">No classes</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    if (aca.editing.cls) {
      container.querySelector("#acaClsCancel").onclick = () => { aca.editing.cls = null; renderClasses(container); };
    }
    container.querySelector("#acaClsQ").oninput = (e) => { aca.search.cls = e.target.value; renderClasses(container); };
    container.querySelector("#acaClsCsv").onclick = () => exportCsv("classes.csv", ["Class", "Sections"], list.map((c) => [c.name, (c.sections || []).join(", ")]));
    container.querySelector("#acaClsForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const sections = fd.getAll("sections");
      if (!sections.length) return showToast("Select at least one section");
      const payload = { name: fd.get("name"), sections };
      try {
        if (aca.editing.cls) {
          const res = await csApi(`/api/academics/classes/${aca.editing.cls.id}`, { method: "PUT", body: JSON.stringify(payload) });
          aca.classes = aca.classes.map((x) => (x.id === aca.editing.cls.id ? res.item : x));
          aca.editing.cls = null;
          showToast("Class updated");
        } else {
          const res = await csApi("/api/academics/classes", { method: "POST", body: JSON.stringify(payload) });
          aca.classes.push(res.item);
          showToast("Class added");
        }
        renderClasses(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = aca.classes.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { aca.editing.cls = item; renderClasses(container); }
        if (btn.dataset.act === "del" && confirm(`Delete class ${item.name}?`)) {
          await csApi(`/api/academics/classes/${id}`, { method: "DELETE" });
          aca.classes = aca.classes.filter((x) => x.id !== id);
          showToast("Class deleted");
          renderClasses(container);
        }
      };
    });
  }

  // ==================== 3. SUBJECTS ====================
  function renderSubjects(container) {
    const d = aca.editing.subject || { type: "Theory" };
    const list = filterList(aca.subjects, aca.search.sub, ["name", "code", "type"]);
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Subjects</h1><p class="page-sub">Academics &rarr; Manage Theory and Practical subjects.</p></div></div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${aca.editing.subject ? "Edit" : "Add"} Subject</div></div>
          <form class="panel-body" id="acaSubForm" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="field-label">Subject Name *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div style="display:flex;gap:16px;">
              <label><input type="radio" name="type" value="Theory" ${d.type !== "Practical" ? "checked" : ""}/> Theory</label>
              <label><input type="radio" name="type" value="Practical" ${d.type === "Practical" ? "checked" : ""}/> Practical</label>
            </div>
            <div><label class="field-label">Subject Code</label><input class="input" name="code" value="${esc(d.code)}"/></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${aca.editing.subject ? `<button class="btn" type="button" id="acaSubCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Subject List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="acaSubQ" placeholder="Search..." value="${esc(aca.search.sub || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="acaSubCsv" type="button">CSV</button>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Subject</th><th>Subject Code</th><th>Subject Type</th><th style="text-align:right;">Action</th></tr></thead><tbody>
            ${list.length ? list.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td class="num">${esc(s.code || "—")}</td><td>${esc(s.type)}</td><td>${actBtns(s.id)}</td></tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:24px;">No subjects</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    if (aca.editing.subject) {
      container.querySelector("#acaSubCancel").onclick = () => { aca.editing.subject = null; renderSubjects(container); };
    }
    container.querySelector("#acaSubQ").oninput = (e) => { aca.search.sub = e.target.value; renderSubjects(container); };
    container.querySelector("#acaSubCsv").onclick = () => exportCsv("subjects.csv", ["Subject", "Code", "Type"], list.map((s) => [s.name, s.code, s.type]));
    container.querySelector("#acaSubForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        if (aca.editing.subject) {
          const res = await csApi(`/api/academics/subjects/${aca.editing.subject.id}`, { method: "PUT", body: JSON.stringify(payload) });
          aca.subjects = aca.subjects.map((x) => (x.id === aca.editing.subject.id ? res.item : x));
          aca.editing.subject = null;
          showToast("Subject updated");
        } else {
          const res = await csApi("/api/academics/subjects", { method: "POST", body: JSON.stringify(payload) });
          aca.subjects.push(res.item);
          showToast("Subject added");
        }
        renderSubjects(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = aca.subjects.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { aca.editing.subject = item; renderSubjects(container); }
        if (btn.dataset.act === "del" && confirm(`Delete subject ${item.name}?`)) {
          await csApi(`/api/academics/subjects/${id}`, { method: "DELETE" });
          aca.subjects = aca.subjects.filter((x) => x.id !== id);
          showToast("Subject deleted");
          renderSubjects(container);
        }
      };
    });
  }

  // ==================== 4. SUBJECT GROUP ====================
  function renderSubjectGroup(container) {
    const d = aca.editing.group || { sections: [], subjects: [] };
    const clsNames = aca.classes.map((c) => c.name);
    const activeCls = aca.classes.find((c) => c.name === (d.class_name || clsNames[0]));
    const secChoices = activeCls ? activeCls.sections : aca.sections.map((s) => s.name);

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Subject Group</h1><p class="page-sub">Academics &rarr; Group subjects by class and sections.</p></div></div>
      <div style="display:grid;grid-template-columns:360px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${aca.editing.group ? "Edit" : "Add"} Subject Group</div></div>
          <form class="panel-body" id="acaGrpForm" style="display:flex;flex-direction:column;gap:10px;">
            <div><label class="field-label">Name *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div><label class="field-label">Class *</label><select class="input" name="class_name" id="acaGrpCls" required>${opts(clsNames, d.class_name)}</select></div>
            <div>
              <label class="field-label">Sections *</label>
              <div id="acaGrpSecs" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:4px;">
                ${secChoices.map((s) => `<label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" name="sections" value="${esc(s)}" ${(d.sections || []).includes(s) ? "checked" : ""}/> ${esc(s)}</label>`).join("")}
              </div>
            </div>
            <div>
              <label class="field-label">Subject *</label>
              <div style="display:flex;flex-direction:column;gap:4px;max-height:200px;overflow:auto;margin-top:4px;">
                ${aca.subjects.map((sub) => `<label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" name="subjects" value="${esc(sub.name)}" ${(d.subjects || []).includes(sub.name) ? "checked" : ""}/> ${esc(sub.name)}</label>`).join("")}
              </div>
            </div>
            <div><label class="field-label">Description</label><textarea class="input" name="description" rows="2">${esc(d.description)}</textarea></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${aca.editing.group ? `<button class="btn" type="button" id="acaGrpCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Subject Group List (${aca.subjectGroups.length})</div><button class="btn btn-sm" onclick="window.print()" type="button">Print</button></div>
          <div class="table-wrap"><table><thead><tr><th>Name</th><th>Class (Section)</th><th>Subject</th><th style="text-align:right;">Action</th></tr></thead><tbody>
            ${aca.subjectGroups.length ? aca.subjectGroups.map((g) => `<tr>
              <td><strong>${esc(g.name)}</strong></td>
              <td>${(g.sections || []).map((s, i) => `<div>${i + 1}. ${esc(g.class_name)}(${esc(s)})</div>`).join("")}</td>
              <td>${(g.subjects || []).map((s) => `<div>${esc(s)}</div>`).join("")}</td>
              <td>${actBtns(g.id)}</td>
            </tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:24px;">No subject groups</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    container.querySelector("#acaGrpCls").onchange = (e) => {
      const c = aca.classes.find((x) => x.name === e.target.value);
      const secs = c ? c.sections : aca.sections.map((s) => s.name);
      container.querySelector("#acaGrpSecs").innerHTML = secs.map((s) => `<label style="display:inline-flex;align-items:center;gap:5px;"><input type="checkbox" name="sections" value="${esc(s)}"/> ${esc(s)}</label>`).join("");
    };
    if (aca.editing.group) {
      container.querySelector("#acaGrpCancel").onclick = () => { aca.editing.group = null; renderSubjectGroup(container); };
    }
    container.querySelector("#acaGrpForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const sections = fd.getAll("sections");
      const subjects = fd.getAll("subjects");
      if (!sections.length || !subjects.length) return showToast("Select at least one section and subject");
      const payload = { name: fd.get("name"), class_name: fd.get("class_name"), sections, subjects, description: fd.get("description") };
      try {
        if (aca.editing.group) {
          const res = await csApi(`/api/academics/subject-groups/${aca.editing.group.id}`, { method: "PUT", body: JSON.stringify(payload) });
          aca.subjectGroups = aca.subjectGroups.map((x) => (x.id === aca.editing.group.id ? res.item : x));
          aca.editing.group = null;
          showToast("Subject Group updated");
        } else {
          const res = await csApi("/api/academics/subject-groups", { method: "POST", body: JSON.stringify(payload) });
          aca.subjectGroups.push(res.item);
          showToast("Subject Group added");
        }
        renderSubjectGroup(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = aca.subjectGroups.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { aca.editing.group = item; renderSubjectGroup(container); }
        if (btn.dataset.act === "del" && confirm(`Delete ${item.name}?`)) {
          await csApi(`/api/academics/subject-groups/${id}`, { method: "DELETE" });
          aca.subjectGroups = aca.subjectGroups.filter((x) => x.id !== id);
          showToast("Subject Group deleted");
          renderSubjectGroup(container);
        }
      };
    });
  }

  // ==================== 5. ASSIGN CLASS TEACHER ====================
  function renderAssignClassTeacher(container) {
    const d = aca.editing.classTeacher || { teachers: [] };
    const clsNames = aca.classes.map((c) => c.name);
    const secNames = aca.sections.map((s) => s.name);
    const list = filterList(aca.classTeachers, aca.search.ct, ["class_name", "section"]);

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Assign Class Teacher</h1><p class="page-sub">Academics &rarr; Assign teachers to classes and sections.</p></div></div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Assign Class Teacher</div></div>
          <form class="panel-body" id="acaCtForm" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="field-label">Class *</label><select class="input" name="class_name" required>${opts(clsNames, d.class_name)}</select></div>
            <div><label class="field-label">Section *</label><select class="input" name="section" required>${opts(secNames, d.section)}</select></div>
            <div>
              <label class="field-label">Class Teacher *</label>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                ${aca.teachers.map((t) => `<label style="display:inline-flex;align-items:center;gap:6px;"><input type="checkbox" name="teachers" value="${esc(t)}" ${(d.teachers || []).includes(t) ? "checked" : ""}/> ${esc(t)}</label>`).join("")}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${aca.editing.classTeacher ? `<button class="btn" type="button" id="acaCtCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Class Teacher List (${list.length})</div>
            <input class="input" id="acaCtQ" placeholder="Search..." value="${esc(aca.search.ct || "")}" style="width:180px;"/>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Class</th><th>Section</th><th>Class Teacher</th><th style="text-align:right;">Action</th></tr></thead><tbody>
            ${list.length ? list.map((ct) => `<tr><td><strong>${esc(ct.class_name)}</strong></td><td>${esc(ct.section)}</td><td>${(ct.teachers || []).map(esc).join("<br/>")}</td><td>${actBtns(ct.id)}</td></tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:24px;">No assignments</td></tr>`}
          </tbody></table></div>
        </div>
      </div>`;

    if (aca.editing.classTeacher) {
      container.querySelector("#acaCtCancel").onclick = () => { aca.editing.classTeacher = null; renderAssignClassTeacher(container); };
    }
    container.querySelector("#acaCtQ").oninput = (e) => { aca.search.ct = e.target.value; renderAssignClassTeacher(container); };
    container.querySelector("#acaCtForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const teachers = fd.getAll("teachers");
      if (!teachers.length) return showToast("Select at least one teacher");
      try {
        const res = await csApi("/api/academics/class-teachers", {
          method: "POST",
          body: JSON.stringify({ class_name: fd.get("class_name"), section: fd.get("section"), teachers }),
        });
        const idx = aca.classTeachers.findIndex((x) => x.id === res.item.id);
        if (idx >= 0) aca.classTeachers[idx] = res.item;
        else aca.classTeachers.push(res.item);
        aca.editing.classTeacher = null;
        showToast("Class teacher saved");
        renderAssignClassTeacher(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = aca.classTeachers.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") { aca.editing.classTeacher = item; renderAssignClassTeacher(container); }
        if (btn.dataset.act === "del" && confirm(`Remove teacher assignment for ${item.class_name} (${item.section})?`)) {
          await csApi(`/api/academics/class-teachers/${id}`, { method: "DELETE" });
          aca.classTeachers = aca.classTeachers.filter((x) => x.id !== id);
          showToast("Removed");
          renderAssignClassTeacher(container);
        }
      };
    });
  }

  // ==================== 6. CLASS TIMETABLE (+ CREATE/QUICK GEN) ====================
  function renderClassTimetable(container) {
    if (aca.tt.mode === "create") return renderCreateTimetable(container);
    const clsNames = aca.classes.map((c) => c.name);
    const secNames = aca.sections.map((s) => s.name);
    const byDay = {};
    DAYS.forEach((d) => (byDay[d] = aca.timetables.filter((t) => t.class_name === aca.tt.cls && t.section === aca.tt.section && t.day === d)));

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Class Timetable</h1><p class="page-sub">Academics &rarr; View and manage weekly class schedules.</p></div>
        <button class="btn btn-primary" id="ttAddBtn" type="button">+ Add</button>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:end;">
            <div><label class="field-label">Class *</label><select class="input" id="ttCls">${opts(clsNames, aca.tt.cls)}</select></div>
            <div><label class="field-label">Section *</label><select class="input" id="ttSec">${opts(secNames, aca.tt.section)}</select></div>
            <button class="btn btn-primary" id="ttSearchBtn" type="button">Search</button>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">${esc(aca.tt.cls)} (${esc(aca.tt.section)})</div><button class="btn btn-sm" onclick="window.print()" type="button">Print</button></div>
        <div class="panel-body">${dayGridHtml(byDay, false)}</div>
      </div>`;

    container.querySelector("#ttSearchBtn").onclick = () => {
      aca.tt.cls = container.querySelector("#ttCls").value || aca.tt.cls;
      aca.tt.section = container.querySelector("#ttSec").value || aca.tt.section;
      renderClassTimetable(container);
    };
    container.querySelector("#ttAddBtn").onclick = () => {
      aca.tt.mode = "create";
      loadDraftForDay();
      renderClassTimetable(container);
    };
  }

  function loadDraftForDay() {
    const existing = aca.timetables.filter((t) => t.class_name === aca.tt.cls && t.section === aca.tt.section && t.day === aca.tt.day);
    aca.tt.draft = existing.length
      ? existing.map((x) => ({ subject: x.subject, time_from: x.time_from, time_to: x.time_to, teacher: x.teacher, room_no: x.room_no }))
      : [{ subject: "", time_from: "", time_to: "", teacher: "", room_no: "" }];
  }

  function renderCreateTimetable(container) {
    const clsNames = aca.classes.map((c) => c.name);
    const secNames = aca.sections.map((s) => s.name);
    const grpNames = aca.subjectGroups.filter((g) => !aca.tt.cls || g.class_name === aca.tt.cls).map((g) => g.name);
    const subChoices = aca.subjects.map((s) => (s.code ? `${s.name} (${s.code})` : s.name));

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Add Class Timetable</h1><p class="page-sub">Academics &rarr; Configure periods per day or use quick generator.</p></div>
        <button class="btn" id="ttBackBtn" type="button">&larr; Back to Timetable</button>
      </div>
      <div class="panel" style="margin-bottom:16px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:12px;align-items:end;">
          <div><label class="field-label">Class *</label><select class="input" id="ttcCls">${opts(clsNames, aca.tt.cls)}</select></div>
          <div><label class="field-label">Section *</label><select class="input" id="ttcSec">${opts(secNames, aca.tt.section)}</select></div>
          <div><label class="field-label">Subject Group *</label><select class="input" id="ttcGrp">${opts(grpNames, aca.tt.group || grpNames[0])}</select></div>
          <button class="btn btn-primary" id="ttcLoad" type="button">Search</button>
        </div>
      </div>
      <div class="panel" style="margin-bottom:16px;">
        <div class="panel-head"><div class="panel-title">Select parameter to generate time table quickly</div></div>
        <div class="panel-body" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr auto;gap:12px;align-items:end;">
          <div><label class="field-label">Period Start Time *</label><input class="input" id="qgStart" type="time" value="08:00"/></div>
          <div><label class="field-label">Duration (minute) *</label><input class="input" id="qgDur" type="number" min="10" value="40"/></div>
          <div><label class="field-label">Interval (minute) *</label><input class="input" id="qgInt" type="number" min="0" value="5"/></div>
          <div><label class="field-label">Room No.</label><input class="input" id="qgRoom" value="12"/></div>
          <button class="btn btn-primary" id="qgApply" type="button">Apply</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:8px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${DAYS.map((d) => `<button type="button" class="btn btn-sm ${d === aca.tt.day ? "btn-primary" : ""}" data-tt-day="${d}">${d}</button>`).join("")}
          </div>
          <button class="btn btn-primary btn-sm" id="ttAddRow" type="button">+ Add New</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Time From *</th><th>Time To *</th><th>Teacher</th><th>Room No.</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody id="ttDraftBody">
              ${aca.tt.draft.map((r, i) => `<tr data-idx="${i}">
                <td><select class="input" data-f="subject">${opts(subChoices, r.subject)}</select></td>
                <td><input class="input" data-f="time_from" value="${esc(r.time_from)}" placeholder="08:00 AM"/></td>
                <td><input class="input" data-f="time_to" value="${esc(r.time_to)}" placeholder="08:40 AM"/></td>
                <td><select class="input" data-f="teacher">${opts(aca.teachers, r.teacher)}</select></td>
                <td><input class="input" data-f="room_no" value="${esc(r.room_no)}" style="width:90px;"/></td>
                <td style="text-align:right;"><button class="btn btn-sm" type="button" data-rm="${i}" style="color:#ef4444;">&times;</button></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="panel-body" style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" id="ttSaveDay" type="button">Save ${aca.tt.day}</button>
        </div>
      </div>`;

    container.querySelector("#ttBackBtn").onclick = () => { aca.tt.mode = "view"; renderClassTimetable(container); };
    container.querySelector("#ttcLoad").onclick = () => {
      aca.tt.cls = container.querySelector("#ttcCls").value || aca.tt.cls;
      aca.tt.section = container.querySelector("#ttcSec").value || aca.tt.section;
      aca.tt.group = container.querySelector("#ttcGrp").value || "";
      loadDraftForDay();
      renderCreateTimetable(container);
    };
    container.querySelectorAll("button[data-tt-day]").forEach((b) => {
      b.onclick = () => { aca.tt.day = b.dataset.ttDay; loadDraftForDay(); renderCreateTimetable(container); };
    });
    container.querySelector("#ttAddRow").onclick = () => {
      aca.tt.draft.push({ subject: "", time_from: "", time_to: "", teacher: "", room_no: "" });
      renderCreateTimetable(container);
    };
    container.querySelectorAll("#ttDraftBody tr").forEach((tr) => {
      const idx = Number(tr.dataset.idx);
      tr.querySelectorAll("[data-f]").forEach((el) => {
        el.onchange = el.oninput = () => (aca.tt.draft[idx][el.dataset.f] = el.value);
      });
      tr.querySelector("button[data-rm]").onclick = () => {
        aca.tt.draft.splice(idx, 1);
        renderCreateTimetable(container);
      };
    });
    container.querySelector("#qgApply").onclick = () => {
      const start = container.querySelector("#qgStart").value || "08:00";
      const dur = Math.max(5, Number(container.querySelector("#qgDur").value) || 40);
      const gap = Math.max(0, Number(container.querySelector("#qgInt").value) || 0);
      const room = container.querySelector("#qgRoom").value || "";
      const [sh, sm] = start.split(":").map(Number);
      let mins = sh * 60 + sm;
      const fmtM = (m) => {
        const h24 = Math.floor(m / 60) % 24;
        const mm = String(m % 60).padStart(2, "0");
        const ap = h24 >= 12 ? "PM" : "AM";
        const h12 = String(h24 % 12 || 12).padStart(2, "0");
        return `${h12}:${mm} ${ap}`;
      };
      aca.tt.draft.forEach((r) => {
        r.time_from = fmtM(mins);
        mins += dur;
        r.time_to = fmtM(mins);
        mins += gap;
        if (room && !r.room_no) r.room_no = room;
      });
      renderCreateTimetable(container);
    };
    container.querySelector("#ttSaveDay").onclick = async () => {
      const slots = aca.tt.draft.filter((r) => r.subject && r.time_from && r.time_to);
      try {
        const res = await csApi("/api/academics/timetables", {
          method: "POST",
          body: JSON.stringify({ class_name: aca.tt.cls, section: aca.tt.section, subject_group: aca.tt.group, day: aca.tt.day, slots }),
        });
        aca.timetables = res.timetables || [];
        showToast(`${aca.tt.day} timetable saved`);
      } catch (err) { showToast(err.message); }
    };
  }

  // ==================== 7. TEACHERS TIMETABLE ====================
  function renderTeachersTimetable(container) {
    const byDay = {};
    DAYS.forEach((d) => (byDay[d] = aca.timetables.filter((t) => t.teacher === aca.teacherTt.teacher && t.day === d)));
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Teacher Time Table</h1><p class="page-sub">Academics &rarr; View weekly teaching schedule by teacher.</p></div></div>
      <div class="panel">
        <div class="panel-head" style="justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <label class="field-label" style="margin:0;">Teachers *</label>
            <select class="input" id="tttSel" style="width:260px;">${opts(aca.teachers, aca.teacherTt.teacher)}</select>
            <button class="btn btn-primary btn-sm" id="tttSearch" type="button">Search</button>
          </div>
          <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
        </div>
        <div class="panel-body">${dayGridHtml(byDay, true)}</div>
      </div>`;
    container.querySelector("#tttSearch").onclick = () => {
      aca.teacherTt.teacher = container.querySelector("#tttSel").value || aca.teacherTt.teacher;
      renderTeachersTimetable(container);
    };
  }

  // ==================== 8. PROMOTE STUDENTS ====================
  function renderPromoteStudents(container) {
    const clsNames = aca.classes.map((c) => c.name);
    const secNames = aca.sections.map((s) => s.name);
    const p = aca.promo;
    const list = p.searched ? aca.students.filter((s) => s.class_name === p.cls && s.section === p.section) : [];

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Promote Students</h1><p class="page-sub">Academics &rarr; Promote passing students to the next class/session.</p></div></div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
            <div><label class="field-label">Class *</label><select class="input" id="prCls">${opts(clsNames, p.cls)}</select></div>
            <div><label class="field-label">Section *</label><select class="input" id="prSec">${opts(secNames, p.section)}</select></div>
          </div>
          <div style="font-weight:700;margin-bottom:8px;">Promote Students In Next Session</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:14px;align-items:end;">
            <div><label class="field-label">Promote In Session *</label><select class="input" id="prSess">${opts(["2026-27", "2027-28", "2028-29"], p.targetSession)}</select></div>
            <div><label class="field-label">Target Class *</label><select class="input" id="prTCls">${opts(clsNames, p.targetCls)}</select></div>
            <div><label class="field-label">Target Section *</label><select class="input" id="prTSec">${opts(secNames, p.targetSec)}</select></div>
            <button class="btn btn-primary" id="prSearch" type="button">Search</button>
          </div>
        </div>
      </div>
      ${
        p.searched
          ? `<div class="panel">
              <div class="panel-head">
                <div class="panel-title">Student List (${list.length})</div>
                <button class="btn btn-primary btn-sm" id="prRunBtn" type="button" ${list.length ? "" : "disabled"}>Promote</button>
              </div>
              <div class="table-wrap"><table>
                <thead><tr><th><input type="checkbox" id="prAll" checked/></th><th>Admission No</th><th>Student Name</th><th>Father Name</th><th>Current Result</th><th>Next Session Status</th></tr></thead>
                <tbody>
                  ${list.length ? list.map((s) => `<tr data-sid="${s.id}">
                    <td><input type="checkbox" class="pr-chk" checked/></td>
                    <td class="num">${esc(s.admission_no)}</td>
                    <td><strong>${esc(s.first_name + " " + s.last_name)}</strong></td>
                    <td>${esc(s.father_name || "—")}</td>
                    <td><label><input type="radio" name="res_${s.id}" value="pass" checked/> Pass</label> <label style="margin-left:8px;"><input type="radio" name="res_${s.id}" value="fail"/> Fail</label></td>
                    <td><label><input type="radio" name="nxt_${s.id}" value="continue" checked/> Continue</label> <label style="margin-left:8px;"><input type="radio" name="nxt_${s.id}" value="leave"/> Leave</label></td>
                  </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;padding:24px;">No students in ${esc(p.cls)} (${esc(p.section)})</td></tr>`}
                </tbody>
              </table></div>
            </div>`
          : ""
      }`;

    container.querySelector("#prSearch").onclick = () => {
      p.cls = container.querySelector("#prCls").value;
      p.section = container.querySelector("#prSec").value;
      p.targetSession = container.querySelector("#prSess").value;
      p.targetCls = container.querySelector("#prTCls").value;
      p.targetSec = container.querySelector("#prTSec").value;
      p.searched = true;
      renderPromoteStudents(container);
    };

    const allChk = container.querySelector("#prAll");
    if (allChk) {
      allChk.onchange = () => container.querySelectorAll(".pr-chk").forEach((c) => (c.checked = allChk.checked));
    }

    const runBtn = container.querySelector("#prRunBtn");
    if (runBtn) {
      runBtn.onclick = async () => {
        const selected = [];
        container.querySelectorAll("tr[data-sid]").forEach((tr) => {
          if (!tr.querySelector(".pr-chk")?.checked) return;
          const sid = Number(tr.dataset.sid);
          selected.push({
            id: sid,
            result: tr.querySelector(`input[name="res_${sid}"]:checked`)?.value || "pass",
            next_status: tr.querySelector(`input[name="nxt_${sid}"]:checked`)?.value || "continue",
          });
        });
        if (!selected.length) return showToast("Select at least one student");
        try {
          const res = await csApi("/api/academics/promote", {
            method: "POST",
            body: JSON.stringify({ target_session: p.targetSession, target_class: p.targetCls, target_section: p.targetSec, students: selected }),
          });
          aca.students = res.students || aca.students;
          showToast(`Promoted ${res.promoted}, marked ${res.left} as left`);
          renderPromoteStudents(container);
        } catch (err) { showToast(err.message); }
      };
    }
  }

  // ==================== ROUTER ====================
  window.renderAcademicsView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "sections") return renderSections(container);
    if (viewName === "class") return renderClasses(container);
    if (viewName === "subjects") return renderSubjects(container);
    if (viewName === "subject-group") return renderSubjectGroup(container);
    if (viewName === "assign-class-teacher") return renderAssignClassTeacher(container);
    if (viewName === "class-timetable") return renderClassTimetable(container);
    if (viewName === "teachers-timetable") return renderTeachersTimetable(container);
    if (viewName === "promote-students") return renderPromoteStudents(container);
  };
})();
