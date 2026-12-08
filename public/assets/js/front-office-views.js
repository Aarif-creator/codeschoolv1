// Front Office (FDO) — All 7 sub-modules wired to Laravel /api/front-office/*
(function () {
  const fdo = {
    loaded: false,
    loading: null,
    lookups: { purpose: [], complaint_type: [], source: [], reference: [] },
    enquiries: [],
    visitors: [],
    calls: [],
    postalDispatch: [],
    postalReceive: [],
    complaints: [],
    setupTab: "purpose",
    editing: { setup: null, call: null, dispatch: null, receive: null, complain: null },
    enquiryFilter: { cls: "", source: "", from: "", to: "", status: "Active" },
    search: {},
  };

  const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];
  const STATUSES = ["Active", "Passive", "Dead", "Won", "Lost"];
  const SETUP_TABS = [
    { key: "purpose", label: "Purpose", field: "Purpose" },
    { key: "complaint_type", label: "Complaint Type", field: "Complaint Type" },
    { key: "source", label: "Source", field: "Source" },
    { key: "reference", label: "Reference", field: "Reference" },
  ];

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
    if (fdo.loaded) return;
    if (!fdo.loading) {
      fdo.loading = csApi("/api/front-office/bootstrap")
        .then((data) => {
          fdo.lookups = data.lookups || fdo.lookups;
          fdo.enquiries = data.enquiries || [];
          fdo.visitors = data.visitors || [];
          fdo.calls = data.calls || [];
          fdo.postalDispatch = data.postalDispatch || [];
          fdo.postalReceive = data.postalReceive || [];
          fdo.complaints = data.complaints || [];
          fdo.loaded = true;
        })
        .catch((err) => {
          fdo.loading = null;
          showToast(err.message || "Failed to load Front Office");
        });
    }
    await fdo.loading;
  }

  async function uploadDoc(file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
    const res = await fetch("/api/front-office/upload", {
      method: "POST",
      credentials: "same-origin",
      headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "File upload failed");
    return data;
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

  function filterRows(rows, q, fields) {
    const term = (q || "").trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) => fields.some((f) => String(r[f] ?? "").toLowerCase().includes(term)));
  }

  function actionBtns(id, { followUp = false, view = false } = {}) {
    return `<div style="display:flex;gap:5px;justify-content:flex-end;">
      ${followUp ? `<button class="btn btn-sm" data-act="followup" data-id="${id}" title="Follow Up" style="padding:4px 8px;">&#9742;</button>` : ""}
      ${view ? `<button class="btn btn-sm" data-act="view" data-id="${id}" title="View" style="padding:4px 8px;">&#9776;</button>` : ""}
      <button class="btn btn-sm" data-act="edit" data-id="${id}" title="Edit" style="padding:4px 8px;">&#9998;</button>
      <button class="btn btn-sm" data-act="del" data-id="${id}" title="Delete" style="padding:4px 8px;color:#ef4444;">&times;</button>
    </div>`;
  }

  function openViewDetails(title, pairs, docUrl, docName) {
    openModal(`
      <div class="modal-head">
        <h3>${esc(title)}</h3>
        <button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 18px;padding:14px 0;">
        ${pairs
          .map(
            ([k, v]) => `<div><div class="panel-sub" style="font-size:12px;">${esc(k)}</div><div style="font-weight:600;margin-top:2px;">${esc(v || "—")}</div></div>`
          )
          .join("")}
        ${
          docUrl
            ? `<div style="grid-column:1/-1;"><div class="panel-sub" style="font-size:12px;">Attachment</div><a href="${esc(docUrl)}" target="_blank" rel="noopener" style="color:var(--brand);font-weight:600;">${esc(docName || "View Document")}</a></div>`
            : ""
        }
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:10px;">
        <button class="btn" type="button" onclick="closeModal()">Close</button>
      </div>
    `);
  }

  // ==================== 1. ADMISSION ENQUIRY ====================
  function renderEnquiry(container) {
    const f = fdo.enquiryFilter;
    const sources = fdo.lookups.source.map((s) => s.name);
    const filtered = fdo.enquiries.filter((e) => {
      if (f.cls && e.cls !== f.cls) return false;
      if (f.source && e.source !== f.source) return false;
      if (f.status && f.status !== "All" && e.status !== f.status) return false;
      if (f.from && (e.enquiry_date || "") < f.from) return false;
      if (f.to && (e.enquiry_date || "") > f.to) return false;
      return true;
    });
    const list = filterRows(filtered, fdo.search.enquiry, ["name", "phone", "source", "cls", "status"]);
    const today = todayIso();

    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Admission Enquiry</h1><p class="page-sub">Front Office &rarr; Track prospective student enquiries and follow-ups.</p></div>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;align-items:end;">
            <div><label class="field-label">Class</label><select class="input" id="fdoEnqCls">${opts(CLASSES, f.cls, "Select")}</select></div>
            <div><label class="field-label">Source</label><select class="input" id="fdoEnqSrc">${opts(sources, f.source, "Select")}</select></div>
            <div><label class="field-label">Enquiry From Date</label><input class="input" type="date" id="fdoEnqFrom" value="${esc(f.from)}"/></div>
            <div><label class="field-label">Enquiry To Date</label><input class="input" type="date" id="fdoEnqTo" value="${esc(f.to)}"/></div>
            <div><label class="field-label">Status</label><select class="input" id="fdoEnqStatus">${opts(["All", ...STATUSES], f.status, "All")}</select></div>
            <div style="display:flex;gap:8px;"><button class="btn btn-primary" id="fdoEnqSearchBtn" type="button">Search</button><button class="btn" id="fdoEnqResetBtn" type="button">Reset</button></div>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Admission Enquiry (${list.length})</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input class="input" id="fdoEnqQ" placeholder="Search..." value="${esc(fdo.search.enquiry || "")}" style="width:200px;"/>
            <button class="btn btn-sm" id="fdoEnqCsv" type="button">CSV</button>
            <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            <button class="btn btn-primary btn-sm" id="fdoEnqAdd" type="button">+ Add</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Phone</th><th>Source</th><th>Enquiry Date</th><th>Last Follow Up Date</th><th>Next Follow Up Date</th><th>Status</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map((e) => {
                        const due = e.status === "Active" && e.next_follow_up_date && e.next_follow_up_date <= today;
                        return `<tr style="${due ? "background:rgba(239,68,68,0.08);" : ""}">
                          <td><strong>${esc(e.name)}</strong>${e.cls ? `<div class="panel-sub" style="font-size:12px;">${esc(e.cls)}</div>` : ""}</td>
                          <td class="num">${esc(e.phone)}</td>
                          <td>${esc(e.source)}</td>
                          <td class="num">${fmtDate(e.enquiry_date)}</td>
                          <td class="num">${fmtDate(e.last_follow_up_date)}</td>
                          <td class="num">${fmtDate(e.next_follow_up_date)}</td>
                          <td><span class="badge ${e.status === "Won" ? "b-paid" : e.status === "Dead" || e.status === "Lost" ? "b-due" : ""}">${esc(e.status)}</span></td>
                          <td>${actionBtns(e.id, { followUp: true })}</td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--muted);">No enquiries found</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#fdoEnqSearchBtn").onclick = () => {
      fdo.enquiryFilter = {
        cls: container.querySelector("#fdoEnqCls").value,
        source: container.querySelector("#fdoEnqSrc").value,
        from: container.querySelector("#fdoEnqFrom").value,
        to: container.querySelector("#fdoEnqTo").value,
        status: container.querySelector("#fdoEnqStatus").value || "All",
      };
      renderEnquiry(container);
    };
    container.querySelector("#fdoEnqResetBtn").onclick = () => {
      fdo.enquiryFilter = { cls: "", source: "", from: "", to: "", status: "Active" };
      fdo.search.enquiry = "";
      renderEnquiry(container);
    };
    container.querySelector("#fdoEnqQ").oninput = (ev) => {
      fdo.search.enquiry = ev.target.value;
      renderEnquiry(container);
    };
    container.querySelector("#fdoEnqCsv").onclick = () =>
      exportCsv(
        "admission-enquiries.csv",
        ["Name", "Phone", "Source", "Class", "Enquiry Date", "Last Follow Up", "Next Follow Up", "Status"],
        list.map((e) => [e.name, e.phone, e.source, e.cls, e.enquiry_date, e.last_follow_up_date, e.next_follow_up_date, e.status])
      );
    container.querySelector("#fdoEnqAdd").onclick = () => openEnquiryModal(null, container);

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = fdo.enquiries.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") return openEnquiryModal(item, container);
        if (btn.dataset.act === "followup") return openFollowUpModal(item, container);
        if (btn.dataset.act === "del" && confirm(`Delete enquiry for ${item.name}?`)) {
          await csApi(`/api/front-office/enquiries/${id}`, { method: "DELETE" });
          fdo.enquiries = fdo.enquiries.filter((x) => x.id !== id);
          showToast("Enquiry deleted");
          renderEnquiry(container);
        }
      };
    });
  }

  function openEnquiryModal(item, container) {
    const sources = fdo.lookups.source.map((s) => s.name);
    const refs = fdo.lookups.reference.map((r) => r.name);
    const d = item || { enquiry_date: todayIso(), no_of_child: 1, status: "Active" };
    openModal(`
      <div class="modal-head"><h3>${item ? "Edit" : "Add"} Admission Enquiry</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="fdoEnqForm" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Name *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
        <div><label class="field-label">Phone *</label><input class="input" name="phone" required value="${esc(d.phone)}"/></div>
        <div><label class="field-label">Email</label><input class="input" type="email" name="email" value="${esc(d.email)}"/></div>
        <div><label class="field-label">Address</label><input class="input" name="address" value="${esc(d.address)}"/></div>
        <div><label class="field-label">Date *</label><input class="input" type="date" name="enquiry_date" required value="${esc(d.enquiry_date)}"/></div>
        <div><label class="field-label">Next Follow Up Date</label><input class="input" type="date" name="next_follow_up_date" value="${esc(d.next_follow_up_date)}"/></div>
        <div><label class="field-label">Source *</label><select class="input" name="source" required>${opts(sources, d.source)}</select></div>
        <div><label class="field-label">Reference</label><select class="input" name="reference">${opts(refs, d.reference)}</select></div>
        <div><label class="field-label">Class</label><select class="input" name="cls">${opts(CLASSES, d.cls)}</select></div>
        <div><label class="field-label">Number Of Child</label><input class="input" type="number" min="1" name="no_of_child" value="${esc(d.no_of_child || 1)}"/></div>
        <div><label class="field-label">Assigned</label><input class="input" name="assigned" value="${esc(d.assigned)}"/></div>
        <div><label class="field-label">Status</label><select class="input" name="status">${opts(STATUSES, d.status || "Active", "Active")}</select></div>
        <div style="grid-column:1/-1;"><label class="field-label">Description</label><textarea class="input" name="description" rows="2">${esc(d.description)}</textarea></div>
        <div style="grid-column:1/-1;"><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);
    document.getElementById("fdoEnqForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      try {
        if (item) {
          const res = await csApi(`/api/front-office/enquiries/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo.enquiries = fdo.enquiries.map((x) => (x.id === item.id ? res.item : x));
          showToast("Enquiry updated");
        } else {
          const res = await csApi("/api/front-office/enquiries", { method: "POST", body: JSON.stringify(payload) });
          fdo.enquiries.unshift(res.item);
          showToast("Enquiry added");
        }
        closeModal();
        renderEnquiry(container);
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  function openFollowUpModal(item, container) {
    const history = Array.isArray(item.follow_ups) ? item.follow_ups : [];
    openModal(`
      <div class="modal-head"><h3>Follow Up Admission Enquiry — ${esc(item.name)}</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;background:var(--bg);border-radius:10px;margin:10px 0;font-size:13px;">
        <div><strong>Phone:</strong> ${esc(item.phone)}</div>
        <div><strong>Source:</strong> ${esc(item.source)}</div>
        <div><strong>Class:</strong> ${esc(item.cls || "—")}</div>
        <div><strong>Status:</strong> ${esc(item.status)}</div>
      </div>
      <form id="fdoFollowForm" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div><label class="field-label">Follow Up Date *</label><input class="input" type="date" name="date" required value="${todayIso()}"/></div>
        <div><label class="field-label">Next Follow Up Date</label><input class="input" type="date" name="next_date" value="${esc(item.next_follow_up_date || "")}"/></div>
        <div style="grid-column:1/-1;"><label class="field-label">Response *</label><textarea class="input" name="response" required rows="2"></textarea></div>
        <div><label class="field-label">Note</label><input class="input" name="note"/></div>
        <div><label class="field-label">Status</label><select class="input" name="status">${opts(STATUSES, item.status, "Active")}</select></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-primary" type="submit">Save Follow Up</button>
        </div>
      </form>
      <div style="margin-top:14px;border-top:1px solid var(--border);padding-top:10px;">
        <strong style="font-size:13px;">Follow Up History (${history.length})</strong>
        <div style="max-height:180px;overflow:auto;margin-top:8px;display:flex;flex-direction:column;gap:8px;">
          ${history.length ? history.map((h) => `<div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;"><div class="panel-sub">${fmtDate(h.date)} ${h.next_date ? "&rarr; Next: " + fmtDate(h.next_date) : ""}</div><div>${esc(h.response)}</div></div>`).join("") : `<div class="panel-sub">No follow-ups recorded yet.</div>`}
        </div>
      </div>`);
    document.getElementById("fdoFollowForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      try {
        const res = await csApi(`/api/front-office/enquiries/${item.id}/follow-up`, { method: "POST", body: JSON.stringify(payload) });
        fdo.enquiries = fdo.enquiries.map((x) => (x.id === item.id ? res.item : x));
        showToast("Follow-up saved");
        closeModal();
        renderEnquiry(container);
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // ==================== 2. VISITOR BOOK ====================
  function renderVisitorBook(container) {
    const list = filterRows(fdo.visitors, fdo.search.visitor, ["purpose", "meeting_with", "visitor_name", "phone", "id_card"]);
    container.innerHTML = `
      <div class="page-head">
        <div><h1 class="page-title">Visitor List</h1><p class="page-sub">Front Office &rarr; Log campus visitors, check-in/out times, and documents.</p></div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Visitor List (${list.length})</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input class="input" id="fdoVisQ" placeholder="Search..." value="${esc(fdo.search.visitor || "")}" style="width:200px;"/>
            <button class="btn btn-sm" id="fdoVisCsv" type="button">CSV</button>
            <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            <button class="btn btn-primary btn-sm" id="fdoVisAdd" type="button">+ Add</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Purpose</th><th>Meeting With</th><th>Visitor Name</th><th>Phone</th><th>ID Card</th><th>No. Of Person</th><th>Date</th><th>In Time</th><th>Out Time</th><th style="text-align:right;">Action</th></tr></thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map(
                        (v) => `<tr>
                          <td>${esc(v.purpose)}</td>
                          <td>${esc(v.meeting_with)}</td>
                          <td><strong>${esc(v.visitor_name)}</strong></td>
                          <td class="num">${esc(v.phone || "—")}</td>
                          <td class="num">${esc(v.id_card || "—")}</td>
                          <td class="num">${esc(v.no_of_person)}</td>
                          <td class="num">${fmtDate(v.date)}</td>
                          <td class="num">${esc(v.in_time || "—")}</td>
                          <td class="num">${esc(v.out_time || "—")}</td>
                          <td>${actionBtns(v.id, { view: true })}</td>
                        </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--muted);">No visitors logged</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelector("#fdoVisQ").oninput = (ev) => {
      fdo.search.visitor = ev.target.value;
      renderVisitorBook(container);
    };
    container.querySelector("#fdoVisCsv").onclick = () =>
      exportCsv(
        "visitors.csv",
        ["Purpose", "Meeting With", "Visitor Name", "Phone", "ID Card", "No. Of Person", "Date", "In Time", "Out Time"],
        list.map((v) => [v.purpose, v.meeting_with, v.visitor_name, v.phone, v.id_card, v.no_of_person, v.date, v.in_time, v.out_time])
      );
    container.querySelector("#fdoVisAdd").onclick = () => openVisitorModal(null, container);

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = fdo.visitors.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "view") {
          return openViewDetails(
            "Visitor Details",
            [
              ["Purpose", item.purpose], ["Meeting With", item.meeting_with],
              ["Visitor Name", item.visitor_name], ["Phone", item.phone],
              ["ID Card", item.id_card], ["Number Of Person", item.no_of_person],
              ["Date", fmtDate(item.date)], ["In / Out Time", `${item.in_time || "—"} / ${item.out_time || "—"}`],
              ["Note", item.note],
            ],
            item.doc_url,
            item.doc_name
          );
        }
        if (btn.dataset.act === "edit") return openVisitorModal(item, container);
        if (btn.dataset.act === "del" && confirm(`Delete visitor ${item.visitor_name}?`)) {
          await csApi(`/api/front-office/visitors/${id}`, { method: "DELETE" });
          fdo.visitors = fdo.visitors.filter((x) => x.id !== id);
          showToast("Visitor deleted");
          renderVisitorBook(container);
        }
      };
    });
  }

  function openVisitorModal(item, container) {
    const purposes = fdo.lookups.purpose.map((p) => p.name);
    const d = item || { date: todayIso(), no_of_person: 1 };
    openModal(`
      <div class="modal-head"><h3>${item ? "Edit" : "Add"} Visitor</h3><button class="btn btn-sm" type="button" onclick="closeModal()">&times;</button></div>
      <form id="fdoVisForm" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding-top:10px;">
        <div><label class="field-label">Purpose *</label><select class="input" name="purpose" required>${opts(purposes, d.purpose)}</select></div>
        <div><label class="field-label">Meeting With *</label><input class="input" name="meeting_with" required placeholder="Staff / Student name" value="${esc(d.meeting_with)}"/></div>
        <div><label class="field-label">Visitor Name *</label><input class="input" name="visitor_name" required value="${esc(d.visitor_name)}"/></div>
        <div><label class="field-label">Phone</label><input class="input" name="phone" value="${esc(d.phone)}"/></div>
        <div><label class="field-label">ID Card</label><input class="input" name="id_card" value="${esc(d.id_card)}"/></div>
        <div><label class="field-label">Number Of Person</label><input class="input" type="number" min="1" name="no_of_person" value="${esc(d.no_of_person || 1)}"/></div>
        <div><label class="field-label">Date *</label><input class="input" type="date" name="date" required value="${esc(d.date)}"/></div>
        <div><label class="field-label">In Time</label><input class="input" name="in_time" placeholder="09:45 AM" value="${esc(d.in_time)}"/></div>
        <div><label class="field-label">Out Time</label><input class="input" name="out_time" placeholder="10:30 AM" value="${esc(d.out_time)}"/></div>
        <div style="grid-column:1/-1;"><label class="field-label">Attach Document ${d.doc_name ? `(${esc(d.doc_name)})` : ""}</label><input class="input" type="file" name="doc_file"/></div>
        <div style="grid-column:1/-1;"><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
        <div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" type="button" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`);
    document.getElementById("fdoVisForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("doc_file");
      fd.delete("doc_file");
      const payload = Object.fromEntries(fd.entries());
      payload.doc_url = d.doc_url || null;
      payload.doc_name = d.doc_name || null;
      try {
        if (file && file.size > 0) {
          const up = await uploadDoc(file);
          payload.doc_url = up.url;
          payload.doc_name = up.name;
        }
        if (item) {
          const res = await csApi(`/api/front-office/visitors/${item.id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo.visitors = fdo.visitors.map((x) => (x.id === item.id ? res.item : x));
          showToast("Visitor updated");
        } else {
          const res = await csApi("/api/front-office/visitors", { method: "POST", body: JSON.stringify(payload) });
          fdo.visitors.unshift(res.item);
          showToast("Visitor added");
        }
        closeModal();
        renderVisitorBook(container);
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  // ==================== 3. PHONE CALL LOG ====================
  function renderPhoneCalls(container) {
    const d = fdo.editing.call || { date: todayIso(), call_type: "Incoming" };
    const list = filterRows(fdo.calls, fdo.search.call, ["name", "phone", "call_type"]);
    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Phone Call Log</h1><p class="page-sub">Front Office &rarr; Record incoming and outgoing calls.</p></div></div>
      <div style="display:grid;grid-template-columns:360px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${fdo.editing.call ? "Edit" : "Add"} Phone Call Log</div></div>
          <form class="panel-body" id="fdoCallForm" style="display:flex;flex-direction:column;gap:10px;">
            <div><label class="field-label">Name</label><input class="input" name="name" value="${esc(d.name)}"/></div>
            <div><label class="field-label">Phone *</label><input class="input" name="phone" required value="${esc(d.phone)}"/></div>
            <div><label class="field-label">Date *</label><input class="input" type="date" name="date" required value="${esc(d.date)}"/></div>
            <div><label class="field-label">Description</label><textarea class="input" name="description" rows="2">${esc(d.description)}</textarea></div>
            <div><label class="field-label">Next Follow Up Date</label><input class="input" type="date" name="next_follow_up_date" value="${esc(d.next_follow_up_date)}"/></div>
            <div><label class="field-label">Call Duration</label><input class="input" name="call_duration" placeholder="e.g. 04:20" value="${esc(d.call_duration)}"/></div>
            <div><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
            <div>
              <label class="field-label">Call Type *</label>
              <div style="display:flex;gap:16px;margin-top:4px;">
                <label><input type="radio" name="call_type" value="Incoming" ${d.call_type !== "Outgoing" ? "checked" : ""}/> Incoming</label>
                <label><input type="radio" name="call_type" value="Outgoing" ${d.call_type === "Outgoing" ? "checked" : ""}/> Outgoing</label>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              ${fdo.editing.call ? `<button class="btn" type="button" id="fdoCallCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Phone Call Log List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="fdoCallQ" placeholder="Search..." value="${esc(fdo.search.call || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="fdoCallCsv" type="button">CSV</button>
              <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Phone</th><th>Date</th><th>Next Follow Up Date</th><th>Call Type</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${list.length ? list.map((c) => `<tr>
                  <td><strong>${esc(c.name || "—")}</strong></td>
                  <td class="num">${esc(c.phone)}</td>
                  <td class="num">${fmtDate(c.date)}</td>
                  <td class="num">${fmtDate(c.next_follow_up_date)}</td>
                  <td><span class="badge ${c.call_type === "Incoming" ? "b-paid" : ""}">${esc(c.call_type)}</span></td>
                  <td>${actionBtns(c.id, { view: true })}</td>
                </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted);">No call logs</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (fdo.editing.call) {
      container.querySelector("#fdoCallCancel").onclick = () => {
        fdo.editing.call = null;
        renderPhoneCalls(container);
      };
    }
    container.querySelector("#fdoCallQ").oninput = (ev) => {
      fdo.search.call = ev.target.value;
      renderPhoneCalls(container);
    };
    container.querySelector("#fdoCallCsv").onclick = () =>
      exportCsv("phone-calls.csv", ["Name", "Phone", "Date", "Next Follow Up", "Call Type", "Duration"], list.map((c) => [c.name, c.phone, c.date, c.next_follow_up_date, c.call_type, c.call_duration]));

    container.querySelector("#fdoCallForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      try {
        if (fdo.editing.call) {
          const id = fdo.editing.call.id;
          const res = await csApi(`/api/front-office/calls/${id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo.calls = fdo.calls.map((x) => (x.id === id ? res.item : x));
          fdo.editing.call = null;
          showToast("Call log updated");
        } else {
          const res = await csApi("/api/front-office/calls", { method: "POST", body: JSON.stringify(payload) });
          fdo.calls.unshift(res.item);
          showToast("Call log added");
        }
        renderPhoneCalls(container);
      } catch (err) {
        showToast(err.message);
      }
    };

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = fdo.calls.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "view") {
          return openViewDetails("Phone Call Details", [
            ["Name", item.name], ["Phone", item.phone], ["Date", fmtDate(item.date)],
            ["Next Follow Up", fmtDate(item.next_follow_up_date)], ["Call Type", item.call_type],
            ["Duration", item.call_duration], ["Description", item.description], ["Note", item.note],
          ]);
        }
        if (btn.dataset.act === "edit") {
          fdo.editing.call = item;
          renderPhoneCalls(container);
        }
        if (btn.dataset.act === "del" && confirm("Delete this call log?")) {
          await csApi(`/api/front-office/calls/${id}`, { method: "DELETE" });
          fdo.calls = fdo.calls.filter((x) => x.id !== id);
          if (fdo.editing.call?.id === id) fdo.editing.call = null;
          showToast("Call log deleted");
          renderPhoneCalls(container);
        }
      };
    });
  }

  // ==================== 4 & 5. POSTAL DISPATCH / RECEIVE ====================
  function renderPostal(container, direction) {
    const isDispatch = direction === "dispatch";
    const key = isDispatch ? "postalDispatch" : "postalReceive";
    const title = isDispatch ? "Postal Dispatch" : "Postal Receive";
    const primaryField = isDispatch ? "to_title" : "from_title";
    const secondaryField = isDispatch ? "from_title" : "to_title";
    const primaryLabel = isDispatch ? "To Title" : "From Title";
    const secondaryLabel = isDispatch ? "From Title" : "To Title";
    const d = fdo.editing[direction] || { date: todayIso() };
    const list = filterRows(fdo[key], fdo.search[direction], ["to_title", "from_title", "reference_no", "address"]);

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">${title}</h1><p class="page-sub">Front Office &rarr; Track ${isDispatch ? "outgoing" : "incoming"} mail &amp; parcels.</p></div></div>
      <div style="display:grid;grid-template-columns:360px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${fdo.editing[direction] ? "Edit" : "Add"} ${title}</div></div>
          <form class="panel-body" id="fdoPostalForm" style="display:flex;flex-direction:column;gap:10px;">
            <div><label class="field-label">${primaryLabel} *</label><input class="input" name="${primaryField}" required value="${esc(d[primaryField])}"/></div>
            <div><label class="field-label">Reference No</label><input class="input" name="reference_no" value="${esc(d.reference_no)}"/></div>
            <div><label class="field-label">Address</label><textarea class="input" name="address" rows="2">${esc(d.address)}</textarea></div>
            <div><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
            <div><label class="field-label">${secondaryLabel}</label><input class="input" name="${secondaryField}" value="${esc(d[secondaryField])}"/></div>
            <div><label class="field-label">Date *</label><input class="input" type="date" name="date" required value="${esc(d.date)}"/></div>
            <div><label class="field-label">Attach Document ${d.doc_name ? `(${esc(d.doc_name)})` : ""}</label><input class="input" type="file" name="doc_file"/></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              ${fdo.editing[direction] ? `<button class="btn" type="button" id="fdoPostalCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">${title} List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="fdoPostalQ" placeholder="Search..." value="${esc(fdo.search[direction] || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="fdoPostalCsv" type="button">CSV</button>
              <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${primaryLabel}</th><th>Reference No</th><th>${secondaryLabel}</th><th>Date</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${list.length ? list.map((p) => `<tr>
                  <td><strong>${esc(p[primaryField])}</strong></td>
                  <td class="num">${esc(p.reference_no || "—")}</td>
                  <td>${esc(p[secondaryField] || "—")}</td>
                  <td class="num">${fmtDate(p.date)}</td>
                  <td>${actionBtns(p.id, { view: true })}</td>
                </tr>`).join("") : `<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--muted);">No records found</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (fdo.editing[direction]) {
      container.querySelector("#fdoPostalCancel").onclick = () => {
        fdo.editing[direction] = null;
        renderPostal(container, direction);
      };
    }
    container.querySelector("#fdoPostalQ").oninput = (ev) => {
      fdo.search[direction] = ev.target.value;
      renderPostal(container, direction);
    };
    container.querySelector("#fdoPostalCsv").onclick = () =>
      exportCsv(`${direction}.csv`, [primaryLabel, "Reference No", secondaryLabel, "Date", "Address"], list.map((p) => [p[primaryField], p.reference_no, p[secondaryField], p.date, p.address]));

    container.querySelector("#fdoPostalForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("doc_file");
      fd.delete("doc_file");
      const payload = Object.fromEntries(fd.entries());
      payload.doc_url = d.doc_url || null;
      payload.doc_name = d.doc_name || null;
      try {
        if (file && file.size > 0) {
          const up = await uploadDoc(file);
          payload.doc_url = up.url;
          payload.doc_name = up.name;
        }
        if (fdo.editing[direction]) {
          const id = fdo.editing[direction].id;
          const res = await csApi(`/api/front-office/postal/${id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo[key] = fdo[key].map((x) => (x.id === id ? res.item : x));
          fdo.editing[direction] = null;
          showToast(`${title} updated`);
        } else {
          const res = await csApi(`/api/front-office/postal/${direction}`, { method: "POST", body: JSON.stringify(payload) });
          fdo[key].unshift(res.item);
          showToast(`${title} added`);
        }
        renderPostal(container, direction);
      } catch (err) {
        showToast(err.message);
      }
    };

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = fdo[key].find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "view") {
          return openViewDetails(`${title} Details`, [
            [primaryLabel, item[primaryField]], [secondaryLabel, item[secondaryField]],
            ["Reference No", item.reference_no], ["Date", fmtDate(item.date)],
            ["Address", item.address], ["Note", item.note],
          ], item.doc_url, item.doc_name);
        }
        if (btn.dataset.act === "edit") {
          fdo.editing[direction] = item;
          renderPostal(container, direction);
        }
        if (btn.dataset.act === "del" && confirm("Delete this postal record?")) {
          await csApi(`/api/front-office/postal/${id}`, { method: "DELETE" });
          fdo[key] = fdo[key].filter((x) => x.id !== id);
          if (fdo.editing[direction]?.id === id) fdo.editing[direction] = null;
          showToast("Record deleted");
          renderPostal(container, direction);
        }
      };
    });
  }

  // ==================== 6. COMPLAIN ====================
  function renderComplain(container) {
    const types = fdo.lookups.complaint_type.map((t) => t.name);
    const sources = fdo.lookups.source.map((s) => s.name);
    const d = fdo.editing.complain || { date: todayIso() };
    const list = filterRows(fdo.complaints, fdo.search.complain, ["complaint_type", "complain_by", "phone", "source"]);

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Complain</h1><p class="page-sub">Front Office &rarr; Log and track parent, student, or staff complaints.</p></div></div>
      <div style="display:grid;grid-template-columns:360px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${fdo.editing.complain ? "Edit" : "Add"} Complain</div></div>
          <form class="panel-body" id="fdoCmpForm" style="display:flex;flex-direction:column;gap:10px;">
            <div><label class="field-label">Complaint Type</label><select class="input" name="complaint_type">${opts(types, d.complaint_type)}</select></div>
            <div><label class="field-label">Source</label><select class="input" name="source">${opts(sources, d.source)}</select></div>
            <div><label class="field-label">Complain By *</label><input class="input" name="complain_by" required value="${esc(d.complain_by)}"/></div>
            <div><label class="field-label">Phone</label><input class="input" name="phone" value="${esc(d.phone)}"/></div>
            <div><label class="field-label">Date *</label><input class="input" type="date" name="date" required value="${esc(d.date)}"/></div>
            <div><label class="field-label">Description</label><textarea class="input" name="description" rows="2">${esc(d.description)}</textarea></div>
            <div><label class="field-label">Action Taken</label><input class="input" name="action_taken" value="${esc(d.action_taken)}"/></div>
            <div><label class="field-label">Assigned</label><input class="input" name="assigned" value="${esc(d.assigned)}"/></div>
            <div><label class="field-label">Note</label><textarea class="input" name="note" rows="2">${esc(d.note)}</textarea></div>
            <div><label class="field-label">Attach Document ${d.doc_name ? `(${esc(d.doc_name)})` : ""}</label><input class="input" type="file" name="doc_file"/></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              ${fdo.editing.complain ? `<button class="btn" type="button" id="fdoCmpCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">Complaint List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="fdoCmpQ" placeholder="Search..." value="${esc(fdo.search.complain || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="fdoCmpCsv" type="button">CSV</button>
              <button class="btn btn-sm" onclick="window.print()" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Complain #</th><th>Complaint Type</th><th>Name</th><th>Phone</th><th>Date</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${list.length ? list.map((c) => `<tr>
                  <td class="num">${c.id}</td>
                  <td>${esc(c.complaint_type || "—")}</td>
                  <td><strong>${esc(c.complain_by)}</strong></td>
                  <td class="num">${esc(c.phone || "—")}</td>
                  <td class="num">${fmtDate(c.date)}</td>
                  <td>${actionBtns(c.id, { view: true })}</td>
                </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--muted);">No complaints logged</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (fdo.editing.complain) {
      container.querySelector("#fdoCmpCancel").onclick = () => {
        fdo.editing.complain = null;
        renderComplain(container);
      };
    }
    container.querySelector("#fdoCmpQ").oninput = (ev) => {
      fdo.search.complain = ev.target.value;
      renderComplain(container);
    };
    container.querySelector("#fdoCmpCsv").onclick = () =>
      exportCsv("complaints.csv", ["Complain #", "Type", "Source", "Name", "Phone", "Date", "Action Taken", "Assigned"], list.map((c) => [c.id, c.complaint_type, c.source, c.complain_by, c.phone, c.date, c.action_taken, c.assigned]));

    container.querySelector("#fdoCmpForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const file = fd.get("doc_file");
      fd.delete("doc_file");
      const payload = Object.fromEntries(fd.entries());
      payload.doc_url = d.doc_url || null;
      payload.doc_name = d.doc_name || null;
      try {
        if (file && file.size > 0) {
          const up = await uploadDoc(file);
          payload.doc_url = up.url;
          payload.doc_name = up.name;
        }
        if (fdo.editing.complain) {
          const id = fdo.editing.complain.id;
          const res = await csApi(`/api/front-office/complaints/${id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo.complaints = fdo.complaints.map((x) => (x.id === id ? res.item : x));
          fdo.editing.complain = null;
          showToast("Complaint updated");
        } else {
          const res = await csApi("/api/front-office/complaints", { method: "POST", body: JSON.stringify(payload) });
          fdo.complaints.unshift(res.item);
          showToast("Complaint added");
        }
        renderComplain(container);
      } catch (err) {
        showToast(err.message);
      }
    };

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = fdo.complaints.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "view") {
          return openViewDetails("Complaint Details", [
            ["Complain #", item.id], ["Complaint Type", item.complaint_type],
            ["Source", item.source], ["Complain By", item.complain_by],
            ["Phone", item.phone], ["Date", fmtDate(item.date)],
            ["Action Taken", item.action_taken], ["Assigned", item.assigned],
            ["Description", item.description], ["Note", item.note],
          ], item.doc_url, item.doc_name);
        }
        if (btn.dataset.act === "edit") {
          fdo.editing.complain = item;
          renderComplain(container);
        }
        if (btn.dataset.act === "del" && confirm(`Delete complaint #${id}?`)) {
          await csApi(`/api/front-office/complaints/${id}`, { method: "DELETE" });
          fdo.complaints = fdo.complaints.filter((x) => x.id !== id);
          if (fdo.editing.complain?.id === id) fdo.editing.complain = null;
          showToast("Complaint deleted");
          renderComplain(container);
        }
      };
    });
  }

  // ==================== 7. SETUP FRONT OFFICE ====================
  function renderSetup(container) {
    const tab = SETUP_TABS.find((t) => t.key === fdo.setupTab) || SETUP_TABS[0];
    const items = fdo.lookups[tab.key] || [];
    const list = filterRows(items, fdo.search.setup, ["name", "description"]);
    const d = fdo.editing.setup || {};

    container.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Setup Front Office</h1><p class="page-sub">Front Office &rarr; Manage Purposes, Complaint Types, Sources, and References.</p></div></div>
      <div style="display:grid;grid-template-columns:200px 320px 1fr;gap:18px;align-items:start;">
        <div class="panel" style="padding:8px;">
          ${SETUP_TABS.map((t) => `<button type="button" data-tab="${t.key}" class="btn" style="width:100%;justify-content:flex-start;margin-bottom:4px;border:none;${t.key === tab.key ? "background:var(--brand-soft);color:var(--brand);font-weight:700;" : "background:transparent;"}">${t.label}</button>`).join("")}
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${fdo.editing.setup ? "Edit" : "Add"} ${tab.field}</div></div>
          <form class="panel-body" id="fdoSetupForm" style="display:flex;flex-direction:column;gap:10px;">
            <div><label class="field-label">${tab.field} *</label><input class="input" name="name" required value="${esc(d.name)}"/></div>
            <div><label class="field-label">Description</label><textarea class="input" name="description" rows="3">${esc(d.description)}</textarea></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${fdo.editing.setup ? `<button class="btn" type="button" id="fdoSetupCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">${tab.field} List (${list.length})</div>
            <div style="display:flex;gap:8px;">
              <input class="input" id="fdoSetupQ" placeholder="Search..." value="${esc(fdo.search.setup || "")}" style="width:180px;"/>
              <button class="btn btn-sm" id="fdoSetupCsv" type="button">CSV</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${tab.field}</th><th>Description</th><th style="text-align:right;">Action</th></tr></thead>
              <tbody>
                ${list.length ? list.map((x) => `<tr>
                  <td><strong>${esc(x.name)}</strong></td>
                  <td>${esc(x.description || "—")}</td>
                  <td>${actionBtns(x.id)}</td>
                </tr>`).join("") : `<tr><td colspan="3" style="text-align:center;padding:24px;color:var(--muted);">No items</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    container.querySelectorAll("button[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        fdo.setupTab = btn.dataset.tab;
        fdo.editing.setup = null;
        fdo.search.setup = "";
        renderSetup(container);
      };
    });
    if (fdo.editing.setup) {
      container.querySelector("#fdoSetupCancel").onclick = () => {
        fdo.editing.setup = null;
        renderSetup(container);
      };
    }
    container.querySelector("#fdoSetupQ").oninput = (ev) => {
      fdo.search.setup = ev.target.value;
      renderSetup(container);
    };
    container.querySelector("#fdoSetupCsv").onclick = () =>
      exportCsv(`${tab.key}.csv`, [tab.field, "Description"], list.map((x) => [x.name, x.description]));

    container.querySelector("#fdoSetupForm").onsubmit = async (ev) => {
      ev.preventDefault();
      const payload = Object.fromEntries(new FormData(ev.target).entries());
      try {
        if (fdo.editing.setup) {
          const id = fdo.editing.setup.id;
          const res = await csApi(`/api/front-office/lookups/${id}`, { method: "PUT", body: JSON.stringify(payload) });
          fdo.lookups[tab.key] = items.map((x) => (x.id === id ? res.item : x));
          fdo.editing.setup = null;
          showToast(`${tab.field} updated`);
        } else {
          const res = await csApi(`/api/front-office/lookups/${tab.key}`, { method: "POST", body: JSON.stringify(payload) });
          fdo.lookups[tab.key].push(res.item);
          showToast(`${tab.field} added`);
        }
        renderSetup(container);
      } catch (err) {
        showToast(err.message);
      }
    };

    container.querySelectorAll("button[data-act]").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const item = items.find((x) => x.id === id);
      if (!item) return;
      btn.onclick = async () => {
        if (btn.dataset.act === "edit") {
          fdo.editing.setup = item;
          renderSetup(container);
        }
        if (btn.dataset.act === "del" && confirm(`Delete "${item.name}"?`)) {
          await csApi(`/api/front-office/lookups/${id}`, { method: "DELETE" });
          fdo.lookups[tab.key] = items.filter((x) => x.id !== id);
          if (fdo.editing.setup?.id === id) fdo.editing.setup = null;
          showToast(`${tab.field} deleted`);
          renderSetup(container);
        }
      };
    });
  }

  // ==================== ROUTER ====================
  window.renderFrontOfficeView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "admission-enquiry") return renderEnquiry(container);
    if (viewName === "visitor-book") return renderVisitorBook(container);
    if (viewName === "phone-call-log") return renderPhoneCalls(container);
    if (viewName === "postal-dispatch") return renderPostal(container, "dispatch");
    if (viewName === "postal-receive") return renderPostal(container, "receive");
    if (viewName === "complain") return renderComplain(container);
    if (viewName === "setup-front-office") return renderSetup(container);
  };
})();
