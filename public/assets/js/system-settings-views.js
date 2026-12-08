// System Setting Views (Session Setting, Notification Setting, Whatsapp Messaging)

const systemSettingsState = {
  sessions: [
    "2016-17", "2017-18", "2018-19", "2019-20", "2020-21", "2021-22", "2022-23",
    "2023-24", "2024-25", "2025-26", "2026-27", "2027-28", "2028-29", "2029-30",
  ].map((name, idx) => ({ id: idx + 1, name, active: name === "2026-27" })),

  notifications: [
    {
      id: 1,
      event: "Online Admission Fees Submission",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "online_admission_fees_submission",
      template: "Dear {{firstname}} {{lastname}} your online admission form is Submitted successfully and the payment of {{paid_amount}} has received successfully on date {{date}}. Your Reference number is {{reference_no}}. Please remember your reference number for further process.",
      vars: "{{firstname}} {{lastname}} {{date}} {{paid_amount}} {{reference_no}}",
    },
    {
      id: 2,
      event: "Behaviour Incident Assigned",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "behaviour_incident_assigned",
      template: "A new {{incident_title}} behaviour incident with {{incident_point}} point is assigned on you {{student_name}} ({{class}} {{section}} {{admission_no}}).",
      vars: "{{incident_title}} {{incident_point}} {{student_name}} {{class}} {{section}} {{admission_no}}",
    },
    {
      id: 3,
      event: "CBSE Exam Result",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "cbse_exam_result",
      template: "Dear {{student_name}} ({{roll_no}}), your {{exam}} result has been published.",
      vars: "{{student_name}} {{roll_no}} {{exam}}",
    },
    {
      id: 4,
      event: "Student Apply Leave",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: false, guardian: true, staff: true },
      smsId: "",
      waId: "",
      subject: "student_apply_leave",
      template: "My Name is {{student_name}} Class {{class}} section {{section}}. I have to apply leave on {{apply_date}} and from {{from_date}} to {{to_date}}. {{message}} please provide.",
      vars: "{{student_name}} {{class}} {{section}} {{apply_date}} {{from_date}} {{to_date}} {{message}}",
    },
    {
      id: 5,
      event: "Fee Submission",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "fee_submission",
      template: "Dear parents, we have received Fees Amount {{fee_amount}} for {{student_name}} by Your School Name ({{class}} {{section}}) {{fee_type}} {{invoice_id}}.",
      vars: "{{fee_amount}} {{student_name}} {{class}} {{section}} {{fee_type}} {{invoice_id}}",
    },
    {
      id: 6,
      event: "Staff Login Credential",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: false, guardian: false, staff: true },
      smsId: "",
      waId: "",
      subject: "staff_login_credential",
      template: "Hello {{first_name}} {{last_name}} your login details for Url: {{url}} Username: {{username}} Password: {{password}} Employee ID: {{employee_id}}.",
      vars: "{{first_name}} {{last_name}} {{url}} {{username}} {{password}} {{employee_id}}",
    },
    {
      id: 7,
      event: "Student Login Credential",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "student_login_credential",
      template: "Hello {{display_name}} your login details for Url: {{url}} Username: {{username}} Password: {{password}} Admission No: {{admission_no}}.",
      vars: "{{display_name}} {{url}} {{username}} {{password}} {{admission_no}}",
    },
    {
      id: 8,
      event: "Student Admission",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "student_admission",
      template: "Dear {{student_name}} your admission is confirm in Class {{class}} Section {{section}} for Session {{current_session_name}}.",
      vars: "{{student_name}} {{class}} {{section}} {{current_session_name}} {{admission_no}}",
    },
    {
      id: 9,
      event: "Forgot Password",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: true },
      smsId: "",
      waId: "",
      subject: "forgot_password",
      template: "Dear {{name}}, Recently a request was submitted to reset password for your account. Click here to reset your password: {{reset_url}}.",
      vars: "{{name}} {{reset_url}} {{username}}",
    },
    {
      id: 10,
      event: "Homework",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "homework",
      template: "New Homework has been created for {{student_name}} at {{homework_date}} for the class {{class}} {{section}} {{subject}}. Kindly submit before {{submit_date}}.",
      vars: "{{student_name}} {{homework_date}} {{class}} {{section}} {{subject}} {{submit_date}}",
    },
    {
      id: 11,
      event: "Fees Reminder",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "fees_reminder",
      template: "Dear parents, please pay fee amount {{due_amount}} of {{fee_type}} before {{due_date}} for {{student_name}}.",
      vars: "{{due_amount}} {{fee_type}} {{due_date}} {{student_name}}",
    },
    {
      id: 12,
      event: "Student Present Attendance",
      dest: { email: true, sms: false, app: false, whatsapp: false },
      rec: { student: true, guardian: true, staff: false },
      smsId: "",
      waId: "",
      subject: "student_present_attendance",
      template: "Dear Parent/Guardian, {{student_name}} (Admission No. {{admission_no}}) was marked Present on {{date}} at {{in_time}}.",
      vars: "{{student_name}} {{admission_no}} {{date}} {{in_time}}",
    },
  ],

  whatsappTab: "meta",
  whatsappConfig: {
    meta: { accessToken: "", phone: "", language: "en", status: "Enabled" },
    twilio: { sid: "", token: "", phone: "", status: "Disabled" },
  },
};

