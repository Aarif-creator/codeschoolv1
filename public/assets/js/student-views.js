// Student Information Views (EduDash craft + Smart School fields, Phase 1 mock state)

const STU_ICONS = {
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  ban: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m4.9 4.9 14.2 14.2"/></svg>`,
  restore: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>`,
  fees: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  exam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/></svg>`,
  doc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  flag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
};

const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5"];
const SECTIONS = ["A", "B", "C"];
const FEE_GROUPS = [
  { id: "fg1", name: "Class 1–5 Tuition Fee (Monthly)", amount: 450 },
  { id: "fg2", name: "Admission & Registration", amount: 1200 },
  { id: "fg3", name: "Transport / Bus Fee", amount: 180 },
];
const FEE_DISCOUNTS = [
  { id: "fd1", name: "Sibling Discount (10%)" },
  { id: "fd2", name: "Class Topper Discount (15%)" },
  { id: "fd3", name: "Staff Ward Concession" },
];

const mkStudent = (id, adm, roll, cls, sec, first, last, gender, dob, cat, mobile, father, house, status = "Active", reason = "") => ({
  id,
  admissionNo: adm,
  rollNo: roll,
  className: cls,
  section: sec,
  firstName: first,
  lastName: last,
  gender,
  dob,
  category: cat,
  religion: "General",
  caste: last,
  mobile,
  email: `${first.toLowerCase()}.${last.toLowerCase()}@school.edu`,
  admissionDate: "2025-04-01",
  bloodGroup: ["O+", "A+", "B+", "AB+"][id % 4],
  house,
  height: "4'4\"",
  weight: "30 kg",
  medicalHistory: id % 3 === 0 ? "Mild seasonal allergy" : "None",
  rte: id % 4 === 0 ? "Yes" : "No",
  behaviourScore: 25 + (id * 3) % 20,
  fatherName: father,
  fatherPhone: mobile,
  fatherOccupation: ["Engineer", "Business", "Lawyer", "Teacher", "Doctor"][id % 5],
  motherName: `Mrs. ${last}`,
  motherPhone: mobile,
  motherOccupation: "Homemaker",
  guardianType: "Father",
  guardianName: father,
  guardianRelation: "Father",
  guardianPhone: mobile,
  guardianEmail: `${last.toLowerCase()}.family@example.com`,
  currentAddress: `${10 + id * 4} Main Street, North Wing`,
  permanentAddress: `${10 + id * 4} Main Street, North Wing`,
  status,
  disableReason: reason,
  extraClasses: id % 4 === 1 ? [`Class ${((id + 1) % 5) + 1} (${SECTIONS[id % 3]})`] : [],
  feeGroups: ["fg1", "fg2"],
  feeDiscounts: id % 2 === 0 ? ["fd1"] : [],
  timeline: [
    { date: "04 Dec 2026", title: "Term 1 Report Card Issued", note: "Scored 88.4% overall with A+ in Mathematics." },
    { date: "18 Nov 2026", title: "Inter-House Quiz Runner-Up", note: `Represented ${house} House in annual quiz.` },
    { date: "10 Oct 2026", title: "Monthly Fee Paid", note: "Receipt #5804/1 cleared via Cash (\$450.00)." },
    { date: "01 Apr 2025", title: "Student Admitted", note: `Enrolled in ${cls} (${sec}) for Session 2025-26.` },
  ],
});

const studentState = {
  students: [
    mkStudent(1, "AD180011", "001", "Class 1", "A", "Edward", "Thomas", "Male", "2018-04-08", "OBC", "9826257327", "Olivier Thomas", "Blue"),
    mkStudent(2, "AD180012", "002", "Class 1", "A", "Sneha", "Patel", "Female", "2018-07-15", "General", "9876200001", "Ramesh Patel", "Red"),
    mkStudent(3, "AD180013", "003", "Class 1", "A", "Hariom", "Yadav", "Male", "2018-04-12", "OBC", "7662774343", "Mahesh Yadav", "Green"),
    mkStudent(4, "AD180014", "004", "Class 1", "B", "Nisha", "Sharma", "Female", "2018-09-19", "General", "7875566756", "Nishant Sharma", "Yellow"),
    mkStudent(5, "AD180015", "010", "Class 2", "B", "Seth", "Hallam", "Male", "2017-11-10", "General", "7896784560", "Arthur Hallam", "Green"),
    mkStudent(6, "AD180016", "011", "Class 2", "A", "Floyd", "Miles", "Female", "2017-05-05", "Special", "2095550104", "Robert Miles", "Blue"),
    mkStudent(7, "AD180017", "012", "Class 3", "A", "Aarav", "Verma", "Male", "2016-03-21", "Special", "9811223344", "Suresh Verma", "Yellow"),
    mkStudent(8, "AD180018", "015", "Class 3", "C", "Jane", "Cooper", "Female", "2016-03-17", "SC", "2046584421", "Daniel Cooper", "Red"),
    mkStudent(9, "AD180019", "019", "Class 4", "B", "Ananta", "Patel", "Male", "2015-04-15", "OBC", "7677657356", "Abhi Patel", "Blue"),
    mkStudent(10, "AD180020", "021", "Class 5", "A", "Arun", "Thomas", "Male", "2014-03-11", "General", "8233366611", "Olivier Thomas", "Blue"),
    mkStudent(11, "AD180022", "004", "Class 4", "A", "Kathryn", "Murphy", "Female", "2015-05-05", "General", "2095550104", "David Murphy", "Blue", "Disabled", "Fees Not Paid"),
    mkStudent(12, "AD180025", "007", "Class 2", "A", "Cody", "Fisher", "Male", "2017-02-12", "OBC", "2074459821", "Mark Fisher", "Red", "Disabled", "Regular Absent"),
    mkStudent(13, "AD180028", "009", "Class 3", "B", "Reshma", "Khan", "Female", "2016-11-26", "General", "7764478448", "Ashok Khan", "Green", "Disabled", "Transferred"),
  ],
  nextId: 14,
  filters: { className: "", section: "", keyword: "" },
  disabledFilters: { className: "", section: "", keyword: "" },
  viewMode: "list",
  profileId: null,
  profileTab: "profile",
  editingId: null,
  categories: [
    { id: 1, name: "General" },
    { id: 2, name: "OBC" },
    { id: 3, name: "Special" },
    { id: 4, name: "Physically Challenged" },
    { id: 5, name: "ST" },
    { id: 6, name: "SC" },
  ],
  nextCatId: 7,
  editingCatId: null,
  catSearch: "",
  houses: [
    { id: 1, name: "Blue", desc: "Sapphire House — Sports & Athletics" },
    { id: 2, name: "Red", desc: "Ruby House — Science & Debate" },
    { id: 3, name: "Green", desc: "Emerald House — Eco & Arts" },
    { id: 4, name: "Yellow", desc: "Topaz House — Music & Literature" },
  ],
  nextHouseId: 5,
  editingHouseId: null,
  houseSearch: "",
  reasons: [
    { id: 1, name: "Fees Not Paid" },
    { id: 2, name: "Regular Absent" },
    { id: 3, name: "Transferred" },
    { id: 4, name: "Parent Request" },
  ],
  nextReasonId: 5,
  editingReasonId: null,
  reasonSearch: "",
  onlineSearch: "",
  onlineAdmissions: [
    { id: 101, refNo: "OA-2026-041", firstName: "Rohan", lastName: "Mehta", className: "Class 1", section: "A", fatherName: "Vikram Mehta", dob: "2019-06-14", gender: "Male", category: "General", mobile: "9810445566", formStatus: "Submitted", paymentStatus: "Paid", enrolled: false, createdAt: "06 Dec 2026" },
    { id: 102, refNo: "OA-2026-042", firstName: "Maya", lastName: "Nair", className: "Class 2", section: "A", fatherName: "Suresh Nair", dob: "2018-02-22", gender: "Female", category: "OBC", mobile: "9820112233", formStatus: "Submitted", paymentStatus: "Paid", enrolled: false, createdAt: "06 Dec 2026" },
    { id: 103, refNo: "OA-2026-043", firstName: "Kabir", lastName: "Joshi", className: "Class 1", section: "B", fatherName: "Anil Joshi", dob: "2019-11-03", gender: "Male", category: "General", mobile: "9830778899", formStatus: "Submitted", paymentStatus: "Unpaid", enrolled: false, createdAt: "05 Dec 2026" },
    { id: 104, refNo: "OA-2026-044", firstName: "Zoya", lastName: "Ali", className: "Class 3", section: "A", fatherName: "Imran Ali", dob: "2017-08-19", gender: "Female", category: "General", mobile: "9840556677", formStatus: "Pending", paymentStatus: "Unpaid", enrolled: false, createdAt: "04 Dec 2026" },
    { id: 105, refNo: "OA-2026-045", firstName: "Dev", lastName: "Kapoor", className: "Class 4", section: "B", fatherName: "Rajesh Kapoor", dob: "2016-01-30", gender: "Male", category: "Special", mobile: "9850998877", formStatus: "Submitted", paymentStatus: "Paid", enrolled: true, createdAt: "02 Dec 2026" },
    { id: 106, refNo: "OA-2026-046", firstName: "Tara", lastName: "Sen", className: "Class 5", section: "A", fatherName: "Amit Sen", dob: "2015-09-12", gender: "Female", category: "General", mobile: "9860334455", formStatus: "Submitted", paymentStatus: "Paid", enrolled: false, createdAt: "01 Dec 2026" },
  ],
  multiClassFilters: { className: "", section: "" },
  bulkFilters: { className: "", section: "", keyword: "" },
  bulkSelected: new Set(),
};

function initials(first, last) {
  return `${(first || "?")[0]}${(last || "")[0] || ""}`.toUpperCase();
}

