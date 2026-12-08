// General Setting (14-tab System Setting workspace)

const GENERAL_TABS = [
  { id: "general", label: "General Setting" },
  { id: "logo", label: "Logo" },
  { id: "login-bg", label: "Login Page Background" },
  { id: "theme", label: "Backend Theme" },
  { id: "mobile", label: "Mobile App" },
  { id: "panel", label: "Student / Guardian Panel" },
  { id: "fees", label: "Fees" },
  { id: "id-gen", label: "ID Auto Generation" },
  { id: "attendance", label: "Attendance Type" },
  { id: "gdrive", label: "Google Drive Setting" },
  { id: "whatsapp", label: "Whatsapp Settings" },
  { id: "chat", label: "Chat" },
  { id: "maintenance", label: "Maintenance" },
  { id: "misc", label: "Miscellaneous" },
];

const generalSettingsState = {
  activeTab: "general",
  showAndroidModal: false,
  attSubTab: "staff",
  general: {
    schoolName: "Mount Carmel School",
    schoolCode: "ACT-487438",
    address: "25 Kings Street, CA",
    phone: "89562423934",
    email: "mountcarmelmailtest@gmail.com",
    session: "2026-27",
    sessionStartMonth: "April",
    dateFormat: "mm/dd/yyyy",
    timezone: "(GMT+05:30) Asia, Kolkata",
    startDayOfWeek: "Monday",
    currencyFormat: "1,23,45,678.00",
    baseUrl: "https://demo.codeschool.local/",
    uploadPath: "/var/www/codeschool/uploads",
  },
  logos: [
    { key: "printLogo", title: "Print Logo", size: "170px × 184px", file: "print_logo.png", url: "" },
    { key: "adminLogo", title: "Admin Logo", size: "290px × 51px", file: "admin_logo.png", url: "" },
    { key: "adminSmall", title: "Admin Small Logo", size: "32px × 32px", file: "small_logo.png", url: "" },
    { key: "appLogo", title: "App Logo", size: "290px × 51px", file: "app_logo.png", url: "" },
  ],
  loginBgs: [
    { key: "adminBg", title: "Admin Panel", size: "1460px × 1080px", file: "admin_bg.jpg", url: "" },
    { key: "userBg", title: "User Panel", size: "1460px × 1080px", file: "", url: "" },
  ],
  theme: {
    mode: "light",
    skin: "shadow",
    sideMenu: "expanded",
    primaryColor: "#7c3aed",
    boxContent: "wide",
  },
  mobile: {
    apiUrl: "https://demo.codeschool.local/api/",
    primaryColor: "#424242",
    secondaryColor: "#E7F1EE",
    purchaseCode: "",
    registeredEmail: "",
  },
  panel: {
    studentLogin: true,
    parentLogin: true,
    stuAdmNo: true,
    stuMobile: true,
    stuEmail: true,
    parMobile: true,
    parEmail: true,
    studentTimeline: false,
  },
  fees: {
    offlineBankPayment: true,
    offlineInstruction: "Offline mode of payment are Cash, DD, Online and Cheques",
    lockStudentPanel: false,
    printOfficeCopy: true,
    printStudentCopy: true,
    printBankCopy: true,
    carryForwardDays: 60,
    singlePagePrint: true,
    collectBackDate: true,
    panelFeesDiscount: true,
    displayPrevFees: true,
    partialPayment: true,
  },
  idGen: {
    autoAdmission: false,
    admissionPrefix: "",
    admissionDigits: "",
    admissionStart: "",
    autoStaffId: false,
    staffPrefix: "",
    staffDigits: "",
    staffStart: "",
  },
  attendance: {
    type: "Day Wise",
    biometricQr: true,
    devices: "101909032200",
    lowAttendanceLimit: "75.00",
    copyFirst: false,
    classTimes: {
      "Class 1": { A: "", B: "", C: "", D: "" },
      "Class 2": { A: "", B: "", C: "", D: "" },
      "Class 3": { A: "", B: "", C: "", D: "" },
      "Class 4": { A: "", B: "", C: "", D: "" },
      "Class 5": { A: "", B: "", C: "", D: "" },
    },
    staffRoles: ["Admin", "Teacher", "Accountant", "Librarian", "Receptionist", "Super Admin"].map((role) => ({
      role,
      presentFrom: "09:45:00",
      presentTo: "10:05:00",
      presentHours: "05:00:00",
      lateFrom: "10:06:00",
      lateTo: "10:15:00",
      lateHours: "04:00:00",
      halfFrom: "10:16:00",
      halfTo: "10:30:00",
      halfHours: "03:00:00",
      secondFrom: "12:00:00",
      secondTo: "12:30:00",
      secondHours: "03:00:00",
    })),
  },
  gdrive: {
    clientId: "",
    apiKey: "",
    projectNumber: "",
    status: true,
    allowStudent: true,
    allowGuardian: true,
    allowStaff: true,
  },
  whatsapp: {
    front: { enabled: true, mobile: "9800000001", from: "", to: "" },
    admin: { enabled: true, mobile: "9800000001", from: "", to: "" },
    panel: { enabled: true, mobile: "9800000001", from: "", to: "" },
  },
  chat: {
    studentDelete: true,
    guardianDelete: true,
    staffDelete: true,
  },
  maintenance: {
    enabled: false,
    message: "System is undergoing scheduled maintenance. Please check back shortly.",
  },
  misc: {
    onlyMyQuestion: false,
    scanType: "Barcode",
    examResultFront: true,
    downloadAdmitCard: false,
    teacherRestricted: false,
    superadminVisibility: false,
    eventReminder: false,
    staffLeaveEmail: "",
    multiClassAdmission: false,
  },
};