function ssEsc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSessionSettingView() {
  const root = document.getElementById("view-session-setting");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const list = systemSettingsState.sessions;
    const editing = editId ? list.find((s) => s.id === editId) : null;
    const rows = list.filter((s) => !kw || s.name.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Session Setting</h1>
          <p class="page-sub">System Setting &rarr; Manage academic sessions and set the active year.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:320px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Session" : "Add Session"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:16px;">
              <label class="field-label" for="ssName">Session <span class="req">*</span></label>
              <input class="field-input" id="ssName" value="${ssEsc(editing ? editing.name : "")}" placeholder="e.g. 2030-31" />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="ssCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="ssSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Session List</div>
            <input class="field-input" id="ssSearch" type="search" value="${ssEsc(kw)}" placeholder="Search..." style="width:210px;" />
          </div>
          <div class="panel-body" style="padding-bottom:0;">
            <div style="padding:10px 14px;border-radius:10px;background:rgba(14,165,233,0.1);color:#0369a1;font-size:13.5px;">
              Note: Changing the session name format may cause issues on some pages or features, so it is recommended not to change the session name format.
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Session</th>
                  <th>Status</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(
                          (s) => `
                  <tr>
                    <td><strong>${ssEsc(s.name)}</strong></td>
                    <td>
                      ${
                        s.active
                          ? `<span class="badge b-paid">Active</span>`
                          : `<button class="btn btn-sm" type="button" data-ss-activate="${s.id}">Set Active</button>`
                      }
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-ss-edit="${s.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-ss-del="${s.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                        )
                        .join("")
                    : `<tr><td colspan="3" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching sessions</td></tr>`
                }
              </tbody>
            </table>
          </div>
          <div class="panel-body" style="padding:12px 24px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-muted);">
            Showing ${rows.length ? 1 : 0} to ${rows.length} of ${list.length} entries
          </div>
        </div>
      </div>
    `;

    document.getElementById("ssSave").addEventListener("click", () => {
      const name = document.getElementById("ssName").value.trim();
      if (!name) {
        showToast("Session is required");
        return;
      }
      if (editing) {
        editing.name = name;
        editId = null;
        showToast(`Session "${name}" updated`);
      } else {
        const nextId = Math.max(0, ...list.map((s) => s.id)) + 1;
        list.push({ id: nextId, name, active: false });
        showToast(`Session "${name}" added`);
      }
      draw();
    });

    document.getElementById("ssCancel")?.addEventListener("click", () => {
      editId = null;
      draw();
    });

    document.getElementById("ssSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("ssSearch");
      inp.focus();
      inp.setSelectionRange(kw.length, kw.length);
    });

    root.querySelectorAll("[data-ss-activate]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.ssActivate);
        list.forEach((s) => {
          s.active = s.id === id;
        });
        const active = list.find((s) => s.id === id);
        if (active) {
          const cur = document.querySelector(".sidebar-session strong");
          if (cur) cur.textContent = active.name;
          showToast(`Active session switched to ${active.name}`);
        }
        draw();
      })
    );

    root.querySelectorAll("[data-ss-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editId = Number(b.dataset.ssEdit);
        draw();
      })
    );

    root.querySelectorAll("[data-ss-del]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.ssDel);
        const target = list.find((s) => s.id === id);
        if (target?.active) {
          showToast("Cannot delete the active session");
          return;
        }
        systemSettingsState.sessions = list.filter((s) => s.id !== id);
        if (editId === id) editId = null;
        showToast("Session deleted");
        draw();
      })
    );
  };

  draw();
}