function fullName(s) {
  return `${s.firstName} ${s.lastName}`.trim();
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function filterStudentList(status, f) {
  const kw = f.keyword.trim().toLowerCase();
  return studentState.students.filter((s) => {
    if (s.status !== status) return false;
    if (f.className && s.className !== f.className) return false;
    if (f.section && s.section !== f.section) return false;
    if (!kw) return true;
    return [s.admissionNo, s.rollNo, fullName(s), s.fatherName, s.mobile, s.category].some((v) =>
      String(v || "").toLowerCase().includes(kw)
    );
  });
}

function exportStudentsCsv(list, filename) {
  const header = ["Admission No", "Roll No", "Student Name", "Class", "Section", "DOB", "Gender", "Category", "Mobile", "Status"];
  const rows = list.map((s) => [s.admissionNo, s.rollNo, fullName(s), s.className, s.section, s.dob, s.gender, s.category, s.mobile, s.status]);
  const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${list.length} records`);
}

function openModal(html) {
  closeModal();
  const wrap = document.createElement("div");
  wrap.id = "stuModal";
  wrap.className = "modal-backdrop";
  wrap.innerHTML = `<div class="modal-card">${html}</div>`;
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap) closeModal();
  });
  document.body.appendChild(wrap);
}

function closeModal() {
  const el = document.getElementById("stuModal");
  if (el) el.remove();
}

function openDisableModal(studentId, onDone) {
  const s = studentState.students.find((x) => x.id === studentId);
  if (!s) return;
  openModal(`
    <h3 style="margin-bottom:6px;">Disable / Suspend Student</h3>
    <p class="page-sub" style="margin-bottom:16px;">Select a reason for disabling <strong>${fullName(s)}</strong> (${s.admissionNo}).</p>
    <label class="field-label" for="disableReasonSel">Disable Reason <span class="req">*</span></label>
    <select class="field-input" id="disableReasonSel">
      ${studentState.reasons.map((r) => `<option value="${r.name}">${r.name}</option>`).join("")}
    </select>
    <div class="form-actions">
      <button class="btn" type="button" id="cancelDisBtn">Cancel</button>
      <button class="btn btn-primary" type="button" id="confirmDisBtn">Confirm Disable</button>
    </div>
  `);
  document.getElementById("cancelDisBtn").addEventListener("click", closeModal);
  document.getElementById("confirmDisBtn").addEventListener("click", async () => {
    const reason = document.getElementById("disableReasonSel").value;
    try {
      const data = await csApi(`/api/students/${s.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "Disabled", disableReason: reason }),
      });
      Object.assign(s, data.student);
      closeModal();
      showToast(`${fullName(s)} moved to Disabled Students`);
      if (onDone) onDone();
    } catch (err) { showToast(err.message); }
  });
}

