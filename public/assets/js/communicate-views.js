// Communicate Module (Notice Board, Send Email, Send SMS, Email / SMS Log, Schedule Email SMS Log, Login Credentials Send, Email Template, SMS Template)

const communicateState = {
  loaded: false,
  notices: [],
  emailTemplates: [],
  smsTemplates: [],
  logs: [],
  classes: [],
  roles: [],
  students: [],
  staff: [],
  whatsappActive: false,
};

const COM_ICONS = {
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  del: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  view: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  dl: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
};

function comEsc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function comToday() {
  return new Date().toISOString().slice(0, 10);
}

async function ensureCommunicateBoot(force = false) {
  if (communicateState.loaded && !force) return;
  try {
    const data = await csApi("/api/communicate/bootstrap");
    communicateState.notices = data.notices || [];
    communicateState.emailTemplates = data.emailTemplates || [];
    communicateState.smsTemplates = data.smsTemplates || [];
    communicateState.logs = data.logs || [];
    communicateState.classes = data.classes || [];
    communicateState.roles = data.roles || ["Super Admin", "Admin", "Teacher", "Accountant", "Librarian", "Receptionist"];
    communicateState.students = data.students || [];
    communicateState.staff = data.staff || [];
    communicateState.whatsappActive = !!data.whatsappActive;
    communicateState.loaded = true;
  } catch (e) {
    showToast(e?.message || "Failed to load Communicate data");
  }
}

async function comUploadFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/communicate/upload", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.content || "",
    },
    body: fd,
  });
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

