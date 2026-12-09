// Lesson Plan Module (Copy Old Lessons, Manage Lesson Plan, Manage Syllabus Status, Lesson, Topic)

const lpState = {
  loaded: false,
  lessons: [],
  syllabi: [],
  classes: [],
  subjectGroups: [],
  subjects: [],
  timetables: [],
  teachers: [],
  sessions: ["2025-26", "2026-27"],
  activeSession: "2026-27",
  weekStart: null,
};

const LP_ICONS = {
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  del: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>`,
  view: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
};

function lpEsc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function lpIconBtn(type, tip, attrs = "") {
  const cls = type === "del" ? "icon-btn danger" : "icon-btn";
  return `<button class="${cls}" type="button" data-tip="${lpEsc(tip)}" ${attrs}>${LP_ICONS[type] || ""}</button>`;
}

async function lpEnsureLoaded(force = false) {
  if (lpState.loaded && !force) return;
  try {
    const data = await csApi("/api/lesson-plan/bootstrap");
    lpState.lessons = data.lessons || [];
    lpState.syllabi = data.syllabi || [];
    lpState.classes = data.classes || [];
    lpState.subjectGroups = data.subjectGroups || [];
    lpState.subjects = data.subjects || [];
    lpState.timetables = data.timetables || [];
    lpState.teachers = data.teachers || [];
    if (Array.isArray(data.sessions) && data.sessions.length) lpState.sessions = data.sessions;
    if (data.activeSession) lpState.activeSession = data.activeSession;
    lpState.loaded = true;
  } catch (err) {
    showToast(err?.message || "Failed to load Lesson Plan data");
  }
}

function lpClassNames() {
  const fromDb = lpState.classes.map((c) => c.name);
  const fromLessons = lpState.lessons.map((l) => l.class_name);
  return [...new Set([...fromDb, ...fromLessons])].filter(Boolean);
}

function lpSectionsFor(className) {
  const cls = lpState.classes.find((c) => c.name === className);
  const fromCls = Array.isArray(cls?.sections) ? cls.sections : [];
  const fromLessons = lpState.lessons.filter((l) => !className || l.class_name === className).map((l) => l.section);
  const list = [...new Set([...fromCls, ...fromLessons])].filter(Boolean);
  return list.length ? list : ["A", "B"];
}

function lpGroupsFor(className) {
  const fromDb = lpState.subjectGroups.filter((g) => !className || g.class_name === className).map((g) => g.name);
  const fromLessons = lpState.lessons.filter((l) => !className || l.class_name === className).map((l) => l.subject_group);
  const list = [...new Set([...fromDb, ...fromLessons])].filter(Boolean);
  return list.length ? list : [className ? `${className} Subject` : "General"];
}

function lpSubjectsFor(groupName) {
  const grp = lpState.subjectGroups.find((g) => g.name === groupName);
  const fromGrp = Array.isArray(grp?.subjects) ? grp.subjects : [];
  const fromDb = lpState.subjects.map((s) => s.name);
  const fromLessons = lpState.lessons.filter((l) => !groupName || l.subject_group === groupName).map((l) => l.subject);
  return [...new Set([...(fromGrp.length ? fromGrp : fromDb), ...fromLessons])].filter(Boolean);
}

function lpOpts(list, selected, placeholder = "Select") {
  return `<option value="">${placeholder}</option>` + list.map((x) => `<option value="${lpEsc(x)}" ${x === selected ? "selected" : ""}>${lpEsc(x)}</option>`).join("");
}

function lpBindCascade(prefix, onChange) {
  const clsEl = document.getElementById(`${prefix}Class`);
  const secEl = document.getElementById(`${prefix}Section`);
  const grpEl = document.getElementById(`${prefix}Group`);
  const subEl = document.getElementById(`${prefix}Subject`);
  if (!clsEl) return;

  clsEl.addEventListener("change", () => {
    const c = clsEl.value;
    if (secEl) secEl.innerHTML = lpOpts(lpSectionsFor(c), "");
    if (grpEl) grpEl.innerHTML = lpOpts(lpGroupsFor(c), "");
    if (subEl) subEl.innerHTML = lpOpts(lpSubjectsFor(grpEl?.value || ""), "");
    if (onChange) onChange();
  });
  if (grpEl && subEl) {
    grpEl.addEventListener("change", () => {
      subEl.innerHTML = lpOpts(lpSubjectsFor(grpEl.value), "");
      if (onChange) onChange();
    });
  }
  if (secEl && onChange) secEl.addEventListener("change", onChange);
  if (subEl && onChange) subEl.addEventListener("change", onChange);
}

// 1. LESSON SCREEN
async function renderLessonView() {
  const root = document.getElementById("view-lesson");
  if (!root) return;
  await lpEnsureLoaded();

  let editing = null;
  let search = "";

  const draw = () => {
    const classes = lpClassNames();
    const selClass = editing?.class_name || "";
    const selSec = editing?.section || "";
    const selGrp = editing?.subject_group || "";
    const selSub = editing?.subject || "";

    const rows = lpState.lessons.filter((l) => {
      if (!search) return true;
      const hay = `${l.class_name} ${l.section} ${l.subject_group} ${l.subject} ${l.name}`.toLowerCase();
      return hay.includes(search.toLowerCase());
    });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Lesson</h1>
          <p class="page-sub">Lesson Plan &rarr; Manage subject lessons per class and section.</p>
        </div>
      </div>

      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><strong>${editing ? "Edit Lesson" : "Add Lesson"}</strong></div>
          <div class="panel-body" style="display:grid;gap:12px;">
            <div>
              <label class="field-label" for="lpLClass">Class <span class="req">*</span></label>
              <select class="field-input" id="lpLClass">${lpOpts(classes, selClass)}</select>
            </div>
            <div>
              <label class="field-label" for="lpLSection">Section <span class="req">*</span></label>
              <select class="field-input" id="lpLSection">${lpOpts(lpSectionsFor(selClass), selSec)}</select>
            </div>
            <div>
              <label class="field-label" for="lpLGroup">Subject Group <span class="req">*</span></label>
              <select class="field-input" id="lpLGroup">${lpOpts(lpGroupsFor(selClass), selGrp)}</select>
            </div>
            <div>
              <label class="field-label" for="lpLSubject">Subject <span class="req">*</span></label>
              <select class="field-input" id="lpLSubject">${lpOpts(lpSubjectsFor(selGrp), selSub)}</select>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
              <label class="field-label" style="margin:0;">Lesson Name <span class="req">*</span></label>
              ${editing ? "" : `<button class="btn btn-sm btn-primary" id="lpLAddMore" type="button">Add More</button>`}
            </div>
            <div id="lpLNamesWrap" style="display:grid;gap:8px;">
              <div style="display:flex;gap:8px;align-items:center;">
                <input class="field-input lp-lesson-name" value="${lpEsc(editing?.name || "")}" placeholder="Enter lesson name" />
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary" id="lpLSaveBtn" type="button">Save</button>
              ${editing ? `<button class="btn" id="lpLCancelBtn" type="button">Cancel</button>` : ""}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <strong>Lesson List</strong>
            <input class="field-input" id="lpLSearch" style="max-width:240px;" placeholder="Search..." value="${lpEsc(search)}" />
          </div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Class</th><th>Section</th><th>Subject Group</th><th>Subject</th><th>Lesson</th><th style="text-align:right;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length ? rows.map((l) => `
                  <tr>
                    <td>${lpEsc(l.class_name)}</td>
                    <td>${lpEsc(l.section)}</td>
                    <td>${lpEsc(l.subject_group)}</td>
                    <td>${lpEsc(l.subject)}</td>
                    <td><strong>${lpEsc(l.name)}</strong></td>
                    <td>
                      <div class="icon-actions">
                        ${lpIconBtn("edit", "Edit", `data-lp-edit="${l.id}"`)}
                        ${lpIconBtn("del", "Delete", `data-lp-del="${l.id}"`)}
                      </div>
                    </td>
                  </tr>
                `).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px;">No lessons found.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    lpBindCascade("lpL");

    document.getElementById("lpLSearch").addEventListener("input", (e) => {
      search = e.target.value;
      draw();
      const inp = document.getElementById("lpLSearch");
      inp.focus();
      inp.setSelectionRange(search.length, search.length);
    });

    const addMoreBtn = document.getElementById("lpLAddMore");
    if (addMoreBtn) {
      addMoreBtn.addEventListener("click", () => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;align-items:center;";
        row.innerHTML = `<input class="field-input lp-lesson-name" placeholder="Enter lesson name" />` + lpIconBtn("del", "Remove", `data-rm-row="1"`);
        row.querySelector("[data-rm-row]").addEventListener("click", () => row.remove());
        document.getElementById("lpLNamesWrap").appendChild(row);
      });
    }

    const cancelBtn = document.getElementById("lpLCancelBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editing = null; draw(); });

    document.getElementById("lpLSaveBtn").addEventListener("click", async () => {
      const payload = {
        class_name: document.getElementById("lpLClass").value,
        section: document.getElementById("lpLSection").value,
        subject_group: document.getElementById("lpLGroup").value,
        subject: document.getElementById("lpLSubject").value,
      };
      const names = [...root.querySelectorAll(".lp-lesson-name")].map((i) => i.value.trim()).filter(Boolean);
      if (!payload.class_name || !payload.section || !payload.subject_group || !payload.subject || !names.length) {
        showToast("Please fill all required fields");
        return;
      }
      try {
        if (editing) {
          const res = await csApi(`/api/lesson-plan/lessons/${editing.id}`, { method: "PUT", body: { ...payload, name: names[0] } });
          const idx = lpState.lessons.findIndex((x) => x.id === editing.id);
          if (idx >= 0) lpState.lessons[idx] = res.lesson;
          editing = null;
          showToast("Lesson updated");
        } else {
          const res = await csApi("/api/lesson-plan/lessons", { method: "POST", body: { ...payload, session: lpState.activeSession, names } });
          lpState.lessons = [...(res.lessons || []), ...lpState.lessons];
          showToast("Lesson saved");
        }
        draw();
      } catch (err) {
        showToast(err?.message || "Failed to save lesson");
      }
    });

    root.querySelectorAll("[data-lp-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editing = lpState.lessons.find((l) => l.id === Number(b.dataset.lpEdit)) || null;
        draw();
      })
    );
    root.querySelectorAll("[data-lp-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this lesson and its topics?")) return;
        const id = Number(b.dataset.lpDel);
        await csApi(`/api/lesson-plan/lessons/${id}`, { method: "DELETE" });
        lpState.lessons = lpState.lessons.filter((l) => l.id !== id);
        showToast("Lesson deleted");
        draw();
      })
    );
  };

  draw();
}

// 2. TOPIC SCREEN
async function renderTopicView() {
  const root = document.getElementById("view-topic");
  if (!root) return;
  await lpEnsureLoaded();

  let editing = null;
  let search = "";

  const draw = () => {
    const classes = lpClassNames();
    const editLesson = editing ? lpState.lessons.find((l) => l.id === editing.lesson_id) : null;
    const selClass = editLesson?.class_name || "";
    const selSec = editLesson?.section || "";
    const selGrp = editLesson?.subject_group || "";
    const selSub = editLesson?.subject || "";

    const matchingLessons = (c, s, g, sub) =>
      lpState.lessons.filter((l) => (!c || l.class_name === c) && (!s || l.section === s) && (!g || l.subject_group === g) && (!sub || l.subject === sub));

    const topicRows = [];
    lpState.lessons.forEach((l) => {
      (l.topics || []).forEach((t) => {
        const row = { ...t, lesson: l };
        if (!search) {
          topicRows.push(row);
        } else {
          const hay = `${l.class_name} ${l.section} ${l.subject_group} ${l.subject} ${l.name} ${t.name}`.toLowerCase();
          if (hay.includes(search.toLowerCase())) topicRows.push(row);
        }
      });
    });

    const lessonOpts = (list, selId) =>
      `<option value="">Select</option>` + list.map((l) => `<option value="${l.id}" ${l.id === selId ? "selected" : ""}>${lpEsc(l.name)}</option>`).join("");

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Topic</h1>
          <p class="page-sub">Lesson Plan &rarr; Manage topics under each lesson.</p>
        </div>
      </div>

      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><strong>${editing ? "Edit Topic" : "Add Topic"}</strong></div>
          <div class="panel-body" style="display:grid;gap:12px;">
            <div>
              <label class="field-label" for="lpTClass">Class <span class="req">*</span></label>
              <select class="field-input" id="lpTClass">${lpOpts(classes, selClass)}</select>
            </div>
            <div>
              <label class="field-label" for="lpTSection">Section <span class="req">*</span></label>
              <select class="field-input" id="lpTSection">${lpOpts(lpSectionsFor(selClass), selSec)}</select>
            </div>
            <div>
              <label class="field-label" for="lpTGroup">Subject Group <span class="req">*</span></label>
              <select class="field-input" id="lpTGroup">${lpOpts(lpGroupsFor(selClass), selGrp)}</select>
            </div>
            <div>
              <label class="field-label" for="lpTSubject">Subject <span class="req">*</span></label>
              <select class="field-input" id="lpTSubject">${lpOpts(lpSubjectsFor(selGrp), selSub)}</select>
            </div>
            <div>
              <label class="field-label" for="lpTLesson">Lesson <span class="req">*</span></label>
              <select class="field-input" id="lpTLesson">${lessonOpts(matchingLessons(selClass, selSec, selGrp, selSub), editing?.lesson_id)}</select>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
              <label class="field-label" style="margin:0;">Topic Name <span class="req">*</span></label>
              ${editing ? "" : `<button class="btn btn-sm btn-primary" id="lpTAddMore" type="button">Add More</button>`}
            </div>
            <div id="lpTNamesWrap" style="display:grid;gap:8px;">
              <input class="field-input lp-topic-name" value="${lpEsc(editing?.name || "")}" placeholder="Enter topic name" />
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary" id="lpTSaveBtn" type="button">Save</button>
              ${editing ? `<button class="btn" id="lpTCancelBtn" type="button">Cancel</button>` : ""}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <strong>Topic List</strong>
            <input class="field-input" id="lpTSearch" style="max-width:240px;" placeholder="Search..." value="${lpEsc(search)}" />
          </div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Class</th><th>Section</th><th>Subject Group</th><th>Subject</th><th>Lesson</th><th>Topic</th><th style="text-align:right;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${topicRows.length ? topicRows.map((r) => `
                  <tr>
                    <td>${lpEsc(r.lesson.class_name)}</td>
                    <td>${lpEsc(r.lesson.section)}</td>
                    <td>${lpEsc(r.lesson.subject_group)}</td>
                    <td>${lpEsc(r.lesson.subject)}</td>
                    <td>${lpEsc(r.lesson.name)}</td>
                    <td><strong>${lpEsc(r.name)}</strong></td>
                    <td>
                      <div class="icon-actions">
                        ${lpIconBtn("edit", "Edit", `data-tp-edit="${r.id}"`)}
                        ${lpIconBtn("del", "Delete", `data-tp-del="${r.id}" data-tp-lesson="${r.lesson.id}"`)}
                      </div>
                    </td>
                  </tr>
                `).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:24px;">No topics found.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const refreshLessonsDropdown = () => {
      const c = document.getElementById("lpTClass").value;
      const s = document.getElementById("lpTSection").value;
      const g = document.getElementById("lpTGroup").value;
      const sub = document.getElementById("lpTSubject").value;
      document.getElementById("lpTLesson").innerHTML = lessonOpts(matchingLessons(c, s, g, sub), null);
    };
    lpBindCascade("lpT", refreshLessonsDropdown);

    document.getElementById("lpTSearch").addEventListener("input", (e) => {
      search = e.target.value;
      draw();
      const inp = document.getElementById("lpTSearch");
      inp.focus();
      inp.setSelectionRange(search.length, search.length);
    });

    const addMoreBtn = document.getElementById("lpTAddMore");
    if (addMoreBtn) {
      addMoreBtn.addEventListener("click", () => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;gap:8px;align-items:center;";
        row.innerHTML = `<input class="field-input lp-topic-name" placeholder="Enter topic name" />` + lpIconBtn("del", "Remove", `data-rm-row="1"`);
        row.querySelector("[data-rm-row]").addEventListener("click", () => row.remove());
        document.getElementById("lpTNamesWrap").appendChild(row);
      });
    }

    const cancelBtn = document.getElementById("lpTCancelBtn");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editing = null; draw(); });

    document.getElementById("lpTSaveBtn").addEventListener("click", async () => {
      const lessonId = Number(document.getElementById("lpTLesson").value);
      const names = [...root.querySelectorAll(".lp-topic-name")].map((i) => i.value.trim()).filter(Boolean);
      if (!lessonId || !names.length) {
        showToast("Select a lesson and enter topic name");
        return;
      }
      try {
        if (editing) {
          const res = await csApi(`/api/lesson-plan/topics/${editing.id}`, { method: "PUT", body: { lesson_id: lessonId, name: names[0] } });
          await lpEnsureLoaded(true);
          editing = null;
          if (res.topic) showToast("Topic updated");
        } else {
          await csApi("/api/lesson-plan/topics", { method: "POST", body: { lesson_id: lessonId, names } });
          await lpEnsureLoaded(true);
          showToast("Topic saved");
        }
        draw();
      } catch (err) {
        showToast(err?.message || "Failed to save topic");
      }
    });

    root.querySelectorAll("[data-tp-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.tpEdit);
        for (const l of lpState.lessons) {
          const t = (l.topics || []).find((x) => x.id === id);
          if (t) { editing = t; break; }
        }
        draw();
      })
    );
    root.querySelectorAll("[data-tp-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this topic?")) return;
        const id = Number(b.dataset.tpDel);
        await csApi(`/api/lesson-plan/topics/${id}`, { method: "DELETE" });
        await lpEnsureLoaded(true);
        showToast("Topic deleted");
        draw();
      })
    );
  };

  draw();
}

// 3. MANAGE SYLLABUS STATUS SCREEN
async function renderSyllabusStatusView() {
  const root = document.getElementById("view-manage-syllabus-status");
  if (!root) return;
  await lpEnsureLoaded();

  let criteria = { class_name: "", section: "", subject_group: "", subject: "" };
  let searched = false;

  const draw = () => {
    const classes = lpClassNames();
    const lessons = searched
      ? lpState.lessons.filter((l) =>
          l.class_name === criteria.class_name &&
          l.section === criteria.section &&
          l.subject_group === criteria.subject_group &&
          l.subject === criteria.subject
        )
      : [];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Manage Syllabus Status</h1>
          <p class="page-sub">Lesson Plan &rarr; Track topic completion status and dates.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><strong>Select Criteria</strong></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;align-items:end;">
            <div>
              <label class="field-label" for="lpSClass">Class <span class="req">*</span></label>
              <select class="field-input" id="lpSClass">${lpOpts(classes, criteria.class_name)}</select>
            </div>
            <div>
              <label class="field-label" for="lpSSection">Section <span class="req">*</span></label>
              <select class="field-input" id="lpSSection">${lpOpts(lpSectionsFor(criteria.class_name), criteria.section)}</select>
            </div>
            <div>
              <label class="field-label" for="lpSGroup">Subject Group <span class="req">*</span></label>
              <select class="field-input" id="lpSGroup">${lpOpts(lpGroupsFor(criteria.class_name), criteria.subject_group)}</select>
            </div>
            <div>
              <label class="field-label" for="lpSSubject">Subject <span class="req">*</span></label>
              <select class="field-input" id="lpSSubject">${lpOpts(lpSubjectsFor(criteria.subject_group), criteria.subject)}</select>
            </div>
            <div><button class="btn btn-primary" id="lpSSearchBtn" type="button">Search</button></div>
          </div>
        </div>
      </div>

      ${searched ? `
        <div class="panel" style="margin-top:16px;">
          <div class="panel-head"><strong>Syllabus Status For: ${lpEsc(criteria.subject)}</strong></div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr><th>#</th><th>Lesson Topic</th><th>Topic Completion Date</th><th>Status</th><th style="text-align:right;">Action</th></tr>
              </thead>
              <tbody>
                ${lessons.length ? lessons.map((l, idx) => {
                  const topicsHtml = (l.topics || []).map((t, ti) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-top:${ti ? "1px solid var(--border)" : "none"};gap:12px;">
                      <span>${idx + 1}.${ti + 1} ${lpEsc(t.name)}</span>
                    </div>
                  `).join("");
                  const datesHtml = (l.topics || []).map((t, ti) => `
                    <div style="padding:6px 0;border-top:${ti ? "1px solid var(--border)" : "none"};">${lpEsc(t.complete_date || "—")}</div>
                  `).join("");
                  const statusHtml = (l.topics || []).map((t, ti) => `
                    <div style="padding:6px 0;border-top:${ti ? "1px solid var(--border)" : "none"};">
                      <span class="badge ${t.status ? "badge-dark" : "badge-muted"}" style="${t.status ? "background:var(--ink);color:var(--surface);" : "background:var(--surface-2);color:var(--muted);"}">${t.status ? "Completed" : "Incomplete"}</span>
                    </div>
                  `).join("");
                  const actHtml = (l.topics || []).map((t, ti) => `
                    <div style="padding:4px 0;border-top:${ti ? "1px solid var(--border)" : "none"};display:flex;justify-content:flex-end;">
                      <label class="switch" title="${t.status ? "Mark Incomplete" : "Mark Completed"}">
                        <input type="checkbox" class="lp-status-toggle" data-topic-id="${t.id}" ${t.status ? "checked" : ""} />
                        <span class="switch-slider"></span>
                      </label>
                    </div>
                  `).join("");

                  return `
                    <tr>
                      <td style="vertical-align:top;">${idx + 1}</td>
                      <td><strong>${lpEsc(l.name)}</strong>${topicsHtml}</td>
                      <td style="vertical-align:bottom;">${datesHtml || "—"}</td>
                      <td style="vertical-align:bottom;">${statusHtml || "—"}</td>
                      <td style="vertical-align:bottom;">${actHtml || ""}</td>
                    </tr>
                  `;
                }).join("") : `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px;">No lessons found for this selection.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      ` : ""}
    `;

    lpBindCascade("lpS");

    document.getElementById("lpSSearchBtn").addEventListener("click", () => {
      criteria = {
        class_name: document.getElementById("lpSClass").value,
        section: document.getElementById("lpSSection").value,
        subject_group: document.getElementById("lpSGroup").value,
        subject: document.getElementById("lpSSubject").value,
      };
      if (!criteria.class_name || !criteria.section || !criteria.subject_group || !criteria.subject) {
        showToast("Select Class, Section, Subject Group, and Subject");
        return;
      }
      searched = true;
      draw();
    });

    root.querySelectorAll(".lp-status-toggle").forEach((cb) =>
      cb.addEventListener("change", async () => {
        const id = Number(cb.dataset.topicId);
        const status = cb.checked;
        let complete_date = null;
        if (status) {
          complete_date = prompt("Completion date (YYYY-MM-DD):", new Date().toISOString().slice(0, 10)) || new Date().toISOString().slice(0, 10);
        }
        const res = await csApi(`/api/lesson-plan/topics/${id}/status`, { method: "POST", body: { status, complete_date } });
        for (const l of lpState.lessons) {
          const t = (l.topics || []).find((x) => x.id === id);
          if (t && res.topic) Object.assign(t, res.topic);
        }
        showToast(status ? "Marked Completed" : "Marked Incomplete");
        draw();
      })
    );
  };

  draw();
}

// 4. MANAGE LESSON PLAN SCREEN (Weekly Teacher Grid + View/Edit Modals + Comments)
function lpMondayOf(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function lpFmt(d) {
  return d.toISOString().slice(0, 10);
}

async function renderManageLessonPlanView() {
  const root = document.getElementById("view-manage-lesson-plan");
  if (!root) return;
  await lpEnsureLoaded();

  if (!lpState.weekStart) lpState.weekStart = lpFmt(lpMondayOf(new Date()));
  const teacherNames = [
    ...new Set([
      ...lpState.teachers.map((t) => `${t.first_name} ${t.last_name}`.trim()),
      ...lpState.timetables.map((t) => t.teacher),
      ...lpState.syllabi.map((s) => s.teacher),
    ].filter(Boolean)),
  ];
  let selectedTeacher = teacherNames[0] || "Shivam Verma";
  let modalMode = null; // { type: 'view'|'edit', syllabus, slot }

  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const draw = () => {
    const start = new Date(`${lpState.weekStart}T00:00:00`);
    const weekDates = DAYS.map((name, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { name, date: lpFmt(d) };
    });
    const endStr = weekDates[6].date;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Manage Lesson Plan</h1>
          <p class="page-sub">Lesson Plan &rarr; Weekly teacher lesson plans, attachments, and comments.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-body">
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between;">
            <div style="display:flex;gap:12px;align-items:end;flex:1;min-width:260px;">
              <div style="flex:1;max-width:340px;">
                <label class="field-label" for="lpMTeacher">Teachers <span class="req">*</span></label>
                <select class="field-input" id="lpMTeacher">${lpOpts(teacherNames, selectedTeacher)}</select>
              </div>
              <button class="btn btn-primary" id="lpMSearchBtn" type="button">Search</button>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <button class="btn btn-sm" id="lpPrevWeek" type="button">&lsaquo;</button>
              <strong>${lpEsc(lpState.weekStart)} To ${lpEsc(endStr)}</strong>
              <button class="btn btn-sm" id="lpNextWeek" type="button">&rsaquo;</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-top:18px;">
            ${weekDates.map((wd) => {
              const daySyllabi = lpState.syllabi.filter((s) => s.teacher === selectedTeacher && s.date === wd.date);
              const daySlots = lpState.timetables.filter((t) => t.teacher === selectedTeacher && t.day === wd.name);

              const cards = [];
              daySyllabi.forEach((s) => {
                cards.push(`
                  <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--surface-2);display:grid;gap:6px;">
                    <div class="icon-actions" style="justify-content:flex-end;">
                      ${lpIconBtn("view", "View", `data-syl-view="${s.id}"`)}
                      ${lpIconBtn("edit", "Edit", `data-syl-edit="${s.id}"`)}
                      ${lpIconBtn("del", "Delete", `data-syl-del="${s.id}"`)}
                    </div>
                    <div style="font-size:12.5px;"><strong>Subject:</strong> ${lpEsc(s.subject)}</div>
                    <div style="font-size:12px;color:var(--muted);">${lpEsc(s.class_name)} (${lpEsc(s.section)}) ${lpEsc(s.time_from || "")} - ${lpEsc(s.time_to || "")}</div>
                    <div style="font-size:12px;color:var(--brand);font-weight:600;">${lpEsc(s.lesson?.name || "")}</div>
                  </div>
                `);
              });

              daySlots.forEach((slot) => {
                const already = daySyllabi.some((s) => s.timetable_id === slot.id || (s.subject === slot.subject && s.class_name === slot.class_name));
                if (!already) {
                  cards.push(`
                    <div style="border:1px dashed var(--border);border-radius:10px;padding:10px;display:grid;gap:6px;">
                      <div class="icon-actions" style="justify-content:flex-end;">
                        ${lpIconBtn("plus", "Add Lesson Plan", `data-slot-add="${slot.id}" data-slot-date="${wd.date}"`)}
                      </div>
                      <div style="font-size:12.5px;"><strong>Subject:</strong> ${lpEsc(slot.subject)}</div>
                      <div style="font-size:12px;color:var(--muted);">Class: ${lpEsc(slot.class_name)}(${lpEsc(slot.section)}) ${lpEsc(slot.time_from)} - ${lpEsc(slot.time_to)}</div>
                      ${slot.room_no ? `<div style="font-size:12px;color:var(--muted);">Room No.: ${lpEsc(slot.room_no)}</div>` : ""}
                    </div>
                  `);
                }
              });

              return `
                <div style="border:1px solid var(--border);border-radius:12px;padding:10px;display:grid;gap:8px;align-content:start;">
                  <div style="border-bottom:1px solid var(--border);padding-bottom:6px;">
                    <div style="font-weight:700;">${wd.name}</div>
                    <div style="font-size:12px;color:var(--muted);">${wd.date}</div>
                  </div>
                  ${cards.length ? cards.join("") : `
                    <div style="display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:12.5px;padding:6px 0;">
                      <span>Not Scheduled</span>
                      ${lpIconBtn("plus", "Add Lesson Plan", `data-empty-date="${wd.date}"`)}
                    </div>
                  `}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      ${modalMode ? lpRenderModal(modalMode) : ""}
    `;

    document.getElementById("lpMSearchBtn").addEventListener("click", () => {
      selectedTeacher = document.getElementById("lpMTeacher").value || selectedTeacher;
      draw();
    });
    document.getElementById("lpPrevWeek").addEventListener("click", () => {
      const d = new Date(`${lpState.weekStart}T00:00:00`);
      d.setDate(d.getDate() - 7);
      lpState.weekStart = lpFmt(d);
      draw();
    });
    document.getElementById("lpNextWeek").addEventListener("click", () => {
      const d = new Date(`${lpState.weekStart}T00:00:00`);
      d.setDate(d.getDate() + 7);
      lpState.weekStart = lpFmt(d);
      draw();
    });

    root.querySelectorAll("[data-syl-view]").forEach((b) =>
      b.addEventListener("click", () => {
        const syllabus = lpState.syllabi.find((s) => s.id === Number(b.dataset.sylView));
        if (syllabus) { modalMode = { type: "view", syllabus }; draw(); }
      })
    );
    root.querySelectorAll("[data-syl-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        const syllabus = lpState.syllabi.find((s) => s.id === Number(b.dataset.sylEdit));
        if (syllabus) { modalMode = { type: "edit", syllabus }; draw(); }
      })
    );
    root.querySelectorAll("[data-syl-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Delete this lesson plan?")) return;
        const id = Number(b.dataset.sylDel);
        await csApi(`/api/lesson-plan/syllabi/${id}`, { method: "DELETE" });
        lpState.syllabi = lpState.syllabi.filter((s) => s.id !== id);
        showToast("Lesson plan deleted");
        draw();
      })
    );
    root.querySelectorAll("[data-slot-add]").forEach((b) =>
      b.addEventListener("click", () => {
        const slot = lpState.timetables.find((t) => t.id === Number(b.dataset.slotAdd));
        modalMode = {
          type: "edit",
          syllabus: {
            timetable_id: slot?.id || null,
            teacher: selectedTeacher,
            class_name: slot?.class_name || lpClassNames()[0] || "Class 1",
            section: slot?.section || "A",
            subject: slot?.subject || "English",
            date: b.dataset.slotDate,
            time_from: slot?.time_from || "08:00 AM",
            time_to: slot?.time_to || "08:45 AM",
          },
        };
        draw();
      })
    );
    root.querySelectorAll("[data-empty-date]").forEach((b) =>
      b.addEventListener("click", () => {
        modalMode = {
          type: "edit",
          syllabus: {
            teacher: selectedTeacher,
            class_name: lpClassNames()[0] || "Class 1",
            section: "A",
            subject: lpSubjectsFor("")[0] || "English",
            date: b.dataset.emptyDate,
            time_from: "08:00 AM",
            time_to: "08:45 AM",
          },
        };
        draw();
      })
    );

    if (modalMode) {
      lpBindModalEvents(modalMode, () => { modalMode = null; draw(); }, draw);
    }
  };

  function lpRenderModal(mode) {
    const s = mode.syllabus || {};
    if (mode.type === "view") {
      const comments = Array.isArray(s.comments) ? s.comments : [];
      return `
        <div class="mega-overlay open" id="lpModalOverlay">
          <div class="mega-card" style="max-width:980px;width:95%;">
            <div class="mega-head" style="background:var(--brand);color:#fff;border-radius:12px 12px 0 0;">
              <strong>Lesson Plan</strong>
              <button class="btn btn-sm" id="lpModalClose" type="button">Close</button>
            </div>
            <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:20px;padding:18px;max-height:75vh;overflow-y:auto;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong>Details</strong>
                  ${lpIconBtn("print", "Print", `id="lpPrintBtn"`)}
                </div>
                <table class="data-table">
                  <tbody>
                    <tr><th>Class</th><td>${lpEsc(s.class_name)} (${lpEsc(s.section)})</td></tr>
                    <tr><th>Subject</th><td>${lpEsc(s.subject)}</td></tr>
                    <tr><th>Date</th><td>${lpEsc(s.date)} ${lpEsc(s.time_from || "")} To ${lpEsc(s.time_to || "")}</td></tr>
                    <tr><th>Lesson</th><td>${lpEsc(s.lesson?.name || "")}</td></tr>
                    <tr><th>Topic</th><td>${lpEsc(s.topic?.name || "")}</td></tr>
                    <tr><th>Sub Topic</th><td>${lpEsc(s.sub_topic || "—")}</td></tr>
                    <tr><th>General Objectives</th><td>${lpEsc(s.general_objectives || "—")}</td></tr>
                    <tr><th>Teaching Method</th><td>${lpEsc(s.teaching_method || "—")}</td></tr>
                    <tr><th>Previous Knowledge</th><td>${lpEsc(s.previous_knowledge || "—")}</td></tr>
                    <tr><th>Comprehensive Questions</th><td>${lpEsc(s.comprehensive_questions || "—")}</td></tr>
                    <tr><th>Presentation</th><td>${lpEsc(s.presentation || "—")}</td></tr>
                    ${s.lecture_youtube_url ? `<tr><th>YouTube URL</th><td><a href="${lpEsc(s.lecture_youtube_url)}" target="_blank" rel="noopener">${lpEsc(s.lecture_youtube_url)}</a></td></tr>` : ""}
                    ${s.attachment_url ? `<tr><th>Attachment</th><td><a href="${lpEsc(s.attachment_url)}" target="_blank" rel="noopener">${lpEsc(s.attachment_name || "Download")}</a></td></tr>` : ""}
                  </tbody>
                </table>
              </div>
              <div style="border-left:1px solid var(--border);padding-left:16px;display:flex;flex-direction:column;gap:12px;">
                <strong>Comments</strong>
                <div style="display:flex;gap:8px;">
                  <input class="field-input" id="lpCommentInp" placeholder="Type your comment" />
                  <button class="btn btn-primary" id="lpCommentSend" type="button">Send</button>
                </div>
                <div style="display:grid;gap:8px;max-height:360px;overflow-y:auto;">
                  ${comments.length ? comments.map((c) => `
                    <div style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;background:var(--surface-2);">
                      <div style="font-size:12px;color:var(--muted);"><strong>${lpEsc(c.author)}</strong> &bull; ${lpEsc(c.created_at)}</div>
                      <div style="font-size:13.5px;margin-top:2px;">${lpEsc(c.message)}</div>
                    </div>
                  `).join("") : `<div style="color:var(--muted);font-size:13px;">No comments yet.</div>`}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const selLessonId = s.lesson_id || lpState.lessons[0]?.id || "";
    const activeLesson = lpState.lessons.find((l) => l.id === Number(selLessonId));
    const topics = activeLesson?.topics || [];

    return `
      <div class="mega-overlay open" id="lpModalOverlay">
        <div class="mega-card" style="max-width:820px;width:95%;">
          <div class="mega-head" style="background:var(--brand);color:#fff;border-radius:12px 12px 0 0;">
            <strong>${s.id ? "Edit Lesson Plan" : "Add Lesson Plan"}</strong>
            <button class="btn btn-sm" id="lpModalClose" type="button">Close</button>
          </div>
          <div style="padding:18px;display:grid;gap:12px;max-height:78vh;overflow-y:auto;">
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
              <div>
                <label class="field-label">Lesson <span class="req">*</span></label>
                <select class="field-input" id="lpFLesson">
                  ${lpState.lessons.map((l) => `<option value="${l.id}" ${l.id === Number(selLessonId) ? "selected" : ""}>${lpEsc(l.name)} (${lpEsc(l.subject)})</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Topic <span class="req">*</span></label>
                <select class="field-input" id="lpFTopic">
                  ${topics.map((t) => `<option value="${t.id}" ${t.id === Number(s.topic_id) ? "selected" : ""}>${lpEsc(t.name)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Sub Topic</label>
                <input class="field-input" id="lpFSubTopic" value="${lpEsc(s.sub_topic || "")}" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
              <div><label class="field-label">Date <span class="req">*</span></label><input class="field-input" id="lpFDate" type="date" value="${lpEsc(s.date || "")}" /></div>
              <div><label class="field-label">Time From</label><input class="field-input" id="lpFTimeFrom" value="${lpEsc(s.time_from || "08:00 AM")}" /></div>
              <div><label class="field-label">Time To</label><input class="field-input" id="lpFTimeTo" value="${lpEsc(s.time_to || "08:45 AM")}" /></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
              <div><label class="field-label">Lecture YouTube URL</label><input class="field-input" id="lpFYoutube" value="${lpEsc(s.lecture_youtube_url || "")}" /></div>
              <div>
                <label class="field-label">Lecture Video</label>
                <input class="field-input" id="lpFVideo" type="file" accept="video/*" />
              </div>
              <div>
                <label class="field-label">Attachment</label>
                <input class="field-input" id="lpFAttach" type="file" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div><label class="field-label">Teaching Method</label><input class="field-input" id="lpFMethod" value="${lpEsc(s.teaching_method || "")}" /></div>
              <div><label class="field-label">General Objectives</label><input class="field-input" id="lpFObj" value="${lpEsc(s.general_objectives || "")}" /></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div><label class="field-label">Previous Knowledge</label><input class="field-input" id="lpFPrev" value="${lpEsc(s.previous_knowledge || "")}" /></div>
              <div><label class="field-label">Comprehensive Questions</label><input class="field-input" id="lpFComp" value="${lpEsc(s.comprehensive_questions || "")}" /></div>
            </div>
            <div>
              <label class="field-label">Presentation</label>
              <textarea class="field-input" id="lpFPres" rows="4">${lpEsc(s.presentation || "")}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="btn btn-primary" id="lpFSaveBtn" type="button">Save</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function lpBindModalEvents(mode, close, redraw) {
    document.getElementById("lpModalClose").addEventListener("click", close);
    document.getElementById("lpModalOverlay").addEventListener("click", (e) => {
      if (e.target.id === "lpModalOverlay") close();
    });

    if (mode.type === "view") {
      document.getElementById("lpPrintBtn").addEventListener("click", () => window.print());
      document.getElementById("lpCommentSend").addEventListener("click", async () => {
        const msg = document.getElementById("lpCommentInp").value.trim();
        if (!msg) return;
        const res = await csApi(`/api/lesson-plan/syllabi/${mode.syllabus.id}/comments`, { method: "POST", body: { message: msg } });
        const idx = lpState.syllabi.findIndex((x) => x.id === mode.syllabus.id);
        if (idx >= 0) lpState.syllabi[idx] = res.syllabus;
        mode.syllabus = res.syllabus;
        redraw();
      });
      return;
    }

    const lessonSel = document.getElementById("lpFLesson");
    lessonSel.addEventListener("change", () => {
      const l = lpState.lessons.find((x) => x.id === Number(lessonSel.value));
      document.getElementById("lpFTopic").innerHTML = (l?.topics || []).map((t) => `<option value="${t.id}">${lpEsc(t.name)}</option>`).join("");
    });

    document.getElementById("lpFSaveBtn").addEventListener("click", async () => {
      const lessonId = Number(lessonSel.value);
      const topicId = Number(document.getElementById("lpFTopic").value);
      const lesson = lpState.lessons.find((x) => x.id === lessonId);
      if (!lessonId || !topicId) {
        showToast("Please create/select a Lesson and Topic first");
        return;
      }

      const uploadFile = async (inputId) => {
        const f = document.getElementById(inputId)?.files?.[0];
        if (!f) return null;
        const fd = new FormData();
        fd.append("file", f);
        return csApi("/api/lesson-plan/upload", { method: "POST", body: fd });
      };

      try {
        const s = mode.syllabus;
        const vidUp = await uploadFile("lpFVideo");
        const attUp = await uploadFile("lpFAttach");
        const body = {
          session: lpState.activeSession,
          timetable_id: s.timetable_id || null,
          teacher: s.teacher || selectedTeacher,
          class_name: lesson?.class_name || s.class_name,
          section: lesson?.section || s.section,
          subject: lesson?.subject || s.subject,
          date: document.getElementById("lpFDate").value,
          time_from: document.getElementById("lpFTimeFrom").value.trim(),
          time_to: document.getElementById("lpFTimeTo").value.trim(),
          lesson_id: lessonId,
          topic_id: topicId,
          sub_topic: document.getElementById("lpFSubTopic").value.trim(),
          teaching_method: document.getElementById("lpFMethod").value.trim(),
          general_objectives: document.getElementById("lpFObj").value.trim(),
          previous_knowledge: document.getElementById("lpFPrev").value.trim(),
          comprehensive_questions: document.getElementById("lpFComp").value.trim(),
          presentation: document.getElementById("lpFPres").value.trim(),
          lecture_youtube_url: document.getElementById("lpFYoutube").value.trim(),
          lecture_video_url: vidUp?.url || s.lecture_video_url || null,
          lecture_video_name: vidUp?.name || s.lecture_video_name || null,
          attachment_url: attUp?.url || s.attachment_url || null,
          attachment_name: attUp?.name || s.attachment_name || null,
        };

        if (s.id) {
          const res = await csApi(`/api/lesson-plan/syllabi/${s.id}`, { method: "PUT", body });
          const idx = lpState.syllabi.findIndex((x) => x.id === s.id);
          if (idx >= 0) lpState.syllabi[idx] = res.syllabus;
          showToast("Lesson plan updated");
        } else {
          const res = await csApi("/api/lesson-plan/syllabi", { method: "POST", body });
          lpState.syllabi.unshift(res.syllabus);
          showToast("Lesson plan saved");
        }
        close();
      } catch (err) {
        showToast(err?.message || "Failed to save lesson plan");
      }
    });
  }

  draw();
}

// 5. COPY OLD LESSONS SCREEN
async function renderCopyOldLessonsView() {
  const root = document.getElementById("view-copy-old-lessons");
  if (!root) return;
  await lpEnsureLoaded();

  let src = { session: lpState.activeSession, class_name: "", section: "", subject_group: "", subject: "" };
  let searched = false;

  const draw = () => {
    const classes = lpClassNames();
    const matched = searched
      ? lpState.lessons.filter((l) =>
          (!src.session || l.session === src.session) &&
          l.class_name === src.class_name &&
          l.section === src.section &&
          l.subject_group === src.subject_group &&
          l.subject === src.subject
        )
      : [];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Copy Old Lessons</h1>
          <p class="page-sub">Lesson Plan &rarr; Copy lessons and topics from a previous session or class.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><strong>Select Old Session Details</strong></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;align-items:end;">
            <div>
              <label class="field-label" for="lpCSess">Session <span class="req">*</span></label>
              <select class="field-input" id="lpCSess">${lpOpts(lpState.sessions, src.session)}</select>
            </div>
            <div>
              <label class="field-label" for="lpCClass">Class <span class="req">*</span></label>
              <select class="field-input" id="lpCClass">${lpOpts(classes, src.class_name)}</select>
            </div>
            <div>
              <label class="field-label" for="lpCSection">Section <span class="req">*</span></label>
              <select class="field-input" id="lpCSection">${lpOpts(lpSectionsFor(src.class_name), src.section)}</select>
            </div>
            <div>
              <label class="field-label" for="lpCGroup">Subject Group <span class="req">*</span></label>
              <select class="field-input" id="lpCGroup">${lpOpts(lpGroupsFor(src.class_name), src.subject_group)}</select>
            </div>
            <div>
              <label class="field-label" for="lpCSubject">Subject <span class="req">*</span></label>
              <select class="field-input" id="lpCSubject">${lpOpts(lpSubjectsFor(src.subject_group), src.subject)}</select>
            </div>
            <div><button class="btn btn-primary" id="lpCSearchBtn" type="button">Search</button></div>
          </div>
        </div>
      </div>

      ${searched ? `
        <div class="panel" style="margin-top:16px;">
          <div class="panel-head"><strong>Syllabus Status For: ${lpEsc(src.subject)}</strong></div>
          <div class="panel-body">
            <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:24px;align-items:start;">
              <div>
                <strong>Lesson &amp; Topics Select Subject</strong>
                <table class="data-table" style="margin-top:10px;">
                  <thead><tr><th>#</th><th>Lesson Topic</th></tr></thead>
                  <tbody>
                    ${matched.length ? matched.map((l, i) => `
                      <tr>
                        <td style="vertical-align:top;">${i + 1}</td>
                        <td>
                          <strong>${lpEsc(l.name)}</strong>
                          <div style="display:grid;gap:4px;margin-top:6px;">
                            ${(l.topics || []).map((t, ti) => `
                              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                                <input type="checkbox" class="lp-copy-topic" value="${t.id}" checked />
                                <span>${i + 1}.${ti + 1} ${lpEsc(t.name)}</span>
                              </label>
                            `).join("")}
                          </div>
                        </td>
                      </tr>
                    `).join("") : `<tr><td colspan="2" style="text-align:center;color:var(--muted);padding:20px;">No lessons found for old criteria.</td></tr>`}
                  </tbody>
                </table>
              </div>

              <div style="display:grid;gap:12px;">
                <strong>Select Subject (Target)</strong>
                <div>
                  <label class="field-label" for="lpTgtClass">Class <span class="req">*</span></label>
                  <select class="field-input" id="lpTgtClass">${lpOpts(classes, "")}</select>
                </div>
                <div>
                  <label class="field-label" for="lpTgtSection">Section <span class="req">*</span></label>
                  <select class="field-input" id="lpTgtSection">${lpOpts(lpSectionsFor(""), "")}</select>
                </div>
                <div>
                  <label class="field-label" for="lpTgtGroup">Subject Group <span class="req">*</span></label>
                  <select class="field-input" id="lpTgtGroup">${lpOpts(lpGroupsFor(""), "")}</select>
                </div>
                <div>
                  <label class="field-label" for="lpTgtSubject">Subject <span class="req">*</span></label>
                  <select class="field-input" id="lpTgtSubject">${lpOpts(lpSubjectsFor(""), "")}</select>
                </div>
                <div style="display:flex;justify-content:flex-end;">
                  <button class="btn btn-primary" id="lpCopySaveBtn" type="button">Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ` : ""}
    `;

    lpBindCascade("lpC");
    if (searched) lpBindCascade("lpTgt");

    document.getElementById("lpCSearchBtn").addEventListener("click", () => {
      src = {
        session: document.getElementById("lpCSess").value,
        class_name: document.getElementById("lpCClass").value,
        section: document.getElementById("lpCSection").value,
        subject_group: document.getElementById("lpCGroup").value,
        subject: document.getElementById("lpCSubject").value,
      };
      if (!src.class_name || !src.section || !src.subject_group || !src.subject) {
        showToast("Select all source criteria");
        return;
      }
      searched = true;
      draw();
    });

    const copyBtn = document.getElementById("lpCopySaveBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const topic_ids = [...root.querySelectorAll(".lp-copy-topic:checked")].map((c) => Number(c.value));
        const target = {
          session: lpState.activeSession,
          class_name: document.getElementById("lpTgtClass").value,
          section: document.getElementById("lpTgtSection").value,
          subject_group: document.getElementById("lpTgtGroup").value,
          subject: document.getElementById("lpTgtSubject").value,
        };
        if (!topic_ids.length || !target.class_name || !target.section || !target.subject_group || !target.subject) {
          showToast("Select at least one topic and all target fields");
          return;
        }
        await csApi("/api/lesson-plan/copy", { method: "POST", body: { ...target, topic_ids } });
        await lpEnsureLoaded(true);
        showToast("Lessons copied successfully");
      });
    }
  };

  draw();
}

window.renderLessonPlanView = function (viewName) {
  if (viewName === "lesson") return renderLessonView();
  if (viewName === "topic") return renderTopicView();
  if (viewName === "manage-syllabus-status") return renderSyllabusStatusView();
  if (viewName === "manage-lesson-plan") return renderManageLessonPlanView();
  if (viewName === "copy-old-lessons") return renderCopyOldLessonsView();
};