function openImportStudentModal() {
  const root = document.getElementById("view-student-admission");
  if (!root) return;
  const cols = [
    "admission_no *", "roll_no", "first_name *", "last_name", "gender", "dob",
    "category", "religion", "caste", "mobile", "email", "admission_date",
    "blood_group", "house", "height", "weight", "father_name", "father_phone",
    "father_occupation", "mother_name", "mother_phone", "mother_occupation",
    "guardian_type", "guardian_name", "guardian_relation", "guardian_phone",
    "current_address", "permanent_address",
  ];
  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Import Student</h1>
        <p class="page-sub">Dashboard / Student Information / Import Student (CSV)</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <a class="btn btn-primary" href="/api/students/import/sample">&#8681; Download Sample Import File</a>
        <button class="btn" type="button" id="impBackBtn">&larr; Back to Admission</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-head"><div class="panel-title">CSV Format Instructions</div></div>
      <div class="panel-body">
        <ol style="margin:0 0 16px 20px;font-size:14px;color:var(--muted);line-height:1.7;">
          <li>Your CSV file must be saved in <strong>UTF-8</strong> with the exact column headers shown below.</li>
          <li>Format dates as <code>YYYY-MM-DD</code> (e.g. <code>2018-05-14</code>).</li>
          <li>Duplicate <code>admission_no</code> rows are automatically skipped; <code>admission_no</code> and <code>first_name</code> are required.</li>
          <li>Use <code>Male</code> or <code>Female</code> for Gender, and <code>Father</code>, <code>Mother</code>, or <code>Other</code> for Guardian Type.</li>
        </ol>
        <div class="table-wrap" style="overflow-x:auto;">
          <table>
            <thead>
              <tr>${cols.map((c) => `<th style="white-space:nowrap;">${c}</th>`).join("")}</tr>
            </thead>
            <tbody>
              <tr>${cols.map(() => `<td style="color:var(--muted);white-space:nowrap;">Sample Data</td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><div class="panel-title">Select Criteria &amp; Upload CSV</div></div>
      <div class="panel-body">
        <form id="importStuForm">
          <div class="form-grid form-grid-3" style="margin-bottom:16px;">
            <div>
              <label class="field-label">Class <span class="req">*</span></label>
              <select class="field-input" id="impClass">${CLASSES.map((c) => `<option value="${c}">${c}</option>`).join("")}</select>
            </div>
            <div>
              <label class="field-label">Section <span class="req">*</span></label>
              <select class="field-input" id="impSection">${SECTIONS.map((sec) => `<option value="${sec}">${sec}</option>`).join("")}</select>
            </div>
            <div>
              <label class="field-label">Select CSV File <span class="req">*</span></label>
              <input class="field-input" type="file" id="impCsvFile" accept=".csv,.txt" required />
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit" id="impSubmitBtn">&#8679; Import Student</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById("impBackBtn").addEventListener("click", renderStudentAdmissionView);
  document.getElementById("importStuForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = document.getElementById("impCsvFile").files?.[0];
    if (!file) return;
    const btn = document.getElementById("impSubmitBtn");
    btn.disabled = true;
    btn.textContent = "Importing...";
    try {
      const fd = new FormData();
      fd.append("className", document.getElementById("impClass").value);
      fd.append("section", document.getElementById("impSection").value);
      fd.append("file", file);
      const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
      const res = await fetch("/api/students/import", {
        method: "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json", "X-CSRF-TOKEN": csrf },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Import failed");
      if (Array.isArray(data.students) && data.students.length) {
        studentState.students = [...data.students.reverse(), ...studentState.students];
      }
      showToast(`Imported ${data.imported} student(s)${data.skipped ? ` (${data.skipped} skipped)` : ""}`);
      switchView("student-details");
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Import Student";
      showToast(err.message);
    }
  });
}

function openLoginModal(s) {
  openModal(`
    <h3 style="margin-bottom:6px;">Portal Login Details</h3>
    <p class="page-sub" style="margin-bottom:14px;">Credentials for <strong>${fullName(s)}</strong></p>
    <div class="kv-grid" style="grid-template-columns:1fr;gap:10px;">
      <div class="kv-row"><span class="kv-label">Student Username</span><span class="kv-val num">${s.admissionNo.toLowerCase()}</span></div>
      <div class="kv-row"><span class="kv-label">Student Temp Password</span><span class="kv-val num">cs@${s.rollNo || "2026"}</span></div>
      <div class="kv-row"><span class="kv-label">Parent Username</span><span class="kv-val num">parent_${s.admissionNo.toLowerCase()}</span></div>
      <div class="kv-row"><span class="kv-label">Parent Phone</span><span class="kv-val num">${s.guardianPhone || s.mobile}</span></div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" type="button" id="closeLoginBtn">Done</button>
    </div>
  `);
  document.getElementById("closeLoginBtn").addEventListener("click", closeModal);
}

// ---------------------------------------------------------------------------
// 1. Student Details + Full 8-Tab Student Profile
// ---------------------------------------------------------------------------
const PROFILE_FEES = [
  ["Admission Fees", "11 Apr 2026", "Paid", 4500, "5584/1", "Cash", "11 Apr 2026", 0, 0, 4500, 0],
  ["April Month Fees", "10 Apr 2026", "Paid", 450, "5584/2", "Cash", "11 Apr 2026", 0, 0, 450, 0],
  ["Bus / Transport Fees", "10 May 2026", "Paid", 200, "5610/1", "Online", "09 May 2026", 0, 0, 200, 0],
  ["May Month Fees", "10 May 2026", "Paid", 450, "5610/2", "Online", "09 May 2026", 0, 0, 450, 0],
  ["June Month Fees", "10 Jun 2026", "Paid", 450, "5688/1", "Cash", "10 Jun 2026", 0, 0, 450, 0],
  ["July Month Fees", "10 Jul 2026", "Paid", 450, "5720/1", "Card", "08 Jul 2026", 0, 0, 450, 0],
  ["August Month Fees", "10 Aug 2026", "Paid", 450, "5761/1", "Online", "10 Aug 2026", 0, 0, 450, 0],
  ["September Month Fees", "10 Sep 2026", "Paid", 450, "5790/1", "Cash", "12 Sep 2026", 0, 25, 475, 0],
  ["October Month Fees", "10 Oct 2026", "Paid", 450, "5804/1", "Cash", "10 Oct 2026", 0, 0, 450, 0],
  ["November Month Fees", "10 Nov 2026", "Unpaid", 450, "—", "—", "—", 0, 50, 0, 500],
  ["December Month Fees", "10 Dec 2026", "Due", 450, "—", "—", "—", 0, 0, 0, 450],
];

const ATT_MONTHS = [
  ["April 2026", 20, 1, 1, 0, 4, "95%"],
  ["May 2026", 21, 0, 1, 1, 3, "96%"],
  ["June 2026", 12, 1, 0, 0, 12, "92%"],
  ["July 2026", 22, 2, 1, 0, 2, "96%"],
  ["August 2026", 19, 1, 2, 1, 3, "90%"],
  ["September 2026", 21, 2, 1, 0, 2, "95%"],
  ["October 2026", 19, 1, 2, 1, 4, "91%"],
  ["November 2026", 20, 3, 1, 0, 2, "96%"],
  ["December 2026", 6, 0, 0, 0, 2, "100%"],
];

function renderStudentProfile(root, s) {
  const tab = studentState.profileTab;
  const badgeCls = (st) => (st === "Paid" ? "b-paid" : st === "Unpaid" ? "b-overdue" : "b-pending");

  const tabBody = {
    profile: `
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Address &amp; Medical Details</div></div>
        <div class="panel-body">
          <div class="kv-grid">
            <div class="kv-row"><span class="kv-label">Current Address</span><span class="kv-val">${s.currentAddress || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Permanent Address</span><span class="kv-val">${s.permanentAddress || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Blood Group</span><span class="kv-val">${s.bloodGroup || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Height / Weight</span><span class="kv-val">${s.height || "—"} / ${s.weight || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Medical History</span><span class="kv-val">${s.medicalHistory || "None"}</span></div>
            <div class="kv-row"><span class="kv-label">Admission Date</span><span class="kv-val">${formatDate(s.admissionDate)}</span></div>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Parent &amp; Guardian Detail</div></div>
        <div class="panel-body">
          <div class="kv-grid">
            <div class="kv-row"><span class="kv-label">Father Name</span><span class="kv-val">${s.fatherName || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Father Phone / Job</span><span class="kv-val">${s.fatherPhone || "—"} (${s.fatherOccupation || "—"})</span></div>
            <div class="kv-row"><span class="kv-label">Mother Name</span><span class="kv-val">${s.motherName || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Mother Phone / Job</span><span class="kv-val">${s.motherPhone || "—"} (${s.motherOccupation || "—"})</span></div>
            <div class="kv-row"><span class="kv-label">Guardian (${s.guardianRelation || "Guardian"})</span><span class="kv-val">${s.guardianName || "—"}</span></div>
            <div class="kv-row"><span class="kv-label">Guardian Phone / Email</span><span class="kv-val">${s.guardianPhone || "—"} • ${s.guardianEmail || "—"}</span></div>
          </div>
        </div>
      </div>
    `,
    fees: `
      <div class="panel">
        <div class="panel-head">
          <div><div class="panel-title">Student Fees Ledger</div><div class="panel-sub">Session 2026-27 complete fee breakdown</div></div>
          <strong class="num" style="color:var(--rose)">Balance: \$950.00</strong>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Fees</th><th>Due Date</th><th>Status</th><th>Amount</th><th>Payment ID</th><th>Mode</th><th>Date</th><th>Fine</th><th>Paid</th><th>Balance</th></tr></thead>
            <tbody>
              ${PROFILE_FEES.map(
                ([name, due, st, amt, pid, mode, dt, , fine, paid, bal]) => `
                <tr>
                  <td><strong>${name}</strong></td>
                  <td>${due}</td>
                  <td><span class="badge ${badgeCls(st)}">${st}</span></td>
                  <td class="num">\$${amt.toFixed(2)}</td>
                  <td class="num">${pid}</td>
                  <td>${mode}</td>
                  <td>${dt}</td>
                  <td class="num">\$${fine.toFixed(2)}</td>
                  <td class="num">\$${paid.toFixed(2)}</td>
                  <td class="num"><strong>\$${bal.toFixed(2)}</strong></td>
                </tr>`
              ).join("")}
              <tr style="background:var(--surface-2);font-weight:700;">
                <td colspan="3">Grand Total</td>
                <td class="num">\$8,750.00</td>
                <td colspan="3"></td>
                <td class="num">\$75.00</td>
                <td class="num">\$7,875.00</td>
                <td class="num">\$950.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
    exam: `
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div><div class="panel-title">Term 1 Examination (Oct 2026)</div><div class="panel-sub">Rank #3 in ${s.className} (${s.section})</div></div><span class="badge b-paid">Passed • 88.6%</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Max Marks</th><th>Min Marks</th><th>Obtained</th><th>Grade</th><th>Remark</th></tr></thead>
            <tbody>
              <tr><td>Mathematics</td><td class="num">100</td><td class="num">35</td><td class="num">94</td><td><span class="badge b-paid">A+</span></td><td>Top Scorer</td></tr>
              <tr><td>English Literature</td><td class="num">100</td><td class="num">35</td><td class="num">87</td><td><span class="badge b-paid">A</span></td><td>Very Good</td></tr>
              <tr><td>General Science</td><td class="num">100</td><td class="num">35</td><td class="num">90</td><td><span class="badge b-paid">A+</span></td><td>Strong Practicals</td></tr>
              <tr><td>Social Studies</td><td class="num">100</td><td class="num">35</td><td class="num">84</td><td><span class="badge b-paid">A</span></td><td>Good</td></tr>
              <tr><td>Computer Science</td><td class="num">100</td><td class="num">35</td><td class="num">88</td><td><span class="badge b-paid">A</span></td><td>Consistent</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Unit Test 1 (Jul 2026)</div><span class="badge b-paid">Passed • 85.0%</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>Max Marks</th><th>Min Marks</th><th>Obtained</th><th>Grade</th></tr></thead>
            <tbody>
              <tr><td>Mathematics</td><td class="num">50</td><td class="num">18</td><td class="num">45</td><td><span class="badge b-paid">A+</span></td></tr>
              <tr><td>English</td><td class="num">50</td><td class="num">18</td><td class="num">41</td><td><span class="badge b-paid">A</span></td></tr>
              <tr><td>Science</td><td class="num">50</td><td class="num">18</td><td class="num">42</td><td><span class="badge b-paid">A</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
    cbse: `
      <div class="panel">
        <div class="panel-head"><div><div class="panel-title">CBSE Examination &amp; Co-Scholastic Observations</div><div class="panel-sub">Term I &amp; Periodic Assessment</div></div><span class="badge b-paid">Grade A1</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Subject / Area</th><th>Periodic Test (10)</th><th>Notebook (5)</th><th>Enrichment (5)</th><th>Half Yearly (80)</th><th>Total (100)</th><th>Grade</th></tr></thead>
            <tbody>
              <tr><td>English (001)</td><td class="num">9</td><td class="num">5</td><td class="num">5</td><td class="num">72</td><td class="num">91</td><td><span class="badge b-paid">A1</span></td></tr>
              <tr><td>Mathematics (041)</td><td class="num">10</td><td class="num">5</td><td class="num">5</td><td class="num">75</td><td class="num">95</td><td><span class="badge b-paid">A1</span></td></tr>
              <tr><td>Science (086)</td><td class="num">9</td><td class="num">4</td><td class="num">5</td><td class="num">70</td><td class="num">88</td><td><span class="badge b-paid">A2</span></td></tr>
              <tr><td>Work Education &amp; Art</td><td colspan="4" class="stu-sub">Co-Scholastic Observation</td><td>—</td><td><span class="badge b-paid">A</span></td></tr>
              <tr><td>Discipline &amp; Attendance</td><td colspan="4" class="stu-sub">Teacher Observation</td><td>—</td><td><span class="badge b-paid">A</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
    attendance: `
      <div class="att-mini-grid">
        <div class="att-mini-card"><div class="stu-sub">Total Present</div><div class="num" style="color:var(--emerald)">160</div></div>
        <div class="att-mini-card"><div class="stu-sub">Total Late</div><div class="num" style="color:var(--brand)">11</div></div>
        <div class="att-mini-card"><div class="stu-sub">Total Absent</div><div class="num" style="color:var(--rose)">9</div></div>
        <div class="att-mini-card"><div class="stu-sub">Half Day</div><div class="num" style="color:var(--orange)">3</div></div>
        <div class="att-mini-card"><div class="stu-sub">Holidays</div><div class="num">33</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Session 2026-27 Attendance Register</div><span class="stu-sub">Apr 2026 – Dec 2026</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Month</th><th>Present (P)</th><th>Late (L)</th><th>Absent (A)</th><th>Half Day (F)</th><th>Holidays (H)</th><th>Attendance %</th></tr></thead>
            <tbody>
              ${ATT_MONTHS.map(
                ([m, p, l, a, f, h, pct]) =>
                  `<tr><td><strong>${m}</strong></td><td class="num">${p}</td><td class="num">${l}</td><td class="num">${a}</td><td class="num">${f}</td><td class="num">${h}</td><td><span class="badge b-paid">${pct}</span></td></tr>`
              ).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `,
    documents: `
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Submitted Documents</div><div class="panel-sub">5 verified records</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Document Title</th><th>File Name</th><th>Uploaded On</th><th style="text-align:right">Status</th></tr></thead>
            <tbody>
              <tr><td>Birth Certificate</td><td class="stu-sub">birth_cert_${s.admissionNo}.pdf</td><td>${formatDate(s.admissionDate)}</td><td style="text-align:right"><span class="badge b-paid">Verified</span></td></tr>
              <tr><td>Transfer Certificate (TC)</td><td class="stu-sub">transfer_cert_${s.admissionNo}.pdf</td><td>${formatDate(s.admissionDate)}</td><td style="text-align:right"><span class="badge b-paid">Verified</span></td></tr>
              <tr><td>Previous Class Marksheet</td><td class="stu-sub">marksheet_${s.admissionNo}.pdf</td><td>${formatDate(s.admissionDate)}</td><td style="text-align:right"><span class="badge b-paid">Verified</span></td></tr>
              <tr><td>Student ID / National ID</td><td class="stu-sub">national_id_${s.admissionNo}.pdf</td><td>${formatDate(s.admissionDate)}</td><td style="text-align:right"><span class="badge b-paid">Verified</span></td></tr>
              <tr><td>Medical Fitness Form</td><td class="stu-sub">medical_${s.admissionNo}.pdf</td><td>${formatDate(s.admissionDate)}</td><td style="text-align:right"><span class="badge b-pending">Pending</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
    timeline: `
      <div class="panel">
        <div class="panel-head">
          <div><div class="panel-title">Student Timeline</div><div class="panel-sub">Academic, fee, and activity milestones</div></div>
        </div>
        <div class="panel-body">
          <form id="timelineAddForm" style="display:flex;gap:10px;margin-bottom:18px;">
            <input class="field-input" id="tlTitle" placeholder="Milestone title (e.g. Won Science Fair)" required />
            <input class="field-input" id="tlNote" placeholder="Short note..." />
            <button class="btn btn-primary" type="submit" style="white-space:nowrap;">+ Add Note</button>
          </form>
          <div style="display:grid;gap:12px;">
            ${s.timeline
              .map(
                (t) => `
              <div style="padding:12px 16px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);display:flex;justify-content:space-between;gap:16px;">
                <div><strong>${t.title}</strong><div class="stu-sub">${t.note}</div></div>
                <span class="badge b-paid" style="align-self:flex-start;white-space:nowrap;">${t.date}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `,
    behaviour: `
      <div class="panel">
        <div class="panel-head"><div><div class="panel-title">Student Behaviour Records</div><div class="panel-sub">Conduct &amp; incident history</div></div><span class="badge b-paid">Behaviour Score: ${s.behaviourScore}</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Incident</th><th>Points</th><th>Date</th><th>Recorded By</th><th>Note</th></tr></thead>
            <tbody>
              <tr><td>Helped organize classroom library</td><td><span class="badge b-paid">+10</span></td><td>24 Nov 2026</td><td>Class Teacher</td><td>Commendable teamwork</td></tr>
              <tr><td>Won ${s.house} House sports relay</td><td><span class="badge b-paid">+15</span></td><td>12 Oct 2026</td><td>Sports Coach</td><td>1st place in 100m relay</td></tr>
              <tr><td>Late uniform submission</td><td><span class="badge b-pending">-2</span></td><td>19 Aug 2026</td><td>Discipline Lead</td><td>Verbal reminder issued</td></tr>
              <tr><td>100% July Attendance Award</td><td><span class="badge b-paid">+10</span></td><td>02 Aug 2026</td><td>Admin</td><td>Full attendance for July</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
  };

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Student Details</h1>
        <p class="page-sub">Dashboard / Student Information / <strong>${fullName(s)}</strong></p>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn" type="button" id="backToListBtn">&larr; Back to List</button>
        <button class="btn" type="button" id="loginDetailsBtn">${STU_ICONS.lock} Login Details</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-body">
        <div class="profile-hero">
          <div class="profile-left">
            <div class="stu-avatar lg">${initials(s.firstName, s.lastName)}</div>
            <h2 style="margin-top:12px;font-size:20px;">${fullName(s)}</h2>
            <div class="stu-sub">Admission No: <strong style="color:var(--brand)">${s.admissionNo}</strong></div>
            <div class="stu-sub">Roll No: <strong>${s.rollNo || "—"}</strong> • Behaviour Score: <strong>${s.behaviourScore}</strong></div>
            <div class="profile-actions">
              ${
                s.status === "Active"
                  ? `<button class="btn btn-danger-outline" type="button" id="profDisableBtn">Suspend</button>`
                  : `<button class="btn" type="button" id="profEnableBtn">Re-enable</button>`
              }
              <button class="btn btn-primary" type="button" id="profEditBtn">Edit Student</button>
            </div>
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:16px;">Personal Info</strong>
              <span class="badge ${s.status === "Active" ? "b-paid" : "b-overdue"}">${s.status === "Active" ? "Active" : `Disabled (${s.disableReason})`}</span>
            </div>
            <div class="kv-grid">
              <div class="kv-row"><span class="kv-label">Class</span><span class="kv-val">${s.className} (${s.section})</span></div>
              <div class="kv-row"><span class="kv-label">Gender</span><span class="kv-val">${s.gender}</span></div>
              <div class="kv-row"><span class="kv-label">Date Of Birth</span><span class="kv-val">${formatDate(s.dob)}</span></div>
              <div class="kv-row"><span class="kv-label">Category</span><span class="kv-val">${s.category || "—"}</span></div>
              <div class="kv-row"><span class="kv-label">House</span><span class="kv-val">${s.house || "—"}</span></div>
              <div class="kv-row"><span class="kv-label">RTE / Blood Group</span><span class="kv-val">${s.rte} / ${s.bloodGroup || "—"}</span></div>
              <div class="kv-row"><span class="kv-label">Mobile Number</span><span class="kv-val num">${s.mobile || "—"}</span></div>
              <div class="kv-row"><span class="kv-label">Email</span><span class="kv-val">${s.email || "—"}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="icon-tabs">
      ${[
        ["profile", "Profile", STU_ICONS.user],
        ["fees", "Fees", STU_ICONS.fees],
        ["exam", "Exam", STU_ICONS.exam],
        ["cbse", "CBSE Exam", STU_ICONS.exam],
        ["attendance", "Attendance", STU_ICONS.cal],
        ["documents", "Documents", STU_ICONS.doc],
        ["timeline", "Timeline", STU_ICONS.clock],
        ["behaviour", "Behaviour", STU_ICONS.flag],
      ]
        .map(
          ([k, lbl, ico]) =>
            `<button class="icon-tab ${tab === k ? "active" : ""}" type="button" data-prof-tab="${k}">${ico}${lbl}</button>`
        )
        .join("")}
    </div>

    ${tabBody[tab] || tabBody.profile}
  `;

  document.getElementById("backToListBtn").addEventListener("click", () => {
    studentState.profileId = null;
    renderStudentDetailsView();
  });
  document.getElementById("loginDetailsBtn").addEventListener("click", () => openLoginModal(s));
  document.getElementById("profEditBtn").addEventListener("click", () => {
    studentState.editingId = s.id;
    switchView("student-admission");
  });
  const disBtn = document.getElementById("profDisableBtn");
  if (disBtn) disBtn.addEventListener("click", () => openDisableModal(s.id, renderStudentDetailsView));
  const enBtn = document.getElementById("profEnableBtn");
  if (enBtn) {
    enBtn.addEventListener("click", async () => {
      try {
        const data = await csApi(`/api/students/${s.id}`, {
          method: "PUT",
          body: JSON.stringify({ status: "Active", disableReason: "" }),
        });
        Object.assign(s, data.student);
        showToast(`${fullName(s)} re-enabled`);
        renderStudentDetailsView();
      } catch (err) { showToast(err.message); }
    });
  }
  const tlForm = document.getElementById("timelineAddForm");
  if (tlForm) {
    tlForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("tlTitle").value.trim();
      if (!title) return;
      const nextTimeline = [{
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        title,
        note: document.getElementById("tlNote").value.trim() || "Added by Admin",
      }, ...(s.timeline || [])];
      try {
        const data = await csApi(`/api/students/${s.id}`, {
          method: "PUT",
          body: JSON.stringify({ timeline: nextTimeline }),
        });
        Object.assign(s, data.student);
        showToast("Timeline note added");
        renderStudentDetailsView();
      } catch (err) { showToast(err.message); }
    });
  }
  root.querySelectorAll("[data-prof-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      studentState.profileTab = btn.dataset.profTab;
      renderStudentDetailsView();
    })
  );
}

function renderStudentDetailsView() {
  const root = document.getElementById("view-student-details");
  if (studentState.profileId) {
    const target = studentState.students.find((s) => s.id === studentState.profileId);
    if (target) {
      renderStudentProfile(root, target);
      return;
    }
    studentState.profileId = null;
  }

  const f = studentState.filters;
  const rows = filterStudentList("Active", f);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Student Details</h1>
        <p class="page-sub">Dashboard / Student Information / Student Details</p>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn" type="button" id="exportStuBtn">Export CSV</button>
        <button class="btn btn-primary" type="button" id="addStuTopBtn">+ Add Student</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div class="filter-bar">
          <div>
            <label class="field-label" for="stuFilterClass">Class</label>
            <select class="field-input" id="stuFilterClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${f.className === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="stuFilterSection">Section</label>
            <select class="field-input" id="stuFilterSection">
              <option value="">All</option>
              ${SECTIONS.map((sec) => `<option value="${sec}" ${f.section === sec ? "selected" : ""}>${sec}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="stuFilterKw">Search By Keyword</label>
            <input class="field-input" id="stuFilterKw" type="search" placeholder="Search by name, admission no, roll no, mobile..." value="${f.keyword}" />
          </div>
          <div class="tabs">
            <button class="tab-btn ${studentState.viewMode === "list" ? "active" : ""}" type="button" data-stu-mode="list">List View</button>
            <button class="tab-btn ${studentState.viewMode === "details" ? "active" : ""}" type="button" data-stu-mode="details">Details View</button>
          </div>
        </div>
      </div>
    </div>

    ${
      studentState.viewMode === "list"
        ? `
      <div class="panel">
        <div class="panel-head">
          <div><div class="panel-title">Student List</div><div class="panel-sub">Showing 1 to ${rows.length} of ${rows.length} active students</div></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Admission No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Date of Birth</th>
                <th>Gender</th>
                <th>Mobile Number</th>
                <th>Category</th>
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
                    <td><a class="adm-link" data-open-prof="${s.id}">${s.admissionNo}</a></td>
                    <td>
                      <div class="stu-cell">
                        <div class="stu-avatar">${initials(s.firstName, s.lastName)}</div>
                        <div>
                          <a class="stu-name-link" data-open-prof="${s.id}">${fullName(s)}</a>
                          <div class="stu-sub">Roll No: ${s.rollNo || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td>${s.className} (${s.section})</td>
                    <td>${formatDate(s.dob)}</td>
                    <td>${s.gender}</td>
                    <td class="num">${s.mobile || "—"}</td>
                    <td>${s.category || "—"}</td>
                    <td><span class="badge b-paid">Active</span></td>
                    <td>
                      <div class="icon-actions">
                        <button class="icon-btn primary" type="button" data-tip="View Profile" aria-label="View Profile" data-open-prof="${s.id}">${STU_ICONS.eye}</button>
                        <button class="icon-btn" type="button" data-tip="Edit Student" aria-label="Edit Student" data-edit-stu="${s.id}">${STU_ICONS.edit}</button>
                        <button class="icon-btn danger" type="button" data-tip="Disable Student" aria-label="Disable Student" data-dis-stu="${s.id}">${STU_ICONS.ban}</button>
                      </div>
                    </td>
                  </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="9" style="text-align:center;color:var(--ink-muted)">No matching students found</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`
        : `
      <div class="card-list-grid">
        ${
          rows.length
            ? rows
                .map(
                  (s) => `
            <div class="stu-detail-card">
              <div class="stu-cell" style="align-items:flex-start;">
                <div class="stu-avatar" style="width:52px;height:52px;font-size:17px;">${initials(s.firstName, s.lastName)}</div>
                <div>
                  <a class="stu-name-link" data-open-prof="${s.id}" style="font-size:16px;">${fullName(s)}</a>
                  <div class="stu-detail-meta">
                    <span>Class: <strong>${s.className} (${s.section})</strong></span>
                    <span>Adm No: <strong>${s.admissionNo}</strong></span>
                    <span>DOB: <strong>${formatDate(s.dob)}</strong></span>
                    <span>Guardian: <strong>${s.guardianName || s.fatherName || "—"}</strong></span>
                  </div>
                </div>
              </div>
              <div class="icon-actions">
                <button class="icon-btn primary" type="button" data-tip="View Profile" aria-label="View Profile" data-open-prof="${s.id}">${STU_ICONS.eye}</button>
                <button class="icon-btn" type="button" data-tip="Edit Student" aria-label="Edit Student" data-edit-stu="${s.id}">${STU_ICONS.edit}</button>
                <button class="icon-btn danger" type="button" data-tip="Disable Student" aria-label="Disable Student" data-dis-stu="${s.id}">${STU_ICONS.ban}</button>
              </div>
            </div>`
                )
                .join("")
            : `<div class="panel" style="grid-column:1/-1;"><div class="panel-body" style="text-align:center;color:var(--ink-muted)">No matching students found</div></div>`
        }
      </div>`
    }
  `;

  document.getElementById("addStuTopBtn").addEventListener("click", () => {
    studentState.editingId = null;
    switchView("student-admission");
  });
  document.getElementById("exportStuBtn").addEventListener("click", () => exportStudentsCsv(rows, "students.csv"));
  document.getElementById("stuFilterClass").addEventListener("change", (e) => {
    f.className = e.target.value;
    renderStudentDetailsView();
  });
  document.getElementById("stuFilterSection").addEventListener("change", (e) => {
    f.section = e.target.value;
    renderStudentDetailsView();
  });
  document.getElementById("stuFilterKw").addEventListener("input", (e) => {
    f.keyword = e.target.value;
    renderStudentDetailsView();
    const next = document.getElementById("stuFilterKw");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });
  root.querySelectorAll("[data-stu-mode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      studentState.viewMode = btn.dataset.stuMode;
      renderStudentDetailsView();
    })
  );
  root.querySelectorAll("[data-open-prof]").forEach((el) =>
    el.addEventListener("click", () => {
      studentState.profileId = Number(el.dataset.openProf);
      studentState.profileTab = "profile";
      renderStudentDetailsView();
    })
  );
  root.querySelectorAll("[data-edit-stu]").forEach((btn) =>
    btn.addEventListener("click", () => {
      studentState.editingId = Number(btn.dataset.editStu);
      switchView("student-admission");
    })
  );
  root.querySelectorAll("[data-dis-stu]").forEach((btn) =>
    btn.addEventListener("click", () => openDisableModal(Number(btn.dataset.disStu), renderStudentDetailsView))
  );
}

// ---------------------------------------------------------------------------
// 2. Student Admission (Shared Add + Edit Form)
// ---------------------------------------------------------------------------
function renderStudentAdmissionView() {
  const root = document.getElementById("view-student-admission");
  const editing = studentState.editingId
    ? studentState.students.find((s) => s.id === studentState.editingId)
    : null;
  const s = editing || {
    admissionNo: `AD1800${studentState.nextId + 20}`,
    rollNo: "",
    className: "Class 1",
    section: "A",
    firstName: "",
    lastName: "",
    gender: "Male",
    dob: "",
    category: studentState.categories[0]?.name || "General",
    religion: "",
    caste: "",
    mobile: "",
    email: "",
    admissionDate: new Date().toISOString().slice(0, 10),
    bloodGroup: "O+",
    house: studentState.houses[0]?.name || "Blue",
    height: "",
    weight: "",
    medicalHistory: "",
    fatherName: "",
    fatherPhone: "",
    fatherOccupation: "",
    motherName: "",
    motherPhone: "",
    motherOccupation: "",
    guardianType: "Father",
    guardianName: "",
    guardianRelation: "Father",
    guardianPhone: "",
    guardianEmail: "",
    currentAddress: "",
    permanentAddress: "",
    feeGroups: ["fg1"],
    feeDiscounts: [],
  };

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">${editing ? "Edit Student" : "Student Admission"}</h1>
        <p class="page-sub">Dashboard / Student Information / ${editing ? fullName(editing) : "New Admission"}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        ${editing ? "" : `<button class="btn btn-primary" type="button" id="openImportStuBtn">&#8679; Import Student</button>`}
        <button class="btn" type="button" id="cancelAdmBtn">&larr; Back to Student Details</button>
      </div>
    </div>

    <form id="admissionForm">
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Student Information</div></div>
        <div class="panel-body">
          <div class="form-grid">
            <div><label class="field-label">Admission No <span class="req">*</span></label><input class="field-input" name="admissionNo" value="${s.admissionNo}" required /></div>
            <div><label class="field-label">Roll Number</label><input class="field-input" name="rollNo" value="${s.rollNo}" placeholder="e.g. 015" /></div>
            <div>
              <label class="field-label">Class <span class="req">*</span></label>
              <select class="field-input" name="className">${CLASSES.map((c) => `<option value="${c}" ${s.className === c ? "selected" : ""}>${c}</option>`).join("")}</select>
            </div>
            <div>
              <label class="field-label">Section <span class="req">*</span></label>
              <select class="field-input" name="section">${SECTIONS.map((sec) => `<option value="${sec}" ${s.section === sec ? "selected" : ""}>${sec}</option>`).join("")}</select>
            </div>
            <div><label class="field-label">First Name <span class="req">*</span></label><input class="field-input" name="firstName" value="${s.firstName}" required /></div>
            <div><label class="field-label">Last Name</label><input class="field-input" name="lastName" value="${s.lastName}" /></div>
            <div>
              <label class="field-label">Gender <span class="req">*</span></label>
              <select class="field-input" name="gender">${["Male", "Female", "Other"].map((g) => `<option value="${g}" ${s.gender === g ? "selected" : ""}>${g}</option>`).join("")}</select>
            </div>
            <div><label class="field-label">Date Of Birth <span class="req">*</span></label><input class="field-input" type="date" name="dob" value="${s.dob}" required /></div>
            <div>
              <label class="field-label">Category</label>
              <select class="field-input" name="category">${studentState.categories.map((c) => `<option value="${c.name}" ${s.category === c.name ? "selected" : ""}>${c.name}</option>`).join("")}</select>
            </div>
            <div><label class="field-label">Religion</label><input class="field-input" name="religion" value="${s.religion}" /></div>
            <div><label class="field-label">Caste</label><input class="field-input" name="caste" value="${s.caste}" /></div>
            <div><label class="field-label">Mobile Number</label><input class="field-input" name="mobile" value="${s.mobile}" /></div>
            <div><label class="field-label">Email</label><input class="field-input" type="email" name="email" value="${s.email}" /></div>
            <div><label class="field-label">Admission Date</label><input class="field-input" type="date" name="admissionDate" value="${s.admissionDate}" /></div>
            <div>
              <label class="field-label">Blood Group</label>
              <select class="field-input" name="bloodGroup">${["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((b) => `<option value="${b}" ${s.bloodGroup === b ? "selected" : ""}>${b}</option>`).join("")}</select>
            </div>
            <div>
              <label class="field-label">Student House</label>
              <select class="field-input" name="house">${studentState.houses.map((h) => `<option value="${h.name}" ${s.house === h.name ? "selected" : ""}>${h.name}</option>`).join("")}</select>
            </div>
            <div><label class="field-label">Height</label><input class="field-input" name="height" value="${s.height}" placeholder="e.g. 4'3&quot;" /></div>
            <div><label class="field-label">Weight</label><input class="field-input" name="weight" value="${s.weight}" placeholder="e.g. 28 kg" /></div>
            <div class="col-span-2"><label class="field-label">Medical History</label><input class="field-input" name="medicalHistory" value="${s.medicalHistory}" placeholder="Allergies or notes..." /></div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Parent &amp; Guardian Detail</div></div>
        <div class="panel-body">
          <div class="form-grid form-grid-3" style="margin-bottom:16px;">
            <div><label class="field-label">Father Name</label><input class="field-input" name="fatherName" value="${s.fatherName}" /></div>
            <div><label class="field-label">Father Phone</label><input class="field-input" name="fatherPhone" value="${s.fatherPhone}" /></div>
            <div><label class="field-label">Father Occupation</label><input class="field-input" name="fatherOccupation" value="${s.fatherOccupation}" /></div>
            <div><label class="field-label">Mother Name</label><input class="field-input" name="motherName" value="${s.motherName}" /></div>
            <div><label class="field-label">Mother Phone</label><input class="field-input" name="motherPhone" value="${s.motherPhone}" /></div>
            <div><label class="field-label">Mother Occupation</label><input class="field-input" name="motherOccupation" value="${s.motherOccupation}" /></div>
          </div>
          <div style="margin-bottom:14px;display:flex;gap:18px;align-items:center;font-size:14px;">
            <strong>If Guardian Is <span class="req">*</span></strong>
            ${["Father", "Mother", "Other"]
              .map(
                (t) =>
                  `<label style="display:inline-flex;gap:6px;align-items:center;cursor:pointer;"><input type="radio" name="guardianType" value="${t}" ${s.guardianType === t ? "checked" : ""} /> ${t}</label>`
              )
              .join("")}
          </div>
          <div class="form-grid">
            <div><label class="field-label">Guardian Name <span class="req">*</span></label><input class="field-input" name="guardianName" value="${s.guardianName}" required /></div>
            <div><label class="field-label">Guardian Relation</label><input class="field-input" name="guardianRelation" value="${s.guardianRelation}" /></div>
            <div><label class="field-label">Guardian Phone <span class="req">*</span></label><input class="field-input" name="guardianPhone" value="${s.guardianPhone}" required /></div>
            <div><label class="field-label">Guardian Email</label><input class="field-input" type="email" name="guardianEmail" value="${s.guardianEmail}" /></div>
          </div>
        </div>
      </div>

      <div class="form-grid form-grid-2" style="margin-bottom:20px;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Address Details</div></div>
          <div class="panel-body">
            <div style="margin-bottom:12px;"><label class="field-label">Current Address</label><input class="field-input" name="currentAddress" value="${s.currentAddress}" /></div>
            <div><label class="field-label">Permanent Address</label><input class="field-input" name="permanentAddress" value="${s.permanentAddress}" /></div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">Fees &amp; Discount Details</div></div>
          <div class="panel-body" style="display:grid;gap:10px;font-size:14px;">
            ${FEE_GROUPS.map(
              (fg) =>
                `<label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;"><span><input type="checkbox" class="perm-check" name="feeGroups" value="${fg.id}" ${s.feeGroups.includes(fg.id) ? "checked" : ""} /> &nbsp;${fg.name}</span><strong class="num">\$${fg.amount}.00</strong></label>`
            ).join("")}
            <hr style="border:none;border-top:1px solid var(--border);margin:4px 0;" />
            ${FEE_DISCOUNTS.map(
              (fd) =>
                `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" class="perm-check" name="feeDiscounts" value="${fd.id}" ${s.feeDiscounts.includes(fd.id) ? "checked" : ""} /> ${fd.name}</label>`
            ).join("")}
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn" type="button" id="resetAdmBtn">Cancel</button>
        <button class="btn btn-primary" type="submit">${editing ? "Save Changes" : "Save Admission"}</button>
      </div>
    </form>
  `;

  const form = document.getElementById("admissionForm");
  const goBack = () => {
    studentState.editingId = null;
    switchView("student-details");
  };
  document.getElementById("cancelAdmBtn").addEventListener("click", goBack);
  document.getElementById("resetAdmBtn").addEventListener("click", goBack);
  const impBtn = document.getElementById("openImportStuBtn");
  if (impBtn) impBtn.addEventListener("click", openImportStudentModal);

  form.querySelectorAll('input[name="guardianType"]').forEach((radio) =>
    radio.addEventListener("change", () => {
      if (radio.value === "Father") {
        form.guardianName.value = form.fatherName.value;
        form.guardianPhone.value = form.fatherPhone.value;
        form.guardianRelation.value = "Father";
      } else if (radio.value === "Mother") {
        form.guardianName.value = form.motherName.value;
        form.guardianPhone.value = form.motherPhone.value;
        form.guardianRelation.value = "Mother";
      } else {
        form.guardianRelation.value = "";
      }
    })
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const record = {
      id: editing ? editing.id : studentState.nextId++,
      admissionNo: fd.get("admissionNo").trim(),
      rollNo: fd.get("rollNo").trim(),
      className: fd.get("className"),
      section: fd.get("section"),
      firstName: fd.get("firstName").trim(),
      lastName: fd.get("lastName").trim(),
      gender: fd.get("gender"),
      dob: fd.get("dob"),
      category: fd.get("category"),
      religion: fd.get("religion").trim(),
      caste: fd.get("caste").trim(),
      mobile: fd.get("mobile").trim(),
      email: fd.get("email").trim(),
      admissionDate: fd.get("admissionDate"),
      bloodGroup: fd.get("bloodGroup"),
      house: fd.get("house"),
      height: fd.get("height").trim(),
      weight: fd.get("weight").trim(),
      medicalHistory: fd.get("medicalHistory").trim(),
      rte: editing ? editing.rte : "No",
      behaviourScore: editing ? editing.behaviourScore : 30,
      fatherName: fd.get("fatherName").trim(),
      fatherPhone: fd.get("fatherPhone").trim(),
      fatherOccupation: fd.get("fatherOccupation").trim(),
      motherName: fd.get("motherName").trim(),
      motherPhone: fd.get("motherPhone").trim(),
      motherOccupation: fd.get("motherOccupation").trim(),
      guardianType: fd.get("guardianType"),
      guardianName: fd.get("guardianName").trim(),
      guardianRelation: fd.get("guardianRelation").trim(),
      guardianPhone: fd.get("guardianPhone").trim(),
      guardianEmail: fd.get("guardianEmail").trim(),
      currentAddress: fd.get("currentAddress").trim(),
      permanentAddress: fd.get("permanentAddress").trim(),
      status: editing ? editing.status : "Active",
      disableReason: editing ? editing.disableReason : "",
      feeGroups: fd.getAll("feeGroups"),
      feeDiscounts: fd.getAll("feeDiscounts"),
      timeline: editing ? editing.timeline : [{ date: formatDate(fd.get("admissionDate")), title: "Student Admitted", note: `Enrolled in ${fd.get("className")} (${fd.get("section")}).` }],
    };

    try {
      if (editing) {
        const data = await csApi(`/api/students/${editing.id}`, { method: "PUT", body: JSON.stringify(record) });
        Object.assign(editing, data.student);
        studentState.profileId = editing.id;
        showToast(`Updated ${fullName(data.student)}`);
      } else {
        const data = await csApi("/api/students", { method: "POST", body: JSON.stringify(record) });
        studentState.students.unshift(data.student);
        studentState.profileId = data.student.id;
        showToast(`Admitted ${fullName(data.student)} (${data.student.admissionNo})`);
      }
      studentState.editingId = null;
      switchView("student-details");
    } catch (err) {
      showToast(err.message);
    }
  });
}

// ---------------------------------------------------------------------------
// 3. Disabled Students
// ---------------------------------------------------------------------------
function renderDisabledStudentsView() {
  const root = document.getElementById("view-disabled-students");
  const f = studentState.disabledFilters;
  const rows = filterStudentList("Disabled", f);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Disabled Students</h1>
        <p class="page-sub">Dashboard / Student Information / Disabled Students</p>
      </div>
      <button class="btn" type="button" id="exportDisBtn">Export CSV</button>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div class="filter-bar" style="grid-template-columns:180px 150px 1fr;">
          <div>
            <label class="field-label" for="disFilterClass">Class</label>
            <select class="field-input" id="disFilterClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${f.className === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="disFilterSection">Section</label>
            <select class="field-input" id="disFilterSection">
              <option value="">All</option>
              ${SECTIONS.map((sec) => `<option value="${sec}" ${f.section === sec ? "selected" : ""}>${sec}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="disFilterKw">Search By Keyword</label>
            <input class="field-input" id="disFilterKw" type="search" placeholder="Search by name, admission no, reason..." value="${f.keyword}" />
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div><div class="panel-title">Disabled Student List</div><div class="panel-sub">${rows.length} suspended / disabled students</div></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Admission No</th>
              <th>Name</th>
              <th>Class</th>
              <th>Father Name</th>
              <th>Disable Reason</th>
              <th>Mobile Number</th>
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
                  <td><a class="adm-link" data-dis-prof="${s.id}">${s.admissionNo}</a></td>
                  <td>
                    <div class="stu-cell">
                      <div class="stu-avatar">${initials(s.firstName, s.lastName)}</div>
                      <div>
                        <a class="stu-name-link" data-dis-prof="${s.id}">${fullName(s)}</a>
                        <div class="stu-sub">Roll No: ${s.rollNo || "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td>${s.className} (${s.section})</td>
                  <td>${s.fatherName || "—"}</td>
                  <td><span class="badge b-overdue">${s.disableReason || "Disabled"}</span></td>
                  <td class="num">${s.mobile || "—"}</td>
                  <td>
                    <div class="icon-actions">
                      <button class="icon-btn primary" type="button" data-tip="View Profile" aria-label="View Profile" data-dis-prof="${s.id}">${STU_ICONS.eye}</button>
                      <button class="icon-btn" type="button" data-tip="Re-enable Student" aria-label="Re-enable Student" data-reenable="${s.id}">${STU_ICONS.restore}</button>
                    </div>
                  </td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted)">No disabled students found</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("exportDisBtn").addEventListener("click", () => exportStudentsCsv(rows, "disabled_students.csv"));
  document.getElementById("disFilterClass").addEventListener("change", (e) => {
    f.className = e.target.value;
    renderDisabledStudentsView();
  });
  document.getElementById("disFilterSection").addEventListener("change", (e) => {
    f.section = e.target.value;
    renderDisabledStudentsView();
  });
  document.getElementById("disFilterKw").addEventListener("input", (e) => {
    f.keyword = e.target.value;
    renderDisabledStudentsView();
    const next = document.getElementById("disFilterKw");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });
  root.querySelectorAll("[data-dis-prof]").forEach((el) =>
    el.addEventListener("click", () => {
      studentState.profileId = Number(el.dataset.disProf);
      studentState.profileTab = "profile";
      switchView("student-details");
    })
  );
  root.querySelectorAll("[data-reenable]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const target = studentState.students.find((s) => s.id === Number(btn.dataset.reenable));
      if (!target) return;
      try {
        const data = await csApi(`/api/students/${target.id}`, {
          method: "PUT",
          body: JSON.stringify({ status: "Active", disableReason: "" }),
        });
        Object.assign(target, data.student);
        showToast(`${fullName(target)} re-enabled`);
        renderDisabledStudentsView();
      } catch (err) { showToast(err.message); }
    })
  );
}

// ---------------------------------------------------------------------------
// 4. Student Categories, Student House & Disable Reason (Shared 2-Col CRUD)
// ---------------------------------------------------------------------------
const SPLIT_CRUD_META = {
  category: {
    viewId: "view-student-categories",
    pageTitle: "Student Categories",
    addTitle: "Create Category",
    editTitle: "Edit Category",
    listTitle: "Category List",
    fieldLabel: "Category",
    placeholder: "e.g. General, OBC",
    idCol: "Category ID",
    listKey: "categories",
    nextKey: "nextCatId",
    editKey: "editingCatId",
    searchKey: "catSearch",
  },
  house: {
    viewId: "view-student-house",
    pageTitle: "Student House",
    addTitle: "Add School House",
    editTitle: "Edit School House",
    listTitle: "Student House List",
    fieldLabel: "Name",
    placeholder: "e.g. Blue, Red",
    idCol: "House ID",
    hasDesc: true,
    listKey: "houses",
    nextKey: "nextHouseId",
    editKey: "editingHouseId",
    searchKey: "houseSearch",
  },
  reason: {
    viewId: "view-disable-reason",
    pageTitle: "Disable Reason",
    addTitle: "Add Disable Reason",
    editTitle: "Edit Disable Reason",
    listTitle: "Disable Reason List",
    fieldLabel: "Disable Reason",
    placeholder: "e.g. Fees Not Paid",
    idCol: "Reason ID",
    listKey: "reasons",
    nextKey: "nextReasonId",
    editKey: "editingReasonId",
    searchKey: "reasonSearch",
  },
};

function renderSplitCrudView(kind) {
  const m = SPLIT_CRUD_META[kind];
  const root = document.getElementById(m.viewId);
  const list = studentState[m.listKey];
  const editId = studentState[m.editKey];
  const editing = editId ? list.find((x) => x.id === editId) : null;
  const q = studentState[m.searchKey].trim().toLowerCase();
  const filtered = list.filter((x) => !q || x.name.toLowerCase().includes(q) || (x.desc || "").toLowerCase().includes(q));

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">${m.pageTitle}</h1>
        <p class="page-sub">Dashboard / Student Information / ${m.pageTitle}</p>
      </div>
    </div>

    <div class="roles-grid">
      <div class="panel">
        <div class="panel-head"><div class="panel-title">${editing ? m.editTitle : m.addTitle}</div></div>
        <div class="panel-body">
          <form id="chForm">
            <label class="field-label" for="chName">${m.fieldLabel} <span class="req">*</span></label>
            <input class="field-input" id="chName" type="text" placeholder="${m.placeholder}" value="${editing ? editing.name : ""}" required />
            ${
              m.hasDesc
                ? `<div style="margin-top:14px;"><label class="field-label" for="chDesc">Description</label><textarea class="field-input" id="chDesc" rows="3" placeholder="Optional description...">${editing ? editing.desc || "" : ""}</textarea></div>`
                : ""
            }
            <div class="form-actions">
              ${editing ? `<button class="btn" type="button" id="chCancel">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">${editing ? "Update" : "Save"}</button>
            </div>
          </form>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">${m.listTitle}</div>
            <div class="panel-sub">${filtered.length} entries</div>
          </div>
          <input class="field-input" id="chSearch" type="search" style="max-width:240px;padding:7px 12px;" placeholder="Search..." value="${studentState[m.searchKey]}" />
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>${m.fieldLabel}</th>
                <th>${m.hasDesc ? "Description" : m.idCol}</th>
                ${m.hasDesc ? `<th>${m.idCol}</th>` : ""}
                <th style="text-align:right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map(
                        (item) => `
                  <tr>
                    <td><strong>${item.name}</strong></td>
                    <td class="${m.hasDesc ? "" : "num"}" style="color:var(--ink-muted)">${m.hasDesc ? item.desc || "—" : item.id}</td>
                    ${m.hasDesc ? `<td class="num">${item.id}</td>` : ""}
                    <td>
                      <div class="icon-actions">
                        <button class="icon-btn" type="button" data-tip="Edit" aria-label="Edit" data-ch-edit="${item.id}">${STU_ICONS.edit}</button>
                        <button class="icon-btn danger" type="button" data-tip="Delete" aria-label="Delete" data-ch-del="${item.id}">${STU_ICONS.trash}</button>
                      </div>
                    </td>
                  </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="${m.hasDesc ? 4 : 3}" style="text-align:center;color:var(--ink-muted)">No entries found</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById("chForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("chName").value.trim();
    if (!name) return;
    const desc = m.hasDesc ? document.getElementById("chDesc").value.trim() : "";
    const metaType = m.listKey;
    try {
      if (editing) {
        const data = await csApi(`/api/students/meta/${metaType}/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(m.hasDesc ? { name, desc } : { name }),
        });
        Object.assign(editing, data.item);
        studentState[m.editKey] = null;
        showToast(`${m.fieldLabel} "${data.item.name}" updated`);
      } else {
        const data = await csApi(`/api/students/meta/${metaType}`, {
          method: "POST",
          body: JSON.stringify(m.hasDesc ? { name, desc } : { name }),
        });
        list.push(data.item);
        showToast(`${m.fieldLabel} "${data.item.name}" added`);
      }
      renderSplitCrudView(kind);
    } catch (err) { showToast(err.message); }
  });

  const cancelBtn = document.getElementById("chCancel");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      studentState[m.editKey] = null;
      renderSplitCrudView(kind);
    });
  }

  document.getElementById("chSearch").addEventListener("input", (e) => {
    studentState[m.searchKey] = e.target.value;
    renderSplitCrudView(kind);
    const next = document.getElementById("chSearch");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });

  root.querySelectorAll("[data-ch-edit]").forEach((btn) =>
    btn.addEventListener("click", () => {
      studentState[m.editKey] = Number(btn.dataset.chEdit);
      renderSplitCrudView(kind);
    })
  );

  root.querySelectorAll("[data-ch-del]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = Number(btn.dataset.chDel);
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) return;
      try {
        await csApi(`/api/students/meta/${m.listKey}/${id}`, { method: "DELETE" });
        const [removed] = list.splice(idx, 1);
        showToast(`Deleted "${removed.name}"`);
        renderSplitCrudView(kind);
      } catch (err) { showToast(err.message); }
    })
  );
}

// ---------------------------------------------------------------------------
// 5. Online Admission
// ---------------------------------------------------------------------------
function renderOnlineAdmissionView() {
  const root = document.getElementById("view-online-admission");
  const q = studentState.onlineSearch.trim().toLowerCase();
  const rows = studentState.onlineAdmissions.filter(
    (a) => !q || [a.refNo, a.firstName, a.lastName, a.className, a.fatherName, a.mobile].some((v) => String(v).toLowerCase().includes(q))
  );

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Online Admission</h1>
        <p class="page-sub">Dashboard / Student Information / Online Admission</p>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div><div class="panel-title">Online Applications</div><div class="panel-sub">${rows.length} applicants</div></div>
        <input class="field-input" id="oaSearch" type="search" style="max-width:280px;padding:7px 12px;" placeholder="Search reference, name, mobile..." value="${studentState.onlineSearch}" />
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Reference No</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Father Name</th>
              <th>Date of Birth</th>
              <th>Mobile</th>
              <th>Form Status</th>
              <th>Payment</th>
              <th>Enrolled</th>
              <th style="text-align:right">Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map(
                      (a) => `
                <tr>
                  <td class="num"><strong>${a.refNo}</strong></td>
                  <td>
                    <div class="stu-cell">
                      <div class="stu-avatar">${initials(a.firstName, a.lastName)}</div>
                      <div><strong>${fullName(a)}</strong><div class="stu-sub">${a.gender} • ${a.category}</div></div>
                    </div>
                  </td>
                  <td>${a.className} (${a.section})</td>
                  <td>${a.fatherName}</td>
                  <td>${formatDate(a.dob)}</td>
                  <td class="num">${a.mobile}</td>
                  <td><span class="badge ${a.formStatus === "Submitted" ? "b-paid" : "b-pending"}">${a.formStatus}</span></td>
                  <td><span class="badge ${a.paymentStatus === "Paid" ? "b-paid" : "b-overdue"}">${a.paymentStatus}</span></td>
                  <td><span class="badge ${a.enrolled ? "b-paid" : "b-pending"}">${a.enrolled ? "Yes" : "No"}</span></td>
                  <td>
                    <div class="icon-actions">
                      ${
                        !a.enrolled
                          ? `<button class="btn btn-sm btn-primary" type="button" data-oa-enroll="${a.id}">Enroll</button>`
                          : `<span class="stu-sub">Enrolled</span>`
                      }
                      <button class="icon-btn danger" type="button" data-tip="Delete Application" aria-label="Delete Application" data-oa-del="${a.id}">${STU_ICONS.trash}</button>
                    </div>
                  </td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="10" style="text-align:center;color:var(--ink-muted)">No online applications found</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("oaSearch").addEventListener("input", (e) => {
    studentState.onlineSearch = e.target.value;
    renderOnlineAdmissionView();
    const next = document.getElementById("oaSearch");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });

  root.querySelectorAll("[data-oa-enroll]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const app = studentState.onlineAdmissions.find((x) => x.id === Number(btn.dataset.oaEnroll));
      if (!app || app.enrolled) return;
      try {
        const data = await csApi(`/api/students/online/${app.id}/enroll`, { method: "POST" });
        Object.assign(app, data.onlineAdmission);
        studentState.students.unshift(data.student);
        showToast(`${fullName(app)} enrolled into ${app.className} (${data.student.admissionNo})`);
        renderOnlineAdmissionView();
      } catch (err) { showToast(err.message); }
    })
  );

  root.querySelectorAll("[data-oa-del]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = Number(btn.dataset.oaDel);
      const idx = studentState.onlineAdmissions.findIndex((x) => x.id === id);
      if (idx === -1) return;
      try {
        await csApi(`/api/students/online/${id}`, { method: "DELETE" });
        const [removed] = studentState.onlineAdmissions.splice(idx, 1);
        showToast(`Removed application ${removed.refNo}`);
        renderOnlineAdmissionView();
      } catch (err) { showToast(err.message); }
    })
  );
}

// ---------------------------------------------------------------------------
// 6. Multi Class Student
// ---------------------------------------------------------------------------
function renderMultiClassView() {
  const root = document.getElementById("view-multi-class");
  const f = studentState.multiClassFilters;
  const rows = studentState.students.filter((s) => {
    if (s.status !== "Active") return false;
    if (f.className && s.className !== f.className) return false;
    if (f.section && s.section !== f.section) return false;
    return true;
  });

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Multi Class Student</h1>
        <p class="page-sub">Dashboard / Student Information / Multi Class Student</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div class="filter-bar" style="grid-template-columns:220px 180px 1fr;">
          <div>
            <label class="field-label" for="mcClass">Class</label>
            <select class="field-input" id="mcClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${f.className === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="mcSection">Section</label>
            <select class="field-input" id="mcSection">
              <option value="">All Sections</option>
              ${SECTIONS.map((sec) => `<option value="${sec}" ${f.section === sec ? "selected" : ""}>${sec}</option>`).join("")}
            </select>
          </div>
          <div class="stu-sub" style="padding-bottom:10px;">Assign additional classes/sections to students attending cross-class electives or remedial batches.</div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><div><div class="panel-title">Student Class Assignments</div><div class="panel-sub">${rows.length} active students</div></div></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Admission No</th><th>Student Name</th><th>Primary Class</th><th>Additional Classes</th><th style="text-align:right">Action</th></tr></thead>
          <tbody>
            ${rows
              .map(
                (s) => `
              <tr>
                <td><a class="adm-link" data-mc-prof="${s.id}">${s.admissionNo}</a></td>
                <td><div class="stu-cell"><div class="stu-avatar">${initials(s.firstName, s.lastName)}</div><div><strong>${fullName(s)}</strong><div class="stu-sub">Roll No: ${s.rollNo}</div></div></div></td>
                <td><span class="badge b-paid">${s.className} (${s.section})</span></td>
                <td>
                  ${
                    (s.extraClasses || []).length
                      ? s.extraClasses.map((ec, i) => `<span class="badge b-pending" style="margin-right:6px;">${ec} <a href="#" data-mc-rm="${s.id}:${i}" style="color:inherit;text-decoration:none;margin-left:4px;">&times;</a></span>`).join("")
                      : `<span class="stu-sub">None</span>`
                  }
                </td>
                <td style="text-align:right"><button class="btn btn-sm" type="button" data-mc-add="${s.id}">+ Assign Class</button></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("mcClass").addEventListener("change", (e) => {
    f.className = e.target.value;
    renderMultiClassView();
  });
  document.getElementById("mcSection").addEventListener("change", (e) => {
    f.section = e.target.value;
    renderMultiClassView();
  });
  root.querySelectorAll("[data-mc-prof]").forEach((el) =>
    el.addEventListener("click", () => {
      studentState.profileId = Number(el.dataset.mcProf);
      studentState.profileTab = "profile";
      switchView("student-details");
    })
  );
  root.querySelectorAll("[data-mc-rm]").forEach((a) =>
    a.addEventListener("click", async (e) => {
      e.preventDefault();
      const [sid, idx] = a.dataset.mcRm.split(":").map(Number);
      const stu = studentState.students.find((x) => x.id === sid);
      if (!stu) return;
      const nextExtra = [...(stu.extraClasses || [])];
      nextExtra.splice(idx, 1);
      try {
        const data = await csApi(`/api/students/${stu.id}`, {
          method: "PUT",
          body: JSON.stringify({ extraClasses: nextExtra }),
        });
        Object.assign(stu, data.student);
        showToast("Removed extra class assignment");
        renderMultiClassView();
      } catch (err) { showToast(err.message); }
    })
  );
  root.querySelectorAll("[data-mc-add]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const stu = studentState.students.find((x) => x.id === Number(btn.dataset.mcAdd));
      if (!stu) return;
      openModal(`
        <h3 style="margin-bottom:6px;">Assign Additional Class</h3>
        <p class="page-sub" style="margin-bottom:14px;">For <strong>${fullName(stu)}</strong> (Primary: ${stu.className} ${stu.section})</p>
        <div class="form-grid form-grid-2">
          <div><label class="field-label">Class</label><select class="field-input" id="mcAddCls">${CLASSES.map((c) => `<option value="${c}">${c}</option>`).join("")}</select></div>
          <div><label class="field-label">Section</label><select class="field-input" id="mcAddSec">${SECTIONS.map((sec) => `<option value="${sec}">${sec}</option>`).join("")}</select></div>
        </div>
        <div class="form-actions">
          <button class="btn" type="button" id="mcCancel">Cancel</button>
          <button class="btn btn-primary" type="button" id="mcSave">Assign</button>
        </div>
      `);
      document.getElementById("mcCancel").addEventListener("click", closeModal);
      document.getElementById("mcSave").addEventListener("click", async () => {
        const tag = `${document.getElementById("mcAddCls").value} (${document.getElementById("mcAddSec").value})`;
        const nextExtra = [...(stu.extraClasses || [])];
        if (!nextExtra.includes(tag)) nextExtra.push(tag);
        try {
          const data = await csApi(`/api/students/${stu.id}`, {
            method: "PUT",
            body: JSON.stringify({ extraClasses: nextExtra }),
          });
          Object.assign(stu, data.student);
          closeModal();
          showToast(`Assigned ${tag} to ${fullName(stu)}`);
          renderMultiClassView();
        } catch (err) { showToast(err.message); }
      });
    })
  );
}

// ---------------------------------------------------------------------------
// 7. Bulk Delete
// ---------------------------------------------------------------------------
function renderBulkDeleteView() {
  const root = document.getElementById("view-bulk-delete");
  const f = studentState.bulkFilters;
  const kw = f.keyword.trim().toLowerCase();
  const rows = studentState.students.filter((s) => {
    if (f.className && s.className !== f.className) return false;
    if (f.section && s.section !== f.section) return false;
    if (!kw) return true;
    return [s.admissionNo, fullName(s), s.fatherName, s.mobile].some((v) => String(v || "").toLowerCase().includes(kw));
  });
  const allChecked = rows.length > 0 && rows.every((s) => studentState.bulkSelected.has(s.id));

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Bulk Delete</h1>
        <p class="page-sub">Dashboard / Student Information / Bulk Delete</p>
      </div>
      <button class="btn btn-danger-outline" type="button" id="bulkDelBtn" ${studentState.bulkSelected.size ? "" : "disabled"}>Delete Selected (${studentState.bulkSelected.size})</button>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div class="filter-bar" style="grid-template-columns:180px 150px 1fr;">
          <div>
            <label class="field-label" for="bdClass">Class</label>
            <select class="field-input" id="bdClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${f.className === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="bdSection">Section</label>
            <select class="field-input" id="bdSection">
              <option value="">All</option>
              ${SECTIONS.map((sec) => `<option value="${sec}" ${f.section === sec ? "selected" : ""}>${sec}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="bdKw">Search By Keyword</label>
            <input class="field-input" id="bdKw" type="search" placeholder="Search by name, admission no, mobile..." value="${f.keyword}" />
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><div><div class="panel-title">Select Students to Delete</div><div class="panel-sub">${rows.length} matching records • ${studentState.bulkSelected.size} selected</div></div></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width:44px;"><input type="checkbox" class="perm-check" id="bdSelectAll" ${allChecked ? "checked" : ""} /></th>
              <th>Admission No</th>
              <th>Name</th>
              <th>Class</th>
              <th>Date of Birth</th>
              <th>Gender</th>
              <th>Mobile Number</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map(
                      (s) => `
                <tr>
                  <td><input type="checkbox" class="perm-check" data-bd-cb="${s.id}" ${studentState.bulkSelected.has(s.id) ? "checked" : ""} /></td>
                  <td class="num"><strong>${s.admissionNo}</strong></td>
                  <td><div class="stu-cell"><div class="stu-avatar">${initials(s.firstName, s.lastName)}</div><div><strong>${fullName(s)}</strong><div class="stu-sub">Roll No: ${s.rollNo}</div></div></div></td>
                  <td>${s.className} (${s.section})</td>
                  <td>${formatDate(s.dob)}</td>
                  <td>${s.gender}</td>
                  <td class="num">${s.mobile}</td>
                  <td><span class="badge ${s.status === "Active" ? "b-paid" : "b-overdue"}">${s.status}</span></td>
                </tr>`
                    )
                    .join("")
                : `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted)">No students match filters</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("bdClass").addEventListener("change", (e) => {
    f.className = e.target.value;
    renderBulkDeleteView();
  });
  document.getElementById("bdSection").addEventListener("change", (e) => {
    f.section = e.target.value;
    renderBulkDeleteView();
  });
  document.getElementById("bdKw").addEventListener("input", (e) => {
    f.keyword = e.target.value;
    renderBulkDeleteView();
    const next = document.getElementById("bdKw");
    next.focus();
    next.setSelectionRange(next.value.length, next.value.length);
  });
  document.getElementById("bdSelectAll").addEventListener("change", (e) => {
    rows.forEach((s) => (e.target.checked ? studentState.bulkSelected.add(s.id) : studentState.bulkSelected.delete(s.id)));
    renderBulkDeleteView();
  });
  root.querySelectorAll("[data-bd-cb]").forEach((cb) =>
    cb.addEventListener("change", () => {
      const id = Number(cb.dataset.bdCb);
      if (cb.checked) studentState.bulkSelected.add(id);
      else studentState.bulkSelected.delete(id);
      renderBulkDeleteView();
    })
  );
  document.getElementById("bulkDelBtn").addEventListener("click", () => {
    const count = studentState.bulkSelected.size;
    if (!count) return;
    openModal(`
      <h3 style="margin-bottom:6px;">Confirm Bulk Delete</h3>
      <p class="page-sub" style="margin-bottom:16px;">Remove <strong>${count}</strong> selected student(s) from the current session list?</p>
      <div class="form-actions">
        <button class="btn" type="button" id="bdCancel">Cancel</button>
        <button class="btn btn-primary" type="button" id="bdConfirm">Delete (${count})</button>
      </div>
    `);
    document.getElementById("bdCancel").addEventListener("click", closeModal);
    document.getElementById("bdConfirm").addEventListener("click", async () => {
      const ids = Array.from(studentState.bulkSelected);
      try {
        await csApi("/api/students/bulk-delete", { method: "POST", body: JSON.stringify({ ids }) });
        studentState.students = studentState.students.filter((s) => !studentState.bulkSelected.has(s.id));
        studentState.bulkSelected.clear();
        closeModal();
        showToast(`Deleted ${count} student(s)`);
        renderBulkDeleteView();
      } catch (err) { showToast(err.message); }
    });
  });
}

window.renderStudentView = function (viewName) {
  if (viewName === "student-details") renderStudentDetailsView();
  if (viewName === "student-admission") renderStudentAdmissionView();
  if (viewName === "disabled-students") renderDisabledStudentsView();
  if (viewName === "student-categories") renderSplitCrudView("category");
  if (viewName === "student-house") renderSplitCrudView("house");
  if (viewName === "disable-reason") renderSplitCrudView("reason");
  if (viewName === "online-admission") renderOnlineAdmissionView();
  if (viewName === "multi-class") renderMultiClassView();
  if (viewName === "bulk-delete") renderBulkDeleteView();
};