// 1. Notice Board + Compose/Edit Notice
function renderNoticeBoardView() {
  const root = document.getElementById("view-notice-board");
  if (!root) return;
  let mode = "list"; // list | compose
  let editing = null;
  let viewing = null;
  let selectedIds = new Set();
  let uploaded = { url: "", name: "" };

  const roleTargets = ["Student", "Parent", "Admin", "Teacher", "Accountant", "Librarian", "Receptionist", "Super Admin"];

  const draw = () => {
    if (mode === "compose") {
      const n = editing || {
        title: "",
        notice_date: comToday(),
        publish_on: comToday(),
        message: "",
        message_to: ["Super Admin"],
        send_email: false,
        send_sms: false,
        attachment_url: "",
        attachment_name: "",
      };
      if (!uploaded.url && n.attachment_url) {
        uploaded = { url: n.attachment_url, name: n.attachment_name || "Attachment" };
      }

      root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">${editing ? "Edit Notice" : "Compose New Message"}</h1>
            <p class="page-sub">Communicate &rarr; Notice Board &rarr; Post or update school notice.</p>
          </div>
          <button class="btn" id="nbBackBtn" type="button">&larr; Back to Notice Board</button>
        </div>

        <div class="panel">
          <div class="panel-body">
            <div style="display:grid;grid-template-columns:1fr 240px;gap:24px;align-items:start;">
              <div style="display:grid;gap:14px;">
                <div>
                  <label class="field-label" for="nbTitle">Title <span class="req">*</span></label>
                  <input class="field-input" id="nbTitle" value="${comEsc(n.title)}" placeholder="Notice title" />
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                  <div>
                    <label class="field-label" for="nbDate">Notice Date <span class="req">*</span></label>
                    <input class="field-input" id="nbDate" type="date" value="${comEsc(n.notice_date)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nbPub">Publish On <span class="req">*</span></label>
                    <input class="field-input" id="nbPub" type="date" value="${comEsc(n.publish_on)}" />
                  </div>
                </div>
                <div>
                  <label class="field-label" for="nbFile">Attachment</label>
                  <input class="field-input" id="nbFile" type="file" />
                  ${uploaded.name ? `<div style="font-size:12.5px;color:var(--brand);margin-top:4px;">Attached: ${comEsc(uploaded.name)}</div>` : ""}
                </div>
                <div>
                  <label class="field-label" for="nbMsg">Message <span class="req">*</span></label>
                  <textarea class="field-input" id="nbMsg" rows="6" placeholder="Write notice message...">${comEsc(n.message)}</textarea>
                </div>
              </div>

              <div style="display:grid;gap:18px;">
                <div style="border:1px solid var(--border);border-radius:10px;padding:14px;">
                  <div style="font-weight:700;font-size:13.5px;margin-bottom:10px;">Message To</div>
                  <div style="display:grid;gap:8px;">
                    ${roleTargets
                      .map(
                        (r) => `
                      <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
                        <input type="checkbox" class="nb-role-cb" value="${comEsc(r)}" ${(n.message_to || []).includes(r) ? "checked" : ""} />
                        <span>${comEsc(r)}</span>
                      </label>`
                      )
                      .join("")}
                  </div>
                </div>
                <div style="border:1px solid var(--border);border-radius:10px;padding:14px;">
                  <div style="font-weight:700;font-size:13.5px;margin-bottom:10px;">Send By</div>
                  <div style="display:grid;gap:8px;">
                    <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
                      <input type="checkbox" id="nbSendEmail" ${n.send_email ? "checked" : ""} />
                      <span>Email</span>
                    </label>
                    <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
                      <input type="checkbox" id="nbSendSms" ${n.send_sms ? "checked" : ""} />
                      <span>SMS</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;border-top:1px solid var(--border);padding-top:16px;">
              <button class="btn" id="nbCancelBtn" type="button">Cancel</button>
              <button class="btn btn-primary" id="nbSaveBtn" type="button">Send</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById("nbBackBtn").addEventListener("click", () => { mode = "list"; editing = null; uploaded = { url: "", name: "" }; draw(); });
      document.getElementById("nbCancelBtn").addEventListener("click", () => { mode = "list"; editing = null; uploaded = { url: "", name: "" }; draw(); });
      document.getElementById("nbFile").addEventListener("change", async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const res = await comUploadFile(f);
          uploaded = { url: res.url, name: res.name };
          showToast("Attachment uploaded");
          draw();
        } catch (err) {
          showToast(err.message);
        }
      });

      document.getElementById("nbSaveBtn").addEventListener("click", async () => {
        const title = document.getElementById("nbTitle").value.trim();
        const notice_date = document.getElementById("nbDate").value;
        const publish_on = document.getElementById("nbPub").value;
        const message = document.getElementById("nbMsg").value.trim();
        if (!title || !notice_date || !publish_on || !message) {
          showToast("Title, dates, and message are required");
          return;
        }
        const message_to = Array.from(root.querySelectorAll(".nb-role-cb:checked")).map((c) => c.value);
        const payload = {
          title,
          notice_date,
          publish_on,
          message,
          message_to,
          send_email: document.getElementById("nbSendEmail").checked,
          send_sms: document.getElementById("nbSendSms").checked,
          attachment_url: uploaded.url || null,
          attachment_name: uploaded.name || null,
        };
        try {
          if (editing) {
            const res = await csApi(`/api/communicate/notices/${editing.id}`, { method: "PUT", body: payload });
            const idx = communicateState.notices.findIndex((x) => x.id === editing.id);
            if (idx >= 0) communicateState.notices[idx] = res.notice;
            showToast("Notice updated");
          } else {
            const res = await csApi("/api/communicate/notices", { method: "POST", body: payload });
            communicateState.notices.unshift(res.notice);
            showToast("Notice published");
          }
          mode = "list";
          editing = null;
          uploaded = { url: "", name: "" };
          draw();
        } catch (err) {
          showToast(err?.message || "Save failed");
        }
      });
      return;
    }

    const list = communicateState.notices;
    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Notice Board</h1>
          <p class="page-sub">Communicate &rarr; Publish and manage notices for students, parents, and staff.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="nbPostBtn" type="button">+ Post New Message</button>
          <button class="btn" id="nbBulkDelBtn" type="button" ${selectedIds.size ? "" : "disabled"}>Delete Notice Board</button>
        </div>
      </div>

      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:36px;"><input type="checkbox" id="nbSelAll" ${list.length && selectedIds.size === list.length ? "checked" : ""} /></th>
                <th>Notice Title</th>
                <th>Notice Date</th>
                <th>Publish On</th>
                <th>Message To</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length
                  ? list
                      .map(
                        (n) => `
                <tr>
                  <td><input type="checkbox" class="nb-sel" data-id="${n.id}" ${selectedIds.has(n.id) ? "checked" : ""} /></td>
                  <td><a href="#" data-nb-view="${n.id}" style="color:var(--brand);font-weight:600;text-decoration:none;">${comEsc(n.title)}</a></td>
                  <td class="num">${comEsc(n.notice_date)}</td>
                  <td class="num">${comEsc(n.publish_on)}</td>
                  <td>${(n.message_to || []).map((r) => `<span class="badge b-paid" style="margin-right:4px;">${comEsc(r)}</span>`).join("") || "—"}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    <button class="icon-btn" type="button" data-nb-edit="${n.id}" title="Edit">${COM_ICONS.edit}</button>
                    <button class="icon-btn" type="button" data-nb-del="${n.id}" title="Delete">${COM_ICONS.del}</button>
                  </td>
                </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);padding:28px;">No notices posted yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      ${
        viewing
          ? `<div class="mega-overlay open" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:560px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>${comEsc(viewing.title)}</strong>
                  <button type="button" id="nbCloseView" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:12px;font-size:13.5px;">
                  <div style="display:flex;gap:16px;color:var(--ink-muted);">
                    <span>Notice Date: <strong>${comEsc(viewing.notice_date)}</strong></span>
                    <span>Publish On: <strong>${comEsc(viewing.publish_on)}</strong></span>
                  </div>
                  <div style="padding:12px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);line-height:1.55;">${comEsc(viewing.message)}</div>
                  <div><strong>Message To:</strong> ${(viewing.message_to || []).join(", ") || "—"}</div>
                  ${viewing.attachment_url ? `<div><a href="${comEsc(viewing.attachment_url)}" target="_blank" class="btn btn-sm">Download Attachment (${comEsc(viewing.attachment_name || "file")})</a></div>` : ""}
                </div>
              </div>
            </div>`
          : ""
      }
    `;

    document.getElementById("nbPostBtn").addEventListener("click", () => {
      editing = null;
      uploaded = { url: "", name: "" };
      mode = "compose";
      draw();
    });

    document.getElementById("nbSelAll")?.addEventListener("change", (e) => {
      if (e.target.checked) list.forEach((n) => selectedIds.add(n.id));
      else selectedIds.clear();
      draw();
    });

    root.querySelectorAll(".nb-sel").forEach((cb) =>
      cb.addEventListener("change", () => {
        const id = Number(cb.dataset.id);
        if (cb.checked) selectedIds.add(id);
        else selectedIds.delete(id);
        document.getElementById("nbBulkDelBtn").disabled = selectedIds.size === 0;
      })
    );

    document.getElementById("nbBulkDelBtn").addEventListener("click", async () => {
      if (!selectedIds.size) return;
      await csApi("/api/communicate/notices/bulk-delete", { method: "POST", body: { ids: Array.from(selectedIds) } });
      communicateState.notices = communicateState.notices.filter((n) => !selectedIds.has(n.id));
      selectedIds.clear();
      showToast("Selected notices deleted");
      draw();
    });

    root.querySelectorAll("[data-nb-view]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        viewing = list.find((n) => n.id === Number(a.dataset.nbView)) || null;
        draw();
      })
    );
    document.getElementById("nbCloseView")?.addEventListener("click", () => { viewing = null; draw(); });

    root.querySelectorAll("[data-nb-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editing = list.find((n) => n.id === Number(b.dataset.nbEdit)) || null;
        uploaded = { url: "", name: "" };
        mode = "compose";
        draw();
      })
    );

    root.querySelectorAll("[data-nb-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.nbDel);
        await csApi(`/api/communicate/notices/${id}`, { method: "DELETE" });
        communicateState.notices = communicateState.notices.filter((n) => n.id !== id);
        selectedIds.delete(id);
        showToast("Notice deleted");
        draw();
      })
    );
  };

  ensureCommunicateBoot().then(draw);
}