function gsEsc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function gsSwitchRow(id, label, checked, hint) {
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--border);">
      <div>
        <div style="font-weight:600;">${gsEsc(label)}</div>
        ${hint ? `<div class="panel-sub">${gsEsc(hint)}</div>` : ""}
      </div>
      <label class="switch">
        <input type="checkbox" id="${id}" ${checked ? "checked" : ""} />
        <span class="switch-slider"></span>
      </label>
    </div>
  `;
}

function gsField(id, label, value, type = "text", req = false, placeholder = "") {
  return `
    <div>
      <label class="field-label" for="${id}">${gsEsc(label)} ${req ? `<span class="req">*</span>` : ""}</label>
      <input class="field-input" id="${id}" type="${type}" value="${gsEsc(value)}" ${placeholder ? `placeholder="${gsEsc(placeholder)}"` : ""} />
    </div>
  `;
}

function gsSelect(id, label, value, options, req = false) {
  return `
    <div>
      <label class="field-label" for="${id}">${gsEsc(label)} ${req ? `<span class="req">*</span>` : ""}</label>
      <select class="field-input" id="${id}">
        ${options.map((o) => `<option value="${gsEsc(o)}" ${o === value ? "selected" : ""}>${gsEsc(o)}</option>`).join("")}
      </select>
    </div>
  `;
}

function gsCheck(id, label, checked) {
  return `
    <label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer;font-size:14px;">
      <input type="checkbox" id="${id}" ${checked ? "checked" : ""} /> ${gsEsc(label)}
    </label>
  `;
}

function renderGeneralTabBody() {
  const s = generalSettingsState;
  const t = s.activeTab;

  if (t === "general") {
    const g = s.general;
    return `
      <div style="padding:10px 14px;border-radius:10px;background:rgba(14,165,233,0.1);color:#0369a1;font-size:13.5px;margin-bottom:18px;">
        Note: After saving General Setting please once logout then relogin so changes will come in effect.
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px;">
        ${gsField("gsName", "School Name", g.schoolName, "text", true)}
        ${gsField("gsCode", "School Code", g.schoolCode)}
        <div style="grid-column:1/-1;">${gsField("gsAddr", "Address", g.address, "text", true)}</div>
        ${gsField("gsPhone", "Phone", g.phone, "text", true)}
        ${gsField("gsEmail", "Email", g.email, "email", true)}
      </div>

      <h4 style="margin:18px 0 10px;font-size:14px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Academic Session</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px;">
        ${gsSelect("gsSession", "Session", g.session, ["2025-26", "2026-27", "2027-28"], true)}
        ${gsSelect("gsMonth", "Session Start Month", g.sessionStartMonth, ["January", "April", "July", "September"], true)}
      </div>

      <h4 style="margin:18px 0 10px;font-size:14px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Date Time</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:18px;">
        ${gsSelect("gsDateFmt", "Date Format", g.dateFormat, ["mm/dd/yyyy", "dd/mm/yyyy", "yyyy-mm-dd"], true)}
        ${gsSelect("gsTz", "Timezone", g.timezone, ["(GMT+05:30) Asia, Kolkata", "(GMT+00:00) UTC", "(GMT-05:00) America, New York", "(GMT+04:00) Asia, Dubai"], true)}
        ${gsSelect("gsWeek", "Start Day Of Week", g.startDayOfWeek, ["Monday", "Sunday", "Saturday"], true)}
      </div>

      <h4 style="margin:18px 0 10px;font-size:14px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Currency &amp; File Upload Path</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:18px;">
        ${gsSelect("gsCurrFmt", "Currency Format", g.currencyFormat, ["1,23,45,678.00", "12,345,678.00", "12 345 678.00"], true)}
        ${gsField("gsBaseUrl", "Base Url", g.baseUrl, "url", true)}
        <div style="grid-column:1/-1;">${gsField("gsUploadPath", "File Upload Path", g.uploadPath)}</div>
      </div>

      <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "logo" || t === "login-bg") {
    const cards = t === "logo" ? s.logos : s.loginBgs;
    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">
        ${cards
          .map(
            (c) => `
          <div style="border:1px solid var(--border);border-radius:12px;padding:16px;text-align:center;background:var(--surface-2);">
            <div style="font-weight:700;margin-bottom:12px;">${gsEsc(c.title)}</div>
            <div style="height:82px;display:flex;align-items:center;justify-content:center;border:1px dashed var(--border);border-radius:10px;margin-bottom:10px;background:var(--surface);padding:8px;font-size:13px;color:var(--ink-muted);overflow:hidden;">
              ${
                c.url
                  ? `<img src="${gsEsc(c.url)}" alt="${gsEsc(c.title)}" style="max-height:100%;max-width:100%;object-fit:contain;" />`
                  : c.file
                  ? `<strong>${gsEsc(c.file)}</strong>`
                  : "No image uploaded"
              }
            </div>
            <div class="panel-sub" style="margin-bottom:12px;">(${gsEsc(c.size)})</div>
            <label class="btn btn-primary btn-sm" style="cursor:pointer;display:inline-block;">
              Update
              <input type="file" accept="image/*" data-gs-upload="${c.key}" hidden />
            </label>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  if (t === "theme") {
    const th = s.theme;
    const swatches = ["#7c3aed", "#2563eb", "#f59e0b", "#0d9488", "#e11d48"];
    return `
      <div style="display:grid;gap:18px;max-width:540px;">
        <div>
          <label class="field-label">Theme Mode (Light / Dark)</label>
          <div style="display:flex;gap:10px;">
            <button class="btn ${th.mode === "light" ? "btn-primary" : ""}" type="button" data-gs-theme-mode="light">Light</button>
            <button class="btn ${th.mode === "dark" ? "btn-primary" : ""}" type="button" data-gs-theme-mode="dark">Dark</button>
          </div>
        </div>
        <div>
          <label class="field-label">Skins (Shadow / Bordered)</label>
          <div style="display:flex;gap:10px;">
            <button class="btn ${th.skin === "shadow" ? "btn-primary" : ""}" type="button" data-gs-skin="shadow">Shadow</button>
            <button class="btn ${th.skin === "bordered" ? "btn-primary" : ""}" type="button" data-gs-skin="bordered">Bordered</button>
          </div>
        </div>
        <div>
          <label class="field-label">Side Menu (Navigation)</label>
          <div style="display:flex;gap:10px;">
            <button class="btn ${th.sideMenu === "expanded" ? "btn-primary" : ""}" type="button" data-gs-sidemenu="expanded">Expanded</button>
            <button class="btn ${th.sideMenu === "mini" ? "btn-primary" : ""}" type="button" data-gs-sidemenu="mini">Mini Sidebar</button>
          </div>
        </div>
        <div>
          <label class="field-label">Primary Color</label>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            ${swatches
              .map(
                (hex) => `
              <button type="button" data-gs-color="${hex}" aria-label="${hex}" style="width:34px;height:34px;border-radius:8px;background:${hex};border:3px solid ${th.primaryColor === hex ? "var(--ink)" : "transparent"};cursor:pointer;"></button>`
              )
              .join("")}
            <label for="gsCustomColor" title="Custom color" style="width:34px;height:34px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;">
              &#9998;
              <input type="color" id="gsCustomColor" value="${gsEsc(th.primaryColor)}" style="position:absolute;opacity:0;width:0;height:0;pointer-events:none;" />
            </label>
          </div>
        </div>
        <div>
          <label class="field-label">Box Content (Compact / Wide)</label>
          <div style="display:flex;gap:10px;">
            <button class="btn ${th.boxContent === "wide" ? "btn-primary" : ""}" type="button" data-gs-box="wide">Wide</button>
            <button class="btn ${th.boxContent === "compact" ? "btn-primary" : ""}" type="button" data-gs-box="compact">Compact</button>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:20px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "mobile") {
    const m = s.mobile;
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid var(--border);">
        <div style="font-weight:700;">User Mobile App</div>
        <button class="btn btn-primary btn-sm" id="gsOpenAndroidModal" type="button">Register Your Android App</button>
      </div>
      <div style="display:grid;gap:14px;margin-bottom:18px;">
        ${gsField("gsMobUrl", "User Mobile App API URL", m.apiUrl, "url")}
        ${gsField("gsMobPri", "User Mobile App Primary Color Code", m.primaryColor)}
        ${gsField("gsMobSec", "User Mobile App Secondary Color Code", m.secondaryColor)}
      </div>
      <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "panel") {
    const p = s.panel;
    return `
      <div style="display:grid;gap:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:12px;border-bottom:1px solid var(--border);flex-wrap:wrap;">
          <div style="font-weight:600;">User Login Option</div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;">
            ${gsCheck("gsPanStu", "Student Login", p.studentLogin)}
            ${gsCheck("gsPanPar", "Parent Login", p.parentLogin)}
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:12px;border-bottom:1px solid var(--border);flex-wrap:wrap;">
          <div style="font-weight:600;">Additional Username Option For Student Login</div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;">
            ${gsCheck("gsPanStuAdm", "Admission No", p.stuAdmNo)}
            ${gsCheck("gsPanStuMob", "Mobile Number", p.stuMobile)}
            ${gsCheck("gsPanStuMail", "Email", p.stuEmail)}
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:12px;border-bottom:1px solid var(--border);flex-wrap:wrap;">
          <div style="font-weight:600;">Additional Username Option For Parent Login</div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;">
            ${gsCheck("gsPanParMob", "Mobile Number", p.parMobile)}
            ${gsCheck("gsPanParMail", "Email", p.parEmail)}
          </div>
        </div>
        ${gsSwitchRow("gsPanTime", "Allow Student To Add Timeline", p.studentTimeline)}
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "fees") {
    const f = s.fees;
    return `
      ${gsSwitchRow("gsFeeOff", "Offline Bank Payment In Student Panel", f.offlineBankPayment)}
      <div style="margin:14px 0;">
        <label class="field-label" for="gsFeeInstr">Offline Bank Payment Instruction</label>
        <textarea class="field-input" id="gsFeeInstr" rows="3">${gsEsc(f.offlineInstruction)}</textarea>
      </div>
      ${gsSwitchRow("gsFeeLock", "Lock Student Panel If Fees Remaining", f.lockStudentPanel)}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
        <div style="font-weight:600;">Print Fees Receipt For</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;">
          ${gsCheck("gsFeeOffice", "Office Copy", f.printOfficeCopy)}
          ${gsCheck("gsFeeStu", "Student Copy", f.printStudentCopy)}
          ${gsCheck("gsFeeBank", "Bank Copy", f.printBankCopy)}
        </div>
      </div>
      <div style="max-width:280px;margin:14px 0;">
        ${gsField("gsFeeDays", "Carry Forward Fees Due Days", f.carryForwardDays, "number", true)}
      </div>
      ${gsSwitchRow("gsFeeSingle", "Single Page Fees Print", f.singlePagePrint)}
      ${gsSwitchRow("gsFeeBack", "Collect Fees In Back Date", f.collectBackDate)}
      ${gsSwitchRow("gsFeeDisc", "Student / Guardian Panel Fees Discount", f.panelFeesDiscount)}
      ${gsSwitchRow("gsFeePrev", "Display Previous Fees", f.displayPrevFees)}
      ${gsSwitchRow("gsFeePart", "Allow Student To Add Partial Payment", f.partialPayment)}
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "id-gen") {
    const idg = s.idGen;
    const digitOpts = ["Select", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
    return `
      <h4 style="margin-bottom:6px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Student Admission No. Auto Generation</h4>
      ${gsSwitchRow("gsIdAdm", "Auto Admission No.", idg.autoAdmission)}
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin:14px 0 22px;">
        ${gsField("gsIdAdmPre", "Admission No. Prefix", idg.admissionPrefix, "text", true)}
        ${gsSelect("gsIdAdmDig", "Admission No. Digit", idg.admissionDigits || "Select", digitOpts, true)}
        ${gsField("gsIdAdmStart", "Admission Start From", idg.admissionStart, "text", true)}
      </div>
      <h4 style="margin-bottom:6px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Staff ID Auto Generation</h4>
      ${gsSwitchRow("gsIdStf", "Auto Staff ID", idg.autoStaffId)}
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:14px;">
        ${gsField("gsIdStfPre", "Staff ID Prefix", idg.staffPrefix, "text", true)}
        ${gsSelect("gsIdStfDig", "Staff No. Digit", idg.staffDigits || "Select", digitOpts, true)}
        ${gsField("gsIdStfStart", "Staff ID Start From", idg.staffStart, "text", true)}
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "attendance") {
    const a = s.attendance;
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;align-items:center;">
        <div>
          <label class="field-label">Attendance</label>
          <div style="display:flex;gap:16px;padding:6px 0;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="gsAttMode" value="Day Wise" ${a.type === "Day Wise" ? "checked" : ""} /> Day Wise</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="gsAttMode" value="Period Wise" ${a.type === "Period Wise" ? "checked" : ""} /> Period Wise</label>
          </div>
        </div>
        ${gsSwitchRow("gsAttBio", "QR Code / Barcode / Biometric Attendance", a.biometricQr)}
        ${gsField("gsAttDev", "Devices (Separate By Comma)", a.devices)}
        ${gsField("gsAttLow", "Low Attendance Limit (%)", a.lowAttendanceLimit, "number")}
      </div>

      <h4 style="margin:20px 0 10px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Class Attendance Time For Auto Attendance Submission (Day Wise With Cron Setting)</h4>
      <div style="margin-bottom:12px;">${gsCheck("gsAttCopy", "Copy First Detail For All", a.copyFirst)}</div>
      <div class="table-wrap" style="margin-bottom:18px;">
        <table>
          <thead><tr><th>Class</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead>
          <tbody>
            ${Object.entries(a.classTimes)
              .map(
                ([cls, secs]) => `
              <tr>
                <td><strong>${gsEsc(cls)}</strong></td>
                ${["A", "B", "C", "D"]
                  .map(
                    (sec) => `<td><input class="field-input" type="time" data-att-cls="${gsEsc(cls)}" data-att-sec="${sec}" value="${gsEsc(secs[sec])}" style="min-width:110px;" /></td>`
                  )
                  .join("")}
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <button class="btn btn-sm ${s.attSubTab === "staff" ? "btn-primary" : ""}" type="button" data-att-sub="staff">Staff</button>
        <button class="btn btn-sm ${s.attSubTab === "student" ? "btn-primary" : ""}" type="button" data-att-sub="student">Student</button>
      </div>
      ${
        s.attSubTab === "staff"
          ? `<div style="display:grid;gap:12px;">
              ${a.staffRoles
                .map(
                  (r) => `
                <div style="border:1px solid var(--border);border-radius:10px;padding:12px 14px;background:var(--surface-2);">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <strong>Role: ${gsEsc(r.role)}</strong>
                    <button class="btn btn-primary btn-sm" type="button" data-att-role-save="${gsEsc(r.role)}">Update</button>
                  </div>
                  <div style="font-size:13px;color:var(--ink-muted);">
                    Present: ${gsEsc(r.presentFrom)} – ${gsEsc(r.presentTo)} (${gsEsc(r.presentHours)}) &nbsp;|&nbsp;
                    Late: ${gsEsc(r.lateFrom)} – ${gsEsc(r.lateTo)} &nbsp;|&nbsp;
                    Half Day: ${gsEsc(r.halfFrom)} – ${gsEsc(r.halfTo)}
                  </div>
                </div>`
                )
                .join("")}
            </div>`
          : `<div class="panel-sub" style="padding:12px 0;">Student attendance follows the Class Attendance Time table above.</div>`
      }
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "gdrive") {
    const gd = s.gdrive;
    return `
      <div style="display:grid;gap:14px;">
        ${gsField("gsGdId", "Client ID", gd.clientId, "text", true)}
        ${gsField("gsGdKey", "API Key", gd.apiKey, "text", true)}
        ${gsField("gsGdProj", "Project Number/APP ID", gd.projectNumber, "text", true)}
      </div>
      ${gsSwitchRow("gsGdStatus", "Status *", gd.status)}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;">
        <div style="font-weight:600;">Allow Students, Parents and Staff to Upload Student Document through Google Drive <span class="req">*</span></div>
        <div style="display:flex;gap:18px;align-items:center;">
          <label style="display:inline-flex;align-items:center;gap:8px;">Student <label class="switch"><input type="checkbox" id="gsGdStu" ${gd.allowStudent ? "checked" : ""} /><span class="switch-slider"></span></label></label>
          <label style="display:inline-flex;align-items:center;gap:8px;">Guardian <label class="switch"><input type="checkbox" id="gsGdGua" ${gd.allowGuardian ? "checked" : ""} /><span class="switch-slider"></span></label></label>
          <label style="display:inline-flex;align-items:center;gap:8px;">Staff <label class="switch"><input type="checkbox" id="gsGdStf" ${gd.allowStaff ? "checked" : ""} /><span class="switch-slider"></span></label></label>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "whatsapp") {
    const waSection = (key, title, data) => `
      <div style="padding-bottom:16px;margin-bottom:16px;border-bottom:1px solid var(--border);">
        <h4 style="margin-bottom:8px;font-size:14px;">${gsEsc(title)}</h4>
        ${gsSwitchRow(`gsWa_${key}_en`, "Whatsapp Link", data.enabled)}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px;">
          ${gsField(`gsWa_${key}_mob`, "Mobile No.", data.mobile)}
          ${gsField(`gsWa_${key}_from`, "Time From", data.from, "time")}
          ${gsField(`gsWa_${key}_to`, "Time To", data.to, "time")}
        </div>
      </div>
    `;
    return `
      ${waSection("front", "Front Site", s.whatsapp.front)}
      ${waSection("admin", "Admin Panel", s.whatsapp.admin)}
      ${waSection("panel", "Student / Guardian Panel", s.whatsapp.panel)}
      <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "chat") {
    const c = s.chat;
    return `
      ${gsSwitchRow("gsChatStu", "Allow Student to Delete Chat", c.studentDelete)}
      ${gsSwitchRow("gsChatGua", "Allow Guardian to Delete Chat", c.guardianDelete)}
      ${gsSwitchRow("gsChatStf", "Allow Staff to Delete chat", c.staffDelete)}
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  if (t === "maintenance") {
    const mt = s.maintenance;
    return `
      ${gsSwitchRow("gsMtEn", "Maintenance Mode", mt.enabled, "Temporarily disable student and parent login during updates")}
      <div style="margin-top:14px;">
        <label class="field-label" for="gsMtMsg">Maintenance Message</label>
        <textarea class="field-input" id="gsMtMsg" rows="3">${gsEsc(mt.message)}</textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
    `;
  }

  // misc
  const mc = s.misc;
  return `
    <h4 style="margin-bottom:6px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Online Examination</h4>
    ${gsSwitchRow("gsMiscOnlyQ", "Show Me Only My Question", mc.onlyMyQuestion)}

    <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--border);">
      <div style="font-weight:600;">ID Card Scan Code — Scan Type</div>
      <div style="display:flex;gap:16px;">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="gsScanType" value="Barcode" ${mc.scanType === "Barcode" ? "checked" : ""} /> Barcode</label>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="gsScanType" value="QR Code" ${mc.scanType === "QR Code" ? "checked" : ""} /> QR Code</label>
      </div>
    </div>

    <h4 style="margin:16px 0 6px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Examinations &amp; Visibility</h4>
    ${gsSwitchRow("gsMiscExamFront", "Exam Result Page In Front Site", mc.examResultFront)}
    ${gsSwitchRow("gsMiscAdmit", "Download Admit Card In Student / Parent Panel", mc.downloadAdmitCard)}
    ${gsSwitchRow("gsMiscTeacher", "Teacher Restricted Mode", mc.teacherRestricted)}
    ${gsSwitchRow("gsMiscSuper", "Superadmin Visibility", mc.superadminVisibility)}
    ${gsSwitchRow("gsMiscEvent", "Event Reminder", mc.eventReminder)}
    <div style="margin:14px 0;">
      ${gsField("gsMiscLeaveEmail", "Staff Apply Leave Notification Email", mc.staffLeaveEmail, "email")}
    </div>

    <h4 style="margin:16px 0 6px;font-size:13.5px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:.04em;">Multi Class</h4>
    ${gsSwitchRow("gsMiscMulti", "Enable Multi Class Selection In Student Admission Form", mc.multiClassAdmission)}

    <div style="display:flex;justify-content:flex-end;margin-top:18px;"><button class="btn btn-primary" id="gsSaveBtn" type="button">Save</button></div>
  `;
}

function saveGeneralTab() {
  const s = generalSettingsState;
  const t = s.activeTab;
  const val = (id) => document.getElementById(id)?.value?.trim() ?? "";
  const chk = (id) => Boolean(document.getElementById(id)?.checked);

  if (t === "general") {
    const name = val("gsName");
    if (!name || !val("gsAddr") || !val("gsPhone") || !val("gsEmail")) {
      showToast("Please fill all required General Setting fields");
      return;
    }
    Object.assign(s.general, {
      schoolName: name,
      schoolCode: val("gsCode"),
      address: val("gsAddr"),
      phone: val("gsPhone"),
      email: val("gsEmail"),
      session: val("gsSession"),
      sessionStartMonth: val("gsMonth"),
      dateFormat: val("gsDateFmt"),
      timezone: val("gsTz"),
      startDayOfWeek: val("gsWeek"),
      currencyFormat: val("gsCurrFmt"),
      baseUrl: val("gsBaseUrl"),
      uploadPath: val("gsUploadPath"),
    });
    SCHOOL_CONFIG.name = name;
    document.getElementById("brandName").textContent = name;
    document.title = `General Setting — ${name}`;
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
    if (initials) {
      SCHOOL_CONFIG.shortCode = initials;
      const logoEl = document.getElementById("brandLogo");
      if (logoEl && !logoEl.querySelector("img")) logoEl.textContent = initials;
    }
  } else if (t === "theme") {
    document.documentElement.setAttribute("data-theme", s.theme.mode);
    document.documentElement.style.setProperty("--brand", s.theme.primaryColor);
    document.body.classList.toggle("sidebar-mini", s.theme.sideMenu === "mini");
    const themeBtn = document.getElementById("themeBtn");
    if (themeBtn) themeBtn.textContent = s.theme.mode === "dark" ? "Light" : "Dark";
  } else if (t === "mobile") {
    Object.assign(s.mobile, {
      apiUrl: val("gsMobUrl"),
      primaryColor: val("gsMobPri"),
      secondaryColor: val("gsMobSec"),
    });
  } else if (t === "panel") {
    Object.assign(s.panel, {
      studentLogin: chk("gsPanStu"),
      parentLogin: chk("gsPanPar"),
      stuAdmNo: chk("gsPanStuAdm"),
      stuMobile: chk("gsPanStuMob"),
      stuEmail: chk("gsPanStuMail"),
      parMobile: chk("gsPanParMob"),
      parEmail: chk("gsPanParMail"),
      studentTimeline: chk("gsPanTime"),
    });
  } else if (t === "fees") {
    Object.assign(s.fees, {
      offlineBankPayment: chk("gsFeeOff"),
      offlineInstruction: val("gsFeeInstr"),
      lockStudentPanel: chk("gsFeeLock"),
      printOfficeCopy: chk("gsFeeOffice"),
      printStudentCopy: chk("gsFeeStu"),
      printBankCopy: chk("gsFeeBank"),
      carryForwardDays: Number(val("gsFeeDays")) || 0,
      singlePagePrint: chk("gsFeeSingle"),
      collectBackDate: chk("gsFeeBack"),
      panelFeesDiscount: chk("gsFeeDisc"),
      displayPrevFees: chk("gsFeePrev"),
      partialPayment: chk("gsFeePart"),
    });
  } else if (t === "id-gen") {
    Object.assign(s.idGen, {
      autoAdmission: chk("gsIdAdm"),
      admissionPrefix: val("gsIdAdmPre"),
      admissionDigits: val("gsIdAdmDig") === "Select" ? "" : val("gsIdAdmDig"),
      admissionStart: val("gsIdAdmStart"),
      autoStaffId: chk("gsIdStf"),
      staffPrefix: val("gsIdStfPre"),
      staffDigits: val("gsIdStfDig") === "Select" ? "" : val("gsIdStfDig"),
      staffStart: val("gsIdStfStart"),
    });
  } else if (t === "attendance") {
    const modeEl = document.querySelector('input[name="gsAttMode"]:checked');
    Object.assign(s.attendance, {
      type: modeEl ? modeEl.value : "Day Wise",
      biometricQr: chk("gsAttBio"),
      devices: val("gsAttDev"),
      lowAttendanceLimit: val("gsAttLow"),
      copyFirst: chk("gsAttCopy"),
    });
    document.querySelectorAll("[data-att-cls]").forEach((inp) => {
      s.attendance.classTimes[inp.dataset.attCls][inp.dataset.attSec] = inp.value;
    });
  } else if (t === "gdrive") {
    Object.assign(s.gdrive, {
      clientId: val("gsGdId"),
      apiKey: val("gsGdKey"),
      projectNumber: val("gsGdProj"),
      status: chk("gsGdStatus"),
      allowStudent: chk("gsGdStu"),
      allowGuardian: chk("gsGdGua"),
      allowStaff: chk("gsGdStf"),
    });
  } else if (t === "whatsapp") {
    ["front", "admin", "panel"].forEach((k) => {
      s.whatsapp[k] = {
        enabled: chk(`gsWa_${k}_en`),
        mobile: val(`gsWa_${k}_mob`),
        from: val(`gsWa_${k}_from`),
        to: val(`gsWa_${k}_to`),
      };
    });
  } else if (t === "chat") {
    Object.assign(s.chat, {
      studentDelete: chk("gsChatStu"),
      guardianDelete: chk("gsChatGua"),
      staffDelete: chk("gsChatStf"),
    });
  } else if (t === "maintenance") {
    Object.assign(s.maintenance, { enabled: chk("gsMtEn"), message: val("gsMtMsg") });
  } else if (t === "misc") {
    const scanEl = document.querySelector('input[name="gsScanType"]:checked');
    Object.assign(s.misc, {
      onlyMyQuestion: chk("gsMiscOnlyQ"),
      scanType: scanEl ? scanEl.value : "Barcode",
      examResultFront: chk("gsMiscExamFront"),
      downloadAdmitCard: chk("gsMiscAdmit"),
      teacherRestricted: chk("gsMiscTeacher"),
      superadminVisibility: chk("gsMiscSuper"),
      eventReminder: chk("gsMiscEvent"),
      staffLeaveEmail: val("gsMiscLeaveEmail"),
      multiClassAdmission: chk("gsMiscMulti"),
    });
  }

  const label = GENERAL_TABS.find((x) => x.id === t)?.label || "Settings";
  const groupMap = {
    general: "general", "login-bg": "loginBgs", theme: "theme", mobile: "mobile",
    panel: "panel", fees: "fees", "id-gen": "idGen", attendance: "attendance",
    gdrive: "gdrive", whatsapp: "whatsapp", chat: "chat", maintenance: "maintenance", misc: "misc",
  };
  const groupKey = groupMap[t];
  if (groupKey && window.csApi) {
    csApi(`/api/settings/${groupKey}`, {
      method: "PUT",
      body: JSON.stringify({ payload: generalSettingsState[groupKey] }),
    })
      .then(() => showToast(`${label} saved`))
      .catch((err) => showToast(err.message));
  } else {
    showToast(`${label} saved`);
  }
}

window.renderGeneralSettingView = function () {
  const root = document.getElementById("view-general-setting");
  if (!root) return;
  const activeMeta = GENERAL_TABS.find((t) => t.id === generalSettingsState.activeTab) || GENERAL_TABS[0];
  const cardTitle = generalSettingsState.activeTab === "chat" ? "Student / Guardian Panel" : activeMeta.label;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">General Setting</h1>
        <p class="page-sub">System Setting &rarr; ${gsEsc(activeMeta.label)}</p>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:250px 1fr;gap:20px;align-items:start;">
      <div class="panel" style="overflow:hidden;">
        <div style="display:flex;flex-direction:column;">
          ${GENERAL_TABS.map((tab) => {
            const active = tab.id === generalSettingsState.activeTab;
            return `<button type="button" data-gs-tab="${tab.id}" style="text-align:left;padding:12px 18px;border:none;border-bottom:1px solid var(--border);background:${active ? "var(--brand-soft)" : "transparent"};color:${active ? "var(--brand)" : "var(--ink)"};font-weight:${active ? "700" : "500"};cursor:pointer;font-size:14px;">${gsEsc(tab.label)}</button>`;
          }).join("")}
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><div class="panel-title">${gsEsc(cardTitle)}</div></div>
        <div class="panel-body">${renderGeneralTabBody()}</div>
      </div>
    </div>

    ${
      generalSettingsState.showAndroidModal
        ? `<div class="mega-overlay open" id="gsAndroidModal" role="dialog" aria-modal="true">
            <div class="mega-card" style="max-width:520px;padding:0;overflow:hidden;">
              <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                <strong>Register your Android App purchase code</strong>
                <button type="button" id="gsCloseAndroidModal" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
              </div>
              <div style="padding:20px;display:grid;gap:14px;">
                ${gsField("gsAndCode", "Codemeonline Purchase Code For CodeSchool Android App", generalSettingsState.mobile.purchaseCode, "text", true)}
                ${gsField("gsAndEmail", "Your Email Registered With Codemeonline", generalSettingsState.mobile.registeredEmail, "email", true)}
                <div style="display:flex;justify-content:flex-end;margin-top:6px;">
                  <button class="btn btn-primary" id="gsSaveAndroidModal" type="button">Save</button>
                </div>
              </div>
            </div>
          </div>`
        : ""
    }
  `;

  root.querySelectorAll("[data-gs-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      generalSettingsState.activeTab = btn.dataset.gsTab;
      window.renderGeneralSettingView();
    })
  );

  root.querySelectorAll("[data-gs-upload]").forEach((inp) =>
    inp.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const key = inp.dataset.gsUpload;
      const isLogo = generalSettingsState.logos.some((x) => x.key === key);
      const group = isLogo ? "logos" : "loginBgs";
      const target = [...generalSettingsState.logos, ...generalSettingsState.loginBgs].find((x) => x.key === key);
      if (!target) return;

      try {
        const fd = new FormData();
        fd.append("group", group);
        fd.append("key", key);
        fd.append("file", file);
        const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
        const res = await fetch("/api/settings/upload", {
          method: "POST",
          credentials: "same-origin",
          headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
          body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Upload failed");

        target.file = data.file || file.name;
        target.url = data.url;
        if (key === "adminLogo" || key === "adminSmall") {
          const logoEl = document.getElementById("brandLogo");
          if (logoEl) {
            logoEl.style.background = "transparent";
            logoEl.innerHTML = `<img src="${target.url}" alt="School Logo" style="width:100%;height:100%;object-fit:contain;border-radius:8px;" />`;
          }
        }
        showToast(`${target.title} saved (${target.file})`);
        window.renderGeneralSettingView();
      } catch (err) {
        showToast(err.message);
      }
    })
  );

  root.querySelectorAll("[data-gs-theme-mode]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.theme.mode = b.dataset.gsThemeMode;
      window.renderGeneralSettingView();
    })
  );
  root.querySelectorAll("[data-gs-skin]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.theme.skin = b.dataset.gsSkin;
      window.renderGeneralSettingView();
    })
  );
  root.querySelectorAll("[data-gs-sidemenu]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.theme.sideMenu = b.dataset.gsSidemenu;
      window.renderGeneralSettingView();
    })
  );
  root.querySelectorAll("[data-gs-color]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.theme.primaryColor = b.dataset.gsColor;
      window.renderGeneralSettingView();
    })
  );
  root.querySelectorAll("[data-gs-box]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.theme.boxContent = b.dataset.gsBox;
      window.renderGeneralSettingView();
    })
  );
  document.getElementById("gsCustomColor")?.addEventListener("change", (e) => {
    generalSettingsState.theme.primaryColor = e.target.value;
    window.renderGeneralSettingView();
  });

  document.getElementById("gsOpenAndroidModal")?.addEventListener("click", () => {
    generalSettingsState.showAndroidModal = true;
    window.renderGeneralSettingView();
  });
  document.getElementById("gsCloseAndroidModal")?.addEventListener("click", () => {
    generalSettingsState.showAndroidModal = false;
    window.renderGeneralSettingView();
  });
  document.getElementById("gsSaveAndroidModal")?.addEventListener("click", () => {
    const code = document.getElementById("gsAndCode")?.value?.trim() || "";
    const email = document.getElementById("gsAndEmail")?.value?.trim() || "";
    if (!code || !email) {
      showToast("Please enter Codemeonline purchase code and email");
      return;
    }
    generalSettingsState.mobile.purchaseCode = code;
    generalSettingsState.mobile.registeredEmail = email;
    generalSettingsState.showAndroidModal = false;
    showToast("Android App registered with Codemeonline");
    window.renderGeneralSettingView();
  });

  root.querySelectorAll("[data-att-sub]").forEach((b) =>
    b.addEventListener("click", () => {
      generalSettingsState.attSubTab = b.dataset.attSub;
      window.renderGeneralSettingView();
    })
  );
  root.querySelectorAll("[data-att-role-save]").forEach((b) =>
    b.addEventListener("click", () => showToast(`Updated ${b.dataset.attRoleSave} attendance schedule`))
  );

  document.getElementById("gsSaveBtn")?.addEventListener("click", saveGeneralTab);
};
