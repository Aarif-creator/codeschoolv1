// Calendar & To Do List + Annual Calendar (Holiday Type) — wired to /api/calendar/* and /api/annual-calendar/*
(function () {
  const st = {
    calLoaded: false,
    annLoaded: false,
    events: [],
    holidays: [],
    todos: [],
    holidayTypes: [],
    annualHolidays: [],
    calMode: "month",
    calCursor: new Date(),
    todoPage: 1,
    annFilterType: "",
    editingHolidayType: null,
  };

  const EVENT_COLORS = ["#0ea5e9", "#a855f7", "#64748b", "#ec4899", "#84cc16", "#f59e0b", "#ef4444"];
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pad = (n) => String(n).padStart(2, "0");
  const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  async function ensureCal(force = false) {
    if (st.calLoaded && !force) return;
    const d = await csApi("/api/calendar/bootstrap");
    st.events = d.events || [];
    st.holidays = d.holidays || [];
    st.todos = d.todos || [];
    st.calLoaded = true;
    const badge = document.getElementById("todoCountBadge");
    if (badge) {
      const pending = st.todos.filter((t) => !t.is_completed).length;
      badge.textContent = pending;
      badge.style.display = pending ? "inline-flex" : "none";
    }
  }

  async function ensureAnn(force = false) {
    if (st.annLoaded && !force) return;
    const d = await csApi("/api/annual-calendar/bootstrap");
    st.holidayTypes = d.holidayTypes || [];
    st.annualHolidays = d.holidays || [];
    st.annLoaded = true;
  }

  function openModalBox(title, bodyHtml, wide = false) {
    return window.csOpenModal(title, bodyHtml, wide);
  }

  function closeModalBox() {
    window.csCloseModal();
  }

  function openEventModal(ev = null, defaultDate = null) {
    const startVal = ev ? String(ev.start_at).slice(0, 16).replace(" ", "T") : `${defaultDate || isoDate(new Date())}T09:00`;
    const endVal = ev ? String(ev.end_at).slice(0, 16).replace(" ", "T") : `${defaultDate || isoDate(new Date())}T10:00`;
    const color = ev?.color || EVENT_COLORS[0];
    const type = ev?.event_type || "private";

    const m = openModalBox(ev ? "Edit Event" : "Add New Event", `
      <form id="calEvForm" style="display:grid;gap:12px;">
        <div><label class="field-label">Event Title *</label><input class="field-input" name="title" required value="${esc(ev?.title || "")}" /></div>
        <div><label class="field-label">Event Description</label><textarea class="field-input" name="description" rows="2">${esc(ev?.description || "")}</textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div><label class="field-label">Event From *</label><input class="field-input" type="datetime-local" name="start_at" required value="${esc(startVal)}" /></div>
          <div><label class="field-label">Event To *</label><input class="field-input" type="datetime-local" name="end_at" required value="${esc(endVal)}" /></div>
        </div>
        <div>
          <label class="field-label">Event Color</label>
          <div style="display:flex;gap:10px;margin-top:6px;">
            ${EVENT_COLORS.map((c) => `<button type="button" class="ev-swatch" data-c="${c}" style="width:24px;height:24px;border-radius:50%;background:${c};border:3px solid ${c === color ? "#0f172a" : "transparent"};cursor:pointer;"></button>`).join("")}
          </div>
          <input type="hidden" name="color" value="${esc(color)}" />
        </div>
        <div>
          <label class="field-label">Event Type</label>
          <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:4px;">
            ${[["public", "Public"], ["private", "Private"], ["sameforall", "All Super Admin"], ["protected", "Protected"]].map(([k, lbl]) => `
              <label style="display:flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
                <input type="radio" name="event_type" value="${k}" ${type === k ? "checked" : ""} /> ${lbl}
              </label>`).join("")}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:6px;">
          ${ev ? `<button class="btn" type="button" id="delCalEvBtn" style="color:#dc2626;">Delete</button>` : `<span></span>`}
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    m.querySelectorAll(".ev-swatch").forEach((b) => {
      b.onclick = () => {
        m.querySelector('input[name="color"]').value = b.dataset.c;
        m.querySelectorAll(".ev-swatch").forEach((x) => { x.style.borderColor = x === b ? "#0f172a" : "transparent"; });
      };
    });

    if (ev) {
      m.querySelector("#delCalEvBtn").onclick = async () => {
        await csApi(`/api/calendar/events/${ev.id}`, { method: "DELETE" });
        closeModalBox();
        await ensureCal(true);
        renderCalendarTodo(document.getElementById("view-calendar-todo"));
        if (window.refreshDashboard) window.refreshDashboard();
        showToast("Event deleted");
      };
    }

    m.querySelector("#calEvForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        title: fd.get("title"),
        description: fd.get("description"),
        start_at: fd.get("start_at"),
        end_at: fd.get("end_at"),
        color: fd.get("color"),
        event_type: fd.get("event_type"),
      };
      try {
        if (ev) {
          await csApi(`/api/calendar/events/${ev.id}`, { method: "PUT", body: payload });
          showToast("Event updated");
        } else {
          await csApi("/api/calendar/events", { method: "POST", body: payload });
          showToast("Event added");
        }
        closeModalBox();
        await ensureCal(true);
        renderCalendarTodo(document.getElementById("view-calendar-todo"));
        if (window.refreshDashboard) window.refreshDashboard();
      } catch (err) { showToast(err.message); }
    };
  }

  function openTodoModal(todo = null) {
    const m = openModalBox(todo ? "Edit Task" : "Add Task", `
      <form id="todoForm" style="display:grid;gap:12px;">
        <div><label class="field-label">Task Title *</label><input class="field-input" name="title" required value="${esc(todo?.title || "")}" /></div>
        <div><label class="field-label">Date *</label><input class="field-input" type="date" name="due_date" required value="${esc(todo?.due_date || isoDate(new Date()))}" /></div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);
    m.querySelector("#todoForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = { title: fd.get("title"), due_date: fd.get("due_date") };
      try {
        if (todo) {
          await csApi(`/api/calendar/todos/${todo.id}`, { method: "PUT", body: payload });
          showToast("Task updated");
        } else {
          await csApi("/api/calendar/todos", { method: "POST", body: payload });
          showToast("Task added");
        }
        closeModalBox();
        await ensureCal(true);
        renderCalendarTodo(document.getElementById("view-calendar-todo"));
      } catch (err) { showToast(err.message); }
    };
  }

  function renderCalendarTodo(container) {
    const cur = st.calCursor;
    const year = cur.getFullYear();
    const month = cur.getMonth();
    const monthLabel = cur.toLocaleString("en-US", { month: "long", year: "numeric" });

    // Build month grid cells (Mon..Sun)
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - startOffset);
    const cells = [];
    for (let i = 0; i < 35; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      cells.push(d);
    }

    const itemsForDay = (dStr) => {
      const hols = st.holidays.filter((h) => h.from_date <= dStr && h.to_date >= dStr).map((h) => ({
        kind: "holiday",
        label: h.holiday_type?.name ? `${h.holiday_type.name}: ${h.description}` : h.description,
        color: "#15803d",
      }));
      const evs = st.events.filter((ev) => String(ev.start_at).slice(0, 10) <= dStr && String(ev.end_at).slice(0, 10) >= dStr).map((ev) => ({
        kind: "event",
        id: ev.id,
        label: ev.title,
        color: ev.color || "#0ea5e9",
        raw: ev,
      }));
      return [...hols, ...evs];
    };

    const perPage = 8;
    const totalPages = Math.max(1, Math.ceil(st.todos.length / perPage));
    st.todoPage = Math.min(st.todoPage, totalPages);
    const pageTodos = st.todos.slice((st.todoPage - 1) * perPage, st.todoPage * perPage);
    const todayStr = isoDate(new Date());

    let calBodyHtml = "";
    if (st.calMode === "month") {
      calBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-top:1px solid var(--border);border-left:1px solid var(--border);">
          ${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<div style="padding:8px;font-weight:700;font-size:12.5px;text-align:center;background:var(--surface-2);border-right:1px solid var(--border);border-bottom:1px solid var(--border);">${d}</div>`).join("")}
          ${cells.map((d) => {
            const dStr = isoDate(d);
            const inMonth = d.getMonth() === month;
            const list = itemsForDay(dStr);
            return `
              <div class="cal-cell" data-date="${dStr}" style="min-height:92px;padding:6px;border-right:1px solid var(--border);border-bottom:1px solid var(--border);cursor:pointer;background:${dStr === todayStr ? "rgba(124,58,237,.08)" : inMonth ? "var(--surface)" : "var(--surface-2)"};">
                <div style="font-size:12px;font-weight:700;text-align:right;color:${inMonth ? "var(--ink)" : "var(--muted)"};margin-bottom:4px;">${d.getDate()}</div>
                <div style="display:grid;gap:3px;">
                  ${list.slice(0, 3).map((it) => `
                    <div ${it.id ? `data-ev-id="${it.id}"` : ""} style="font-size:11px;padding:2px 6px;border-radius:4px;color:#fff;background:${esc(it.color)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.label)}</div>`).join("")}
                  ${list.length > 3 ? `<div style="font-size:11px;color:var(--muted);">+${list.length - 3} more</div>` : ""}
                </div>
              </div>`;
          }).join("")}
        </div>`;
    } else {
      const targetDays = st.calMode === "day"
        ? [cur]
        : Array.from({ length: 7 }, (_, i) => {
            const d = new Date(cur);
            const off = (cur.getDay() + 6) % 7;
            d.setDate(cur.getDate() - off + i);
            return d;
          });
      calBodyHtml = `
        <div style="display:grid;gap:10px;">
          ${targetDays.map((d) => {
            const dStr = isoDate(d);
            const list = itemsForDay(dStr);
            return `
              <div class="cal-cell" data-date="${dStr}" style="padding:12px;border:1px solid var(--border);border-radius:10px;cursor:pointer;">
                <div style="font-weight:700;margin-bottom:6px;">${d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</div>
                ${list.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">${list.map((it) => `<span ${it.id ? `data-ev-id="${it.id}"` : ""} style="font-size:12.5px;padding:4px 10px;border-radius:6px;color:#fff;background:${esc(it.color)};">${esc(it.label)}</span>`).join("")}</div>` : `<div style="font-size:13px;color:var(--muted);">No events scheduled</div>`}
              </div>`;
          }).join("")}
        </div>`;
    }

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Calendar &amp; To Do List</h1>
          <p class="page-sub">Manage school events, holidays, and your personal to-do tasks.</p>
        </div>
        <button class="btn btn-primary" type="button" id="addEvBtn">+ Add Event</button>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,2.2fr) minmax(280px,1fr);gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="btn btn-sm" type="button" id="calPrevBtn">&lsaquo;</button>
              <button class="btn btn-sm" type="button" id="calNextBtn">&rsaquo;</button>
              <button class="btn btn-sm btn-primary" type="button" id="calTodayBtn">Today</button>
            </div>
            <div class="panel-title">${esc(monthLabel)}</div>
            <div style="display:flex;gap:4px;">
              ${["month", "week", "day"].map((m) => `<button class="btn btn-sm ${st.calMode === m ? "btn-primary" : ""}" type="button" data-cal-mode="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}
            </div>
          </div>
          <div class="panel-body">${calBodyHtml}</div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">To Do List</div>
            <button class="btn btn-sm btn-primary" type="button" id="addTodoBtn">+</button>
          </div>
          <div class="panel-body" style="padding:0;">
            ${pageTodos.length ? pageTodos.map((t) => `
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border);">
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;flex:1;">
                  <input type="checkbox" class="todo-chk" data-id="${t.id}" ${t.is_completed ? "checked" : ""} style="margin-top:4px;" />
                  <div>
                    <div style="font-weight:600;color:${t.is_completed ? "var(--muted)" : "var(--orange)"};text-decoration:${t.is_completed ? "line-through" : "none"};">${esc(t.title)}</div>
                    <div style="font-size:12px;color:var(--muted);">${esc(t.due_date)}</div>
                  </div>
                </label>
                <div style="display:flex;gap:6px;">
                  ${window.csActionBtn("edit", "Edit", `data-edit-todo="${t.id}"`)}
                  ${window.csActionBtn("del", "Delete", `data-del-todo="${t.id}"`)}
                </div>
              </div>`).join("") : `<div style="padding:24px;text-align:center;color:var(--muted);">No tasks yet. Click + to add one.</div>`}
            ${totalPages > 1 ? `
              <div style="display:flex;justify-content:center;gap:6px;padding:12px;">
                ${Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => `<button class="btn btn-sm ${p === st.todoPage ? "btn-primary" : ""}" type="button" data-todo-pg="${p}">${p}</button>`).join("")}
              </div>` : ""}
          </div>
        </div>
      </div>`;

    container.querySelector("#addEvBtn").onclick = () => openEventModal();
    container.querySelector("#addTodoBtn").onclick = () => openTodoModal();
    container.querySelector("#calTodayBtn").onclick = () => { st.calCursor = new Date(); renderCalendarTodo(container); };
    container.querySelector("#calPrevBtn").onclick = () => {
      st.calCursor = new Date(year, month - (st.calMode === "month" ? 1 : 0), cur.getDate() - (st.calMode === "week" ? 7 : st.calMode === "day" ? 1 : 0));
      renderCalendarTodo(container);
    };
    container.querySelector("#calNextBtn").onclick = () => {
      st.calCursor = new Date(year, month + (st.calMode === "month" ? 1 : 0), cur.getDate() + (st.calMode === "week" ? 7 : st.calMode === "day" ? 1 : 0));
      renderCalendarTodo(container);
    };
    container.querySelectorAll("[data-cal-mode]").forEach((b) => {
      b.onclick = () => { st.calMode = b.dataset.calMode; renderCalendarTodo(container); };
    });
    container.querySelectorAll("[data-ev-id]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const ev = st.events.find((x) => String(x.id) === el.dataset.evId);
        if (ev) openEventModal(ev);
      };
    });
    container.querySelectorAll(".cal-cell").forEach((cell) => {
      cell.onclick = () => openEventModal(null, cell.dataset.date);
    });
    container.querySelectorAll(".todo-chk").forEach((chk) => {
      chk.onchange = async () => {
        await csApi(`/api/calendar/todos/${chk.dataset.id}`, { method: "PUT", body: { is_completed: chk.checked } });
        await ensureCal(true);
        renderCalendarTodo(container);
      };
    });
    container.querySelectorAll("[data-edit-todo]").forEach((b) => {
      b.onclick = () => {
        const t = st.todos.find((x) => String(x.id) === b.dataset.editTodo);
        if (t) openTodoModal(t);
      };
    });
    container.querySelectorAll("[data-del-todo]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/calendar/todos/${b.dataset.delTodo}`, { method: "DELETE" });
        await ensureCal(true);
        renderCalendarTodo(container);
        showToast("Task deleted");
      };
    });
    container.querySelectorAll("[data-todo-pg]").forEach((b) => {
      b.onclick = () => { st.todoPage = Number(b.dataset.todoPg); renderCalendarTodo(container); };
    });
  }

  function openHolidayModal(hol = null) {
    let selectedTypeId = hol?.holiday_type_id || st.holidayTypes[0]?.id || "";
    const m = openModalBox(hol ? "Edit Holiday" : "Add Holiday", `
      <form id="holForm" style="display:grid;gap:14px;">
        <div>
          <label class="field-label">Type *</label>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px;">
            ${st.holidayTypes.map((t) => `<button type="button" class="btn ${String(t.id) === String(selectedTypeId) ? "btn-primary" : ""}" data-ht-pill="${t.id}" style="justify-content:center;">${esc(t.name)}</button>`).join("")}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div><label class="field-label">From Date *</label><input class="field-input" type="date" name="from_date" required value="${esc(hol?.from_date || isoDate(new Date()))}" /></div>
          <div><label class="field-label">To Date *</label><input class="field-input" type="date" name="to_date" required value="${esc(hol?.to_date || isoDate(new Date()))}" /></div>
        </div>
        <div><label class="field-label">Description *</label><textarea class="field-input" name="description" rows="3" required>${esc(hol?.description || "")}</textarea></div>
        <div style="display:flex;align-items:center;gap:10px;">
          <label class="field-label" style="margin:0;">Front Site</label>
          <input type="checkbox" name="front_site" ${hol?.front_site ? "checked" : ""} />
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);

    m.querySelectorAll("[data-ht-pill]").forEach((b) => {
      b.onclick = () => {
        selectedTypeId = b.dataset.htPill;
        m.querySelectorAll("[data-ht-pill]").forEach((x) => x.classList.toggle("btn-primary", x === b));
      };
    });

    m.querySelector("#holForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        holiday_type_id: Number(selectedTypeId),
        from_date: fd.get("from_date"),
        to_date: fd.get("to_date"),
        description: fd.get("description"),
        front_site: fd.get("front_site") === "on",
      };
      try {
        if (hol) {
          await csApi(`/api/annual-calendar/holidays/${hol.id}`, { method: "PUT", body: payload });
          showToast("Holiday updated");
        } else {
          await csApi("/api/annual-calendar/holidays", { method: "POST", body: payload });
          showToast("Holiday added");
        }
        closeModalBox();
        await ensureAnn(true);
        st.calLoaded = false;
        renderAnnualCalendar(document.getElementById("view-annual-calendar"));
        if (window.refreshDashboard) window.refreshDashboard();
      } catch (err) { showToast(err.message); }
    };
  }

  function renderAnnualCalendar(container) {
    const filtered = st.annualHolidays.filter((h) => !st.annFilterType || String(h.holiday_type_id) === String(st.annFilterType));
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Annual Calendar</h1>
          <p class="page-sub">Annual Calendar &rarr; Manage school holidays, vacations, activities, and events.</p>
        </div>
        <button class="btn btn-primary" type="button" id="addHolBtn">+ Add</button>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-body" style="display:flex;gap:12px;align-items:end;flex-wrap:wrap;">
          <div style="min-width:240px;">
            <label class="field-label">Type</label>
            <select class="select-clean" id="annTypeSel" style="width:100%;">
              <option value="">All Types</option>
              ${st.holidayTypes.map((t) => `<option value="${t.id}" ${String(t.id) === String(st.annFilterType) ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-primary" type="button" id="annSearchBtn">Search</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Calendar List</div></div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Created By</th><th>Front Site</th><th>Action</th></tr></thead>
            <tbody>
              ${filtered.length ? filtered.map((h) => `
                <tr>
                  <td>${esc(h.from_date)} To ${esc(h.to_date)}</td>
                  <td><span class="badge">${esc(h.holiday_type?.name || "—")}</span></td>
                  <td>${esc(h.description)}</td>
                  <td>${esc(h.created_by || "—")}</td>
                  <td>${h.front_site ? "Yes" : "No"}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      ${window.csActionBtn("edit", "Edit", `data-edit-hol="${h.id}"`)}
                      ${window.csActionBtn("del", "Delete", `data-del-hol="${h.id}"`)}
                    </div>
                  </td>
                </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted);">No calendar records found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#addHolBtn").onclick = () => openHolidayModal();
    container.querySelector("#annSearchBtn").onclick = () => {
      st.annFilterType = container.querySelector("#annTypeSel").value;
      renderAnnualCalendar(container);
    };
    container.querySelectorAll("[data-edit-hol]").forEach((b) => {
      b.onclick = () => {
        const hol = st.annualHolidays.find((x) => String(x.id) === b.dataset.editHol);
        if (hol) openHolidayModal(hol);
      };
    });
    container.querySelectorAll("[data-del-hol]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/annual-calendar/holidays/${b.dataset.delHol}`, { method: "DELETE" });
        await ensureAnn(true);
        st.calLoaded = false;
        renderAnnualCalendar(container);
        if (window.refreshDashboard) window.refreshDashboard();
        showToast("Holiday deleted");
      };
    });
  }

  function renderHolidayType(container) {
    const ed = st.editingHolidayType;
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Holiday Type</h1>
          <p class="page-sub">Annual Calendar &rarr; Add and manage holiday categories.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Holiday Type" : "Add Holiday Type"}</div></div>
          <form class="panel-body" id="htForm" style="display:grid;gap:12px;">
            <div><label class="field-label">Name *</label><input class="field-input" name="name" required value="${esc(ed?.name || "")}" /></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              ${ed ? `<button class="btn" type="button" id="htCancelBtn">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Holiday Type</div></div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="table">
              <thead><tr><th>Name</th><th>Action</th></tr></thead>
              <tbody>
                ${st.holidayTypes.map((t) => `
                  <tr>
                    <td>${esc(t.name)}</td>
                    <td>
                      ${t.is_system ? `<span style="color:var(--muted);font-size:12px;">System</span>` : `
                        <div style="display:flex;gap:6px;">
                          ${window.csActionBtn("edit", "Edit", `data-edit-ht="${t.id}"`)}
                          ${window.csActionBtn("del", "Delete", `data-del-ht="${t.id}"`)}
                        </div>`}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (ed) container.querySelector("#htCancelBtn").onclick = () => { st.editingHolidayType = null; renderHolidayType(container); };
    container.querySelector("#htForm").onsubmit = async (e) => {
      e.preventDefault();
      const name = new FormData(e.target).get("name");
      try {
        if (ed) {
          await csApi(`/api/annual-calendar/types/${ed.id}`, { method: "PUT", body: { name } });
          st.editingHolidayType = null;
          showToast("Holiday type updated");
        } else {
          await csApi("/api/annual-calendar/types", { method: "POST", body: { name } });
          showToast("Holiday type added");
        }
        await ensureAnn(true);
        renderHolidayType(container);
      } catch (err) { showToast(err.message); }
    };
    container.querySelectorAll("[data-edit-ht]").forEach((b) => {
      b.onclick = () => {
        st.editingHolidayType = st.holidayTypes.find((x) => String(x.id) === b.dataset.editHt) || null;
        renderHolidayType(container);
      };
    });
    container.querySelectorAll("[data-del-ht]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/annual-calendar/types/${b.dataset.delHt}`, { method: "DELETE" });
        await ensureAnn(true);
        renderHolidayType(container);
        showToast("Holiday type deleted");
      };
    });
  }

  window.renderCalendarModuleView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    if (viewName === "calendar-todo") {
      await ensureCal();
      renderCalendarTodo(container);
    } else if (viewName === "annual-calendar") {
      await ensureAnn();
      renderAnnualCalendar(container);
    } else if (viewName === "holiday-type") {
      await ensureAnn();
      renderHolidayType(container);
    }
  };
})();