// 2 & 3. Send Email / Send SMS (shared helper with Group / Individual / Class / Today's Birthday tabs)
function renderComposeChannelView(modeType) {
  const isEmail = modeType === "email";
  const root = document.getElementById(isEmail ? "view-send-email" : "view-send-sms");
  if (!root) return;

  let tab = "group"; // group | individual | class | birthday
  let sendMode = "now";
  let uploaded = { url: "", name: "" };

  const groupOptions = ["Students", "Guardians", "Admin", "Teacher", "Accountant", "Librarian", "Receptionist"];

  const draw = () => {
    const templates = isEmail ? communicateState.emailTemplates : communicateState.smsTemplates;
    const classes = communicateState.classes;
    const todayMd = comToday().slice(5);
    const birthdayStudents = communicateState.students.filter((s) => (s.dob || "").slice(5) === todayMd);

    const targetPane = () => {
      if (tab === "group") {
        return `<div style="display:grid;gap:8px;">
          ${groupOptions
            .map(
              (g) => `<label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
                <input type="checkbox" class="com-rec-cb" value="${comEsc(g)}" /><span>${comEsc(g)}</span>
              </label>`
            )
            .join("")}
        </div>`;
      }
      if (tab === "class") {
        return `<div style="display:grid;gap:8px;">
          <div>
            <label class="field-label" for="comClassSel">Class</label>
            <select class="field-input" id="comClassSel">
              <option value="">Select Class</option>
              ${classes.map((c) => `<option value="${comEsc(c.name)}">${comEsc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div id="comSectionBox" style="display:grid;gap:6px;margin-top:6px;"></div>
        </div>`;
      }
      if (tab === "individual") {
        return `<div style="display:grid;gap:8px;">
          <input class="field-input" id="comIndSearch" type="search" placeholder="Search student or staff..." />
          <div id="comIndList" style="max-height:220px;overflow:auto;display:grid;gap:6px;font-size:13px;">
            ${communicateState.students
              .slice(0, 30)
              .map(
                (s) => `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                  <input type="checkbox" class="com-rec-cb" value="${comEsc(s.first_name + " " + (s.last_name || "") + " (" + s.admission_no + ")")}" />
                  <span>${comEsc(s.first_name)} ${comEsc(s.last_name || "")} <small style="color:var(--ink-muted);">(${comEsc(s.class_name)}-${comEsc(s.section)})</small></span>
                </label>`
              )
              .join("")}
          </div>
        </div>`;
      }
      return `<div style="font-size:13px;display:grid;gap:8px;">
        ${
          birthdayStudents.length
            ? birthdayStudents
                .map(
                  (s) => `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                    <input type="checkbox" class="com-rec-cb" value="${comEsc(s.first_name + " " + (s.last_name || ""))}" checked />
                    <span>${comEsc(s.first_name)} ${comEsc(s.last_name || "")} (${comEsc(s.class_name)})</span>
                  </label>`
                )
                .join("")
            : `<div style="color:var(--ink-muted);">No birthdays today (${comToday()}).</div>`
        }
      </div>`;
    };

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${isEmail ? "Send Email" : "Send SMS"}</h1>
          <p class="page-sub">Communicate &rarr; Compose and send or schedule ${isEmail ? "emails" : "SMS / Mobile App / WhatsApp messages"}.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;">
          ${[
            ["group", "Group"],
            ["individual", "Individual"],
            ["class", "Class"],
            ["birthday", "Today's Birthday"],
          ]
            .map(
              ([k, lbl]) => `<button class="btn ${tab === k ? "btn-primary" : ""}" type="button" data-com-tab="${k}">${lbl}</button>`
            )
            .join("")}
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 290px;gap:24px;align-items:start;">
            <div style="display:grid;gap:14px;">
              <div>
                <label class="field-label" for="comTplSel">${isEmail ? "Email Template" : "SMS Template"}</label>
                <select class="field-input" id="comTplSel">
                  <option value="">Select</option>
                  ${templates.map((t) => `<option value="${t.id}">${comEsc(t.title)}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label" for="comTitle">Title <span class="req">*</span></label>
                <input class="field-input" id="comTitle" placeholder="Message title" />
              </div>
              ${
                isEmail
                  ? `<div>
                      <label class="field-label" for="comFile">Attachment</label>
                      <input class="field-input" id="comFile" type="file" />
                      ${uploaded.name ? `<div style="font-size:12.5px;color:var(--brand);margin-top:4px;">Attached: ${comEsc(uploaded.name)}</div>` : ""}
                    </div>`
                  : `<div style="display:grid;gap:12px;">
                      <div>
                        <label class="field-label">Send Through <span class="req">*</span></label>
                        <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13.5px;">
                          <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="comSmsChan" value="sms" checked /> SMS</label>
                          <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="comSmsChan" value="mobile_app" /> Mobile App</label>
                          <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="comSmsChan" value="whatsapp" /> WhatsApp ${communicateState.whatsappActive ? "" : "<small style='color:var(--ink-muted)'>(gateway off)</small>"}</label>
                        </div>
                      </div>
                      <div>
                        <label class="field-label" for="comSmsTplId">SMS / WhatsApp Template ID</label>
                        <input class="field-input" id="comSmsTplId" placeholder="Optional gateway template ID" />
                      </div>
                    </div>`
              }
              <div>
                <label class="field-label" for="comMsg">Message <span class="req">*</span></label>
                <textarea class="field-input" id="comMsg" rows="6" placeholder="Write your message..."></textarea>
                ${!isEmail ? `<div id="comCharCnt" style="text-align:right;font-size:12px;color:var(--ink-muted);margin-top:4px;">Character Count: 0</div>` : ""}
              </div>
            </div>

            <div style="border:1px solid var(--border);border-radius:10px;padding:16px;background:var(--surface-2);">
              <div style="font-weight:700;font-size:14px;margin-bottom:12px;">Message To <span class="req">*</span></div>
              ${targetPane()}
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;align-items:center;gap:14px;flex-wrap:wrap;margin-top:18px;border-top:1px solid var(--border);padding-top:16px;">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
              <input type="radio" name="comSendMode" value="now" ${sendMode === "now" ? "checked" : ""} /> Send Now
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;">
              <input type="radio" name="comSendMode" value="schedule" ${sendMode === "schedule" ? "checked" : ""} /> Schedule
            </label>
            ${sendMode === "schedule" ? `<input class="field-input" id="comSchedDt" type="datetime-local" style="width:210px;" />` : ""}
            <button class="btn btn-primary" id="comSubmitBtn" type="button">Submit</button>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-com-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        tab = b.dataset.comTab;
        draw();
      })
    );

    document.getElementById("comTplSel").addEventListener("change", (e) => {
      const tpl = templates.find((t) => t.id === Number(e.target.value));
      if (tpl) {
        document.getElementById("comTitle").value = tpl.title;
        document.getElementById("comMsg").value = tpl.message;
        const cnt = document.getElementById("comCharCnt");
        if (cnt) cnt.textContent = `Character Count: ${tpl.message.length}`;
      }
    });

    document.getElementById("comMsg").addEventListener("input", (e) => {
      const cnt = document.getElementById("comCharCnt");
      if (cnt) cnt.textContent = `Character Count: ${e.target.value.length}`;
    });

    document.getElementById("comClassSel")?.addEventListener("change", (e) => {
      const cls = classes.find((c) => c.name === e.target.value);
      const box = document.getElementById("comSectionBox");
      if (!box) return;
      const secs = Array.isArray(cls?.sections) && cls.sections.length ? cls.sections : ["A", "B"];
      box.innerHTML = cls
        ? secs
            .map(
              (sec) => `<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                <input type="checkbox" class="com-rec-cb" value="${comEsc(cls.name + " - " + sec)}" checked /><span>${comEsc(cls.name)} (${comEsc(sec)})</span>
              </label>`
            )
            .join("")
        : "";
    });

    document.getElementById("comIndSearch")?.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      root.querySelectorAll("#comIndList label").forEach((lbl) => {
        lbl.style.display = lbl.textContent.toLowerCase().includes(q) ? "flex" : "none";
      });
    });

    document.getElementById("comFile")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const res = await comUploadFile(f);
        uploaded = { url: res.url, name: res.name };
        showToast("Attachment uploaded");
      } catch (err) {
        showToast(err.message);
      }
    });

    root.querySelectorAll('input[name="comSendMode"]').forEach((r) =>
      r.addEventListener("change", () => {
        sendMode = r.value;
        draw();
      })
    );

    document.getElementById("comSubmitBtn").addEventListener("click", async () => {
      const title = document.getElementById("comTitle").value.trim();
      const message = document.getElementById("comMsg").value.trim();
      const recipients = Array.from(root.querySelectorAll(".com-rec-cb:checked")).map((c) => c.value);
      if (!title || !message) {
        showToast("Title and Message are required");
        return;
      }
      if (!recipients.length) {
        showToast("Select at least one recipient");
        return;
      }
      const channel = isEmail ? "email" : document.querySelector('input[name="comSmsChan"]:checked')?.value || "sms";
      const schedule_date = sendMode === "schedule" ? document.getElementById("comSchedDt")?.value?.replace("T", " ") : null;

      try {
        const res = await csApi("/api/communicate/send", {
          method: "POST",
          body: {
            title,
            message,
            channel,
            send_mode: sendMode,
            target_type: tab,
            recipients,
            sms_template_id: document.getElementById("comSmsTplId")?.value?.trim() || null,
            attachment_url: uploaded.url || null,
            attachment_name: uploaded.name || null,
            schedule_date,
          },
        });
        communicateState.logs.unshift(res.log);
        showToast(sendMode === "schedule" ? "Message scheduled" : "Message sent & logged");
        document.getElementById("comTitle").value = "";
        document.getElementById("comMsg").value = "";
        uploaded = { url: "", name: "" };
      } catch (err) {
        showToast(err?.message || "Failed to send");
      }
    });
  };

  ensureCommunicateBoot().then(draw);
}