function renderNotificationSettingView() {
  const root = document.getElementById("view-notification-setting");
  if (!root) return;
  let editTplId = null;

  const draw = () => {
    const rows = systemSettingsState.notifications;
    const modalRow = editTplId ? rows.find((r) => r.id === editTplId) : null;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Notification Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure event destinations, recipients, and message templates.</p>
        </div>
      </div>

      <div class="panel">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Destination</th>
                <th>Recipient</th>
                <th>SMS Template ID</th>
                <th>WhatsApp Template ID</th>
                <th>Sample Message</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${ssEsc(r.event)}</strong></td>
                  <td style="white-space:nowrap;">
                    <div style="display:grid;gap:4px;font-size:13px;">
                      <label><input type="checkbox" data-ns-dest="${r.id}.email" ${r.dest.email ? "checked" : ""} /> Email</label>
                      <label><input type="checkbox" data-ns-dest="${r.id}.sms" ${r.dest.sms ? "checked" : ""} /> SMS</label>
                      <label><input type="checkbox" data-ns-dest="${r.id}.app" ${r.dest.app ? "checked" : ""} /> Mobile App</label>
                      <label><input type="checkbox" data-ns-dest="${r.id}.whatsapp" ${r.dest.whatsapp ? "checked" : ""} /> WhatsApp</label>
                    </div>
                  </td>
                  <td style="white-space:nowrap;">
                    <div style="display:grid;gap:4px;font-size:13px;">
                      <label><input type="checkbox" data-ns-rec="${r.id}.student" ${r.rec.student ? "checked" : ""} /> Student</label>
                      <label><input type="checkbox" data-ns-rec="${r.id}.guardian" ${r.rec.guardian ? "checked" : ""} /> Guardian</label>
                      <label><input type="checkbox" data-ns-rec="${r.id}.staff" ${r.rec.staff ? "checked" : ""} /> Staff</label>
                    </div>
                  </td>
                  <td class="num">${ssEsc(r.smsId) || "—"}</td>
                  <td class="num">${ssEsc(r.waId) || "—"}</td>
                  <td style="max-width:340px;">
                    <div style="font-size:13px;line-height:1.45;margin-bottom:6px;">${ssEsc(r.template)}</div>
                    <button class="btn btn-primary btn-sm" type="button" data-ns-tpl="${r.id}" title="Edit Template">&#9998; Template</button>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="panel-body" style="display:flex;justify-content:flex-end;border-top:1px solid var(--border);">
          <button class="btn btn-primary" id="nsSaveAll" type="button">Save</button>
        </div>
      </div>

      ${
        modalRow
          ? `<div class="mega-overlay open" id="nsTplModal" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:620px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>Template</strong>
                  <button type="button" id="nsCloseModal" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:14px;">
                  <div style="font-weight:700;font-size:15px;">${ssEsc(modalRow.event)}</div>
                  <div>
                    <label class="field-label" for="nsSubj">Subject <span class="req">*</span></label>
                    <input class="field-input" id="nsSubj" value="${ssEsc(modalRow.subject)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsSmsId">SMS Template ID (This field is required Only For Indian SMS Gateway)</label>
                    <input class="field-input" id="nsSmsId" value="${ssEsc(modalRow.smsId)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsWaId">WhatsApp Template ID (This field is required only for WhatsApp gateway)</label>
                    <input class="field-input" id="nsWaId" value="${ssEsc(modalRow.waId)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsBody">Template <span class="req">*</span></label>
                    <textarea class="field-input" id="nsBody" rows="4">${ssEsc(modalRow.template)}</textarea>
                  </div>
                  <div style="font-size:12.5px;color:var(--ink-muted);">
                    <strong>You Can Use Variables:</strong> ${ssEsc(modalRow.vars)}
                  </div>
                  <div style="display:flex;justify-content:flex-end;">
                    <button class="btn btn-primary" id="nsSaveModal" type="button">Save</button>
                  </div>
                </div>
              </div>
            </div>`
          : ""
      }
    `;

    root.querySelectorAll("[data-ns-dest]").forEach((cb) =>
      cb.addEventListener("change", () => {
        const [id, key] = cb.dataset.nsDest.split(".");
        const row = rows.find((r) => r.id === Number(id));
        if (row) row.dest[key] = cb.checked;
      })
    );

    root.querySelectorAll("[data-ns-rec]").forEach((cb) =>
      cb.addEventListener("change", () => {
        const [id, key] = cb.dataset.nsRec.split(".");
        const row = rows.find((r) => r.id === Number(id));
        if (row) row.rec[key] = cb.checked;
      })
    );

    root.querySelectorAll("[data-ns-tpl]").forEach((b) =>
      b.addEventListener("click", () => {
        editTplId = Number(b.dataset.nsTpl);
        draw();
      })
    );

    document.getElementById("nsCloseModal")?.addEventListener("click", () => {
      editTplId = null;
      draw();
    });

    document.getElementById("nsSaveModal")?.addEventListener("click", () => {
      const subj = document.getElementById("nsSubj")?.value?.trim() || "";
      const body = document.getElementById("nsBody")?.value?.trim() || "";
      if (!subj || !body) {
        showToast("Subject and Template are required");
        return;
      }
      modalRow.subject = subj;
      modalRow.smsId = document.getElementById("nsSmsId")?.value?.trim() || "";
      modalRow.waId = document.getElementById("nsWaId")?.value?.trim() || "";
      modalRow.template = body;
      editTplId = null;
      showToast("Notification template updated");
      draw();
    });

    document.getElementById("nsSaveAll").addEventListener("click", () => {
      showToast("Notification settings saved");
    });
  };

  draw();
}

function renderWhatsappMessagingView() {
  const root = document.getElementById("view-whatsapp-messaging");
  if (!root) return;

  const draw = () => {
    const tab = systemSettingsState.whatsappTab;
    const cfg = systemSettingsState.whatsappConfig;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Whatsapp Messaging Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure Meta WhatsApp Official or Twilio gateway.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="justify-content:flex-start;gap:12px;">
          <button class="btn ${tab === "meta" ? "btn-primary" : ""}" type="button" data-wa-tab="meta">Meta WhatsApp Official</button>
          <button class="btn ${tab === "twilio" ? "btn-primary" : ""}" type="button" data-wa-tab="twilio">Twilio</button>
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 240px;gap:28px;align-items:start;">
            ${
              tab === "meta"
                ? `<div style="display:grid;gap:14px;">
                    <div>
                      <label class="field-label" for="waMetaToken">Access Token <span class="req">*</span></label>
                      <input class="field-input" id="waMetaToken" type="password" value="${ssEsc(cfg.meta.accessToken)}" placeholder="Enter Meta Access Token" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaPhone">Registered Phone Number <span class="req">*</span></label>
                      <input class="field-input" id="waMetaPhone" value="${ssEsc(cfg.meta.phone)}" placeholder="e.g. +15550192834" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaLang">Language <span class="req">*</span></label>
                      <input class="field-input" id="waMetaLang" value="${ssEsc(cfg.meta.language)}" placeholder="en" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaStatus">Status <span class="req">*</span></label>
                      <select class="field-input" id="waMetaStatus">
                        <option value="Enabled" ${cfg.meta.status === "Enabled" ? "selected" : ""}>Enabled</option>
                        <option value="Disabled" ${cfg.meta.status === "Disabled" ? "selected" : ""}>Disabled</option>
                      </select>
                    </div>
                    <div><button class="btn btn-primary" id="waSaveBtn" type="button">Save</button></div>
                  </div>
                  <div style="border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;background:var(--surface-2);">
                    <div style="font-size:26px;font-weight:800;color:#0866ff;margin-bottom:8px;">Meta</div>
                    <a href="https://business.facebook.com/" target="_blank" rel="noopener" style="font-size:13px;color:var(--brand);">https://business.facebook.com/</a>
                  </div>`
                : `<div style="display:grid;gap:14px;">
                    <div>
                      <label class="field-label" for="waTwSid">Twilio Account SID <span class="req">*</span></label>
                      <input class="field-input" id="waTwSid" value="${ssEsc(cfg.twilio.sid)}" placeholder="Enter Twilio Account SID" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwToken">Authentication Token <span class="req">*</span></label>
                      <input class="field-input" id="waTwToken" type="password" value="${ssEsc(cfg.twilio.token)}" placeholder="Enter Auth Token" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwPhone">Registered Phone Number <span class="req">*</span></label>
                      <input class="field-input" id="waTwPhone" value="${ssEsc(cfg.twilio.phone)}" placeholder="e.g. +14155238886" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwStatus">Status <span class="req">*</span></label>
                      <select class="field-input" id="waTwStatus">
                        <option value="Enabled" ${cfg.twilio.status === "Enabled" ? "selected" : ""}>Enabled</option>
                        <option value="Disabled" ${cfg.twilio.status === "Disabled" ? "selected" : ""}>Disabled</option>
                      </select>
                    </div>
                    <div><button class="btn btn-primary" id="waSaveBtn" type="button">Save</button></div>
                  </div>
                  <div style="border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;background:var(--surface-2);">
                    <div style="font-size:26px;font-weight:800;color:#f22f46;margin-bottom:8px;">twilio</div>
                    <a href="https://console.twilio.com/" target="_blank" rel="noopener" style="font-size:13px;color:var(--brand);">https://console.twilio.com/</a>
                  </div>`
            }
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-wa-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        systemSettingsState.whatsappTab = b.dataset.waTab;
        draw();
      })
    );

    document.getElementById("waSaveBtn").addEventListener("click", () => {
      if (tab === "meta") {
        cfg.meta.accessToken = document.getElementById("waMetaToken").value.trim();
        cfg.meta.phone = document.getElementById("waMetaPhone").value.trim();
        cfg.meta.language = document.getElementById("waMetaLang").value.trim() || "en";
        cfg.meta.status = document.getElementById("waMetaStatus").value;
        showToast("Meta WhatsApp settings saved");
      } else {
        cfg.twilio.sid = document.getElementById("waTwSid").value.trim();
        cfg.twilio.token = document.getElementById("waTwToken").value.trim();
        cfg.twilio.phone = document.getElementById("waTwPhone").value.trim();
        cfg.twilio.status = document.getElementById("waTwStatus").value;
        showToast("Twilio WhatsApp settings saved");
      }
    });
  };

  draw();
}

window.renderSystemSettingsView = function (viewName) {
  if (viewName === "session-setting") return renderSessionSettingView();
  if (viewName === "notification-setting") return renderNotificationSettingView();
  if (viewName === "whatsapp-messaging") return renderWhatsappMessagingView();
};