// 4 & 5. Email / SMS Log & Schedule Email SMS Log
function renderLogView(isScheduleOnly) {
  const root = document.getElementById(isScheduleOnly ? "view-schedule-email-sms-log" : "view-email-sms-log");
  if (!root) return;
  let kw = "";
  let viewing = null;

  const draw = () => {
    const base = isScheduleOnly
      ? communicateState.logs.filter((l) => l.status === "Scheduled")
      : communicateState.logs;
    const rows = base.filter(
      (l) => !kw || l.title.toLowerCase().includes(kw.toLowerCase()) || l.message.toLowerCase().includes(kw.toLowerCase())
    );

    const tick = (on) => (on ? `<span class="badge b-paid">&#10003;</span>` : "—");

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${isScheduleOnly ? "Schedule Email SMS Log" : "Email / SMS Log"}</h1>
          <p class="page-sub">Communicate &rarr; ${isScheduleOnly ? "Manage scheduled email and SMS dispatches." : "Audit trail of sent and scheduled messages."}</p>
        </div>
        ${
          !isScheduleOnly
            ? `<button class="btn" id="comClearLogsBtn" type="button" ${rows.length ? "" : "disabled"}>Delete Email Sms Log</button>`
            : ""
        }
      </div>

      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div class="panel-title">${isScheduleOnly ? "Scheduled Messages" : "Message Log"}</div>
          <input class="field-input" id="comLogSearch" type="search" value="${comEsc(kw)}" placeholder="Search..." style="width:220px;" />
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Message</th>
                <th>Date</th>
                <th>Schedule Date</th>
                <th>Channel</th>
                <th>Group</th>
                <th>Individual</th>
                <th>Class</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map(
                        (l) => `
                <tr>
                  <td><strong>${comEsc(l.title)}</strong></td>
                  <td style="max-width:300px;font-size:13px;">${comEsc(l.message.slice(0, 120))}${l.message.length > 120 ? "..." : ""}</td>
                  <td class="num">${comEsc(l.sent_at || l.created_at?.slice(0, 16) || "—")}</td>
                  <td class="num">${comEsc(l.schedule_date || "—")}</td>
                  <td><span class="badge ${l.status === "Scheduled" ? "b-pending" : "b-paid"}">${comEsc(l.channel.toUpperCase())}</span></td>
                  <td>${tick(l.target_type === "group")}</td>
                  <td>${tick(l.target_type === "individual")}</td>
                  <td>${tick(l.target_type === "class")}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    ${isScheduleOnly ? `<button class="icon-btn" type="button" data-log-send="${l.id}" title="Send Now">${COM_ICONS.send}</button>` : ""}
                    <button class="icon-btn" type="button" data-log-view="${l.id}" title="View">${COM_ICONS.view}</button>
                    <button class="icon-btn" type="button" data-log-del="${l.id}" title="Delete">${COM_ICONS.del}</button>
                  </td>
                </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="9" style="text-align:center;color:var(--ink-muted);padding:28px;">No records found.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      ${
        viewing
          ? `<div class="mega-overlay open" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:560px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>${comEsc(viewing.title)}</strong>
                  <button type="button" id="comCloseLogView" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:12px;font-size:13.5px;">
                  <div><strong>Channel:</strong> ${comEsc(viewing.channel.toUpperCase())} &bull; <strong>Status:</strong> ${comEsc(viewing.status)}</div>
                  <div><strong>Recipients (${(viewing.recipients || []).length}):</strong> ${(viewing.recipients || []).map((r) => (typeof r === "string" ? r : r.name)).join(", ") || "—"}</div>
                  <div style="padding:12px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);line-height:1.5;">${comEsc(viewing.message)}</div>
                </div>
              </div>
            </div>`
          : ""
      }
    `;

    document.getElementById("comLogSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("comLogSearch");
      inp?.focus();
      inp?.setSelectionRange(kw.length, kw.length);
    });

    document.getElementById("comClearLogsBtn")?.addEventListener("click", async () => {
      const ids = rows.map((r) => r.id);
      if (!ids.length) return;
      await csApi("/api/communicate/logs/bulk-delete", { method: "POST", body: { ids } });
      communicateState.logs = communicateState.logs.filter((l) => !ids.includes(l.id));
      showToast("Logs cleared");
      draw();
    });

    root.querySelectorAll("[data-log-send]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.logSend);
        const res = await csApi(`/api/communicate/logs/${id}/trigger`, { method: "POST" });
        const idx = communicateState.logs.findIndex((l) => l.id === id);
        if (idx >= 0) communicateState.logs[idx] = res.log;
        showToast("Scheduled message sent now");
        draw();
      })
    );

    root.querySelectorAll("[data-log-view]").forEach((b) =>
      b.addEventListener("click", () => {
        viewing = communicateState.logs.find((l) => l.id === Number(b.dataset.logView)) || null;
        draw();
      })
    );
    document.getElementById("comCloseLogView")?.addEventListener("click", () => { viewing = null; draw(); });

    root.querySelectorAll("[data-log-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.logDel);
        await csApi(`/api/communicate/logs/${id}`, { method: "DELETE" });
        communicateState.logs = communicateState.logs.filter((l) => l.id !== id);
        showToast("Log deleted");
        draw();
      })
    );
  };

  ensureCommunicateBoot().then(draw);
}

// 6. Login Credentials Send
function renderLoginCredentialsSendView() {
  const root = document.getElementById("view-login-credentials-send");
  if (!root) return;
  let clsFilter = "";
  let secFilter = "";
  let kw = "";
  let selectedIds = new Set();

  const draw = () => {
    const classes = communicateState.classes;
    const activeCls = classes.find((c) => c.name === clsFilter);
    const secs = Array.isArray(activeCls?.sections) && activeCls.sections.length ? activeCls.sections : ["A", "B", "C"];
    const students = communicateState.students.filter((s) => {
      if (clsFilter && s.class_name !== clsFilter) return false;
      if (secFilter && s.section !== secFilter) return false;
      if (kw) {
        const q = kw.toLowerCase();
        const hay = `${s.admission_no} ${s.first_name} ${s.last_name || ""} ${s.mobile || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Login Credentials Send</h1>
          <p class="page-sub">Communicate &rarr; Send admission & portal login credentials to students or parents.</p>
        </div>
      </div>

      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:end;">
            <div>
              <label class="field-label" for="lcsClass">Class</label>
              <select class="field-input" id="lcsClass">
                <option value="">All Classes</option>
                ${classes.map((c) => `<option value="${comEsc(c.name)}" ${clsFilter === c.name ? "selected" : ""}>${comEsc(c.name)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label" for="lcsSec">Section</label>
              <select class="field-input" id="lcsSec">
                <option value="">All Sections</option>
                ${secs.map((s) => `<option value="${comEsc(s)}" ${secFilter === s ? "selected" : ""}>${comEsc(s)}</option>`).join("")}
              </select>
            </div>
            <button class="btn btn-primary" id="lcsSearchBtn" type="button">Search</button>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-body" style="border-bottom:1px solid var(--border);display:grid;grid-template-columns:auto 1fr 1fr 1fr auto;gap:14px;align-items:end;">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;cursor:pointer;padding-bottom:8px;">
            <input type="checkbox" id="lcsSelAll" ${students.length && students.every((s) => selectedIds.has(s.id)) ? "checked" : ""} /> Select All
          </label>
          <div>
            <label class="field-label" for="lcsMsgTo">Message To <span class="req">*</span></label>
            <select class="field-input" id="lcsMsgTo">
              <option value="student">Student</option>
              <option value="parent">Parent</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="lcsNotifType">Notification Type <span class="req">*</span></label>
            <select class="field-input" id="lcsNotifType">
              <option value="login_credential">Login Credential</option>
              <option value="student_admission">Student Admission</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="lcsChan">Channel</label>
            <select class="field-input" id="lcsChan">
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
          <input class="field-input" id="lcsKw" type="search" value="${comEsc(kw)}" placeholder="Filter student..." style="width:180px;" />
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:36px;">#</th>
                <th>Admission No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Date Of Birth</th>
                <th>Gender</th>
                <th>Mobile Number</th>
              </tr>
            </thead>
            <tbody>
              ${
                students.length
                  ? students
                      .map(
                        (s) => `
                <tr>
                  <td><input type="checkbox" class="lcs-cb" data-id="${s.id}" ${selectedIds.has(s.id) ? "checked" : ""} /></td>
                  <td class="num"><strong>${comEsc(s.admission_no)}</strong></td>
                  <td>${comEsc(s.first_name)} ${comEsc(s.last_name || "")}</td>
                  <td>${comEsc(s.class_name)} (${comEsc(s.section)})</td>
                  <td class="num">${comEsc(s.dob || "—")}</td>
                  <td>${comEsc(s.gender || "—")}</td>
                  <td class="num">${comEsc(s.mobile || "—")}</td>
                </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:24px;">No students match the criteria.</td></tr>`
              }
            </tbody>
          </table>
        </div>
        <div class="panel-body" style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);">
          <span style="font-size:13px;color:var(--ink-muted);">${selectedIds.size} selected of ${students.length} students</span>
          <button class="btn btn-primary" id="lcsSendBtn" type="button">Send</button>
        </div>
      </div>
    `;

    document.getElementById("lcsClass").addEventListener("change", (e) => {
      clsFilter = e.target.value;
      secFilter = "";
      draw();
    });
    document.getElementById("lcsSec").addEventListener("change", (e) => {
      secFilter = e.target.value;
      draw();
    });
    document.getElementById("lcsSearchBtn").addEventListener("click", draw);
    document.getElementById("lcsKw").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("lcsKw");
      inp?.focus();
      inp?.setSelectionRange(kw.length, kw.length);
    });

    document.getElementById("lcsSelAll").addEventListener("change", (e) => {
      if (e.target.checked) students.forEach((s) => selectedIds.add(s.id));
      else students.forEach((s) => selectedIds.delete(s.id));
      draw();
    });

    root.querySelectorAll(".lcs-cb").forEach((cb) =>
      cb.addEventListener("change", () => {
        const id = Number(cb.dataset.id);
        if (cb.checked) selectedIds.add(id);
        else selectedIds.delete(id);
      })
    );

    document.getElementById("lcsSendBtn").addEventListener("click", async () => {
      if (!selectedIds.size) {
        showToast("Select at least one student");
        return;
      }
      try {
        const res = await csApi("/api/communicate/credentials", {
          method: "POST",
          body: {
            student_ids: Array.from(selectedIds),
            message_to: document.getElementById("lcsMsgTo").value,
            notification_type: document.getElementById("lcsNotifType").value,
            channel: document.getElementById("lcsChan").value,
          },
        });
        communicateState.logs.unshift(res.log);
        selectedIds.clear();
        showToast(`Sent credentials to ${res.count} student(s)`);
        draw();
      } catch (err) {
        showToast(err?.message || "Failed to send");
      }
    });
  };

  ensureCommunicateBoot().then(draw);
}

// 7 & 8. Email Template & SMS Template
function renderTemplateListView(channel) {
  const isEmail = channel === "email";
  const root = document.getElementById(isEmail ? "view-email-template" : "view-sms-template");
  if (!root) return;
  let kw = "";
  let modalOpen = false;
  let editing = null;
  let uploaded = { url: "", name: "" };

  const draw = () => {
    const list = isEmail ? communicateState.emailTemplates : communicateState.smsTemplates;
    const rows = list.filter((t) => !kw || t.title.toLowerCase().includes(kw.toLowerCase()) || t.message.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${isEmail ? "Email Template List" : "SMS Template List"}</h1>
          <p class="page-sub">Communicate &rarr; Manage reusable ${isEmail ? "email" : "SMS"} templates.</p>
        </div>
        <button class="btn btn-primary" id="comAddTplBtn" type="button">+ Add</button>
      </div>

      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div class="panel-title">Templates</div>
          <input class="field-input" id="comTplSearch" type="search" value="${comEsc(kw)}" placeholder="Search..." style="width:220px;" />
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Message</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map(
                        (t) => `
                <tr>
                  <td><strong>${comEsc(t.title)}</strong></td>
                  <td style="max-width:540px;font-size:13.5px;line-height:1.45;">${comEsc(t.message)}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    ${t.attachment_url ? `<a class="icon-btn" href="${comEsc(t.attachment_url)}" target="_blank" title="Download">${COM_ICONS.dl}</a>` : ""}
                    <button class="icon-btn" type="button" data-tpl-edit="${t.id}" title="Edit">${COM_ICONS.edit}</button>
                    <button class="icon-btn" type="button" data-tpl-del="${t.id}" title="Delete">${COM_ICONS.del}</button>
                  </td>
                </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="3" style="text-align:center;color:var(--ink-muted);padding:24px;">No templates found.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      ${
        modalOpen
          ? `<div class="mega-overlay open" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:580px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>${editing ? "Edit" : "Add"} ${isEmail ? "Email" : "SMS"} Template</strong>
                  <button type="button" id="comTplClose" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:14px;">
                  <div>
                    <label class="field-label" for="comTplTitle">Title <span class="req">*</span></label>
                    <input class="field-input" id="comTplTitle" value="${comEsc(editing?.title || "")}" />
                  </div>
                  ${
                    isEmail
                      ? `<div>
                          <label class="field-label" for="comTplFile">Attachment</label>
                          <input class="field-input" id="comTplFile" type="file" />
                          ${uploaded.name || editing?.attachment_name ? `<div style="font-size:12px;color:var(--brand);margin-top:4px;">${comEsc(uploaded.name || editing?.attachment_name)}</div>` : ""}
                        </div>`
                      : ""
                  }
                  <div>
                    <label class="field-label" for="comTplBody">Message <span class="req">*</span></label>
                    <textarea class="field-input" id="comTplBody" rows="5">${comEsc(editing?.message || "")}</textarea>
                  </div>
                  <div style="display:flex;justify-content:flex-end;gap:8px;">
                    <button class="btn" id="comTplCancel" type="button">Cancel</button>
                    <button class="btn btn-primary" id="comTplSave" type="button">Save</button>
                  </div>
                </div>
              </div>
            </div>`
          : ""
      }
    `;

    document.getElementById("comTplSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("comTplSearch");
      inp?.focus();
      inp?.setSelectionRange(kw.length, kw.length);
    });

    document.getElementById("comAddTplBtn").addEventListener("click", () => {
      editing = null;
      uploaded = { url: "", name: "" };
      modalOpen = true;
      draw();
    });

    document.getElementById("comTplClose")?.addEventListener("click", () => { modalOpen = false; draw(); });
    document.getElementById("comTplCancel")?.addEventListener("click", () => { modalOpen = false; draw(); });

    document.getElementById("comTplFile")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const res = await comUploadFile(f);
        uploaded = { url: res.url, name: res.name };
        showToast("Attachment uploaded");
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById("comTplSave")?.addEventListener("click", async () => {
      const title = document.getElementById("comTplTitle").value.trim();
      const message = document.getElementById("comTplBody").value.trim();
      if (!title || !message) {
        showToast("Title and Message are required");
        return;
      }
      const payload = {
        title,
        message,
        attachment_url: uploaded.url || editing?.attachment_url || null,
        attachment_name: uploaded.name || editing?.attachment_name || null,
      };
      try {
        if (editing) {
          const res = await csApi(`/api/communicate/templates/${editing.id}`, { method: "PUT", body: payload });
          const idx = list.findIndex((x) => x.id === editing.id);
          if (idx >= 0) list[idx] = res.template;
          showToast("Template updated");
        } else {
          const res = await csApi(`/api/communicate/templates/${channel}`, { method: "POST", body: payload });
          list.unshift(res.template);
          showToast("Template added");
        }
        modalOpen = false;
        editing = null;
        uploaded = { url: "", name: "" };
        draw();
      } catch (err) {
        showToast(err?.message || "Save failed");
      }
    });

    root.querySelectorAll("[data-tpl-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editing = list.find((t) => t.id === Number(b.dataset.tplEdit)) || null;
        uploaded = { url: "", name: "" };
        modalOpen = true;
        draw();
      })
    );

    root.querySelectorAll("[data-tpl-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.tplDel);
        await csApi(`/api/communicate/templates/${id}`, { method: "DELETE" });
        if (isEmail) communicateState.emailTemplates = list.filter((t) => t.id !== id);
        else communicateState.smsTemplates = list.filter((t) => t.id !== id);
        showToast("Template deleted");
        draw();
      })
    );
  };

  ensureCommunicateBoot().then(draw);
}

window.renderCommunicateView = function (viewName) {
  if (viewName === "notice-board") return renderNoticeBoardView();
  if (viewName === "send-email") return renderComposeChannelView("email");
  if (viewName === "send-sms") return renderComposeChannelView("sms");
  if (viewName === "email-sms-log") return renderLogView(false);
  if (viewName === "schedule-email-sms-log") return renderLogView(true);
  if (viewName === "login-credentials-send") return renderLoginCredentialsSendView();
  if (viewName === "email-template") return renderTemplateListView("email");
  if (viewName === "sms-template") return renderTemplateListView("sms");
};
