// Fees Collection Views (Collect Fees -> Student Fees -> Collect Fee Modal)

const feesState = {
  classFilter: "",
  sectionFilter: "",
  keyword: "",
  activeStudentId: null,
  selectedFeeIds: new Set(),
  nextPaymentId: 5820,
  ledgers: {},
  offlineSearch: "",
  searchPaymentId: "",
  dueFeeGroup: "",
  dueClass: "",
  dueSection: "",
  dueKeyword: "",
  reminders: [
    { id: 1, active: false, type: "Before", days: 2 },
    { id: 2, active: false, type: "Before", days: 5 },
    { id: 3, active: false, type: "After", days: 2 },
    { id: 4, active: false, type: "After", days: 5 },
  ],
  carryForward: {
    classFilter: "Class 1",
    sectionFilter: "A",
    searched: false,
    deleteMode: false,
    keyword: "",
    selectedIds: new Set(),
    balances: {},
  },
  feeGroups: [
    { id: 1, name: "Class 1 General", desc: "Regular monthly & admission fees for Class 1" },
    { id: 2, name: "Class 1 Lump Sum", desc: "Lumpsum and 1st installment package" },
    { id: 3, name: "Class 2 General", desc: "Regular monthly & admission fees for Class 2" },
    { id: 4, name: "Exam", desc: "Term and annual examination fees" },
  ],
  feeTypes: [
    { id: 1, name: "Admission Fees", code: "admission-fees", desc: "" },
    { id: 2, name: "1st Installment Fees", code: "1-installment-fees", desc: "" },
    { id: 3, name: "April Month Fees", code: "apr-month-fees", desc: "" },
    { id: 4, name: "May Month Fees", code: "may-month-fees", desc: "" },
    { id: 5, name: "Exam Fees", code: "exam-fees", desc: "" },
    { id: 6, name: "Bus Fees", code: "bus-fees", desc: "" },
  ],
  feeDiscounts: [
    { id: 1, name: "RKS Discount 1", code: "rksdisc01", type: "Fix Amount", pct: "", amount: 100, uses: 5, expiry: "2026-01-31", desc: "" },
    { id: 2, name: "Sibling Discount", code: "sibling-disc", type: "Fix Amount", pct: "", amount: 300, uses: 10, expiry: "", desc: "" },
    { id: 3, name: "Handicapped Discount", code: "handicap-disc", type: "Fix Amount", pct: "", amount: 350, uses: 10, expiry: "2026-01-15", desc: "" },
    { id: 4, name: "Class Topper Discount", code: "cls-top-disc", type: "Percentage", pct: 100, amount: "", uses: 20, expiry: "", desc: "" },
  ],
  feeMasters: [
    { id: 101, groupId: 1, typeId: 3, dueDate: "2026-04-11", amount: 350, fineType: "Fix Amount", pct: 0, fineAmt: 50 },
    { id: 102, groupId: 1, typeId: 1, dueDate: "2026-04-11", amount: 2500, fineType: "None", pct: 0, fineAmt: 0 },
    { id: 103, groupId: 1, typeId: 4, dueDate: "2026-04-11", amount: 350, fineType: "Fix Amount", pct: 0, fineAmt: 50 },
    { id: 104, groupId: 2, typeId: 2, dueDate: "2026-04-14", amount: 250, fineType: "Cumulative", pct: 0, fineAmt: 25 },
    { id: 105, groupId: 3, typeId: 1, dueDate: "2026-04-11", amount: 2500, fineType: "Fix Amount", pct: 0, fineAmt: 50 },
    { id: 106, groupId: 3, typeId: 3, dueDate: "2026-04-11", amount: 350, fineType: "Percentage", pct: 10, fineAmt: 35 },
  ],
  feeMasterAssign: {
    groupId: null,
    cls: "",
    section: "",
    category: "",
    gender: "",
    rte: "",
    searched: false,
    assignedMap: {},
  },
  quickFees: {
    cls: "",
    section: "",
    studentId: null,
    assigned: {
      1: [
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-1", code: "Edward Thomas (001) - Installment-1", dueDate: "2026-04-20", fine: 120, amount: 1000 },
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-2", code: "Edward Thomas (001) - Installment-2", dueDate: "2026-05-20", fine: 96, amount: 800 },
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-3", code: "Edward Thomas (001) - Installment-3", dueDate: "2026-06-20", fine: 96, amount: 800 },
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-4", code: "Edward Thomas (001) - Installment-4", dueDate: "2026-07-20", fine: 96, amount: 800 },
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-5", code: "Edward Thomas (001) - Installment-5", dueDate: "2026-08-20", fine: 96, amount: 800 },
        { group: "418-001-Edward Thomas", type: "Edward Thomas (001) - Installment-6", code: "Edward Thomas (001) - Installment-6", dueDate: "2026-09-20", fine: 96, amount: 800 },
      ],
    },
  },
  offlinePayments: [
    { id: 254, admissionNo: "AD180011", name: "Edward Thomas", cls: "Class 1 (A)", mobile: "9826257327", email: "edward.thomas@school.edu", paymentDate: "12/01/2026", submitDate: "12/01/2026 01:25 pm", amount: 50, fine: 0, status: "Pending", statusDate: "", paymentId: "", feeLabel: "December Transport Fees", mode: "Bank Transfer", from: "Chase Bank", ref: "TXN-98421", proof: "receipt_254.pdf", comment: "" },
    { id: 253, admissionNo: "AD180011", name: "Edward Thomas", cls: "Class 1 (A)", mobile: "9826257327", email: "edward.thomas@school.edu", paymentDate: "08/03/2026", submitDate: "08/03/2026 01:58 pm", amount: 200, fine: 0, status: "Approved", statusDate: "10/01/2026 02:19 pm", paymentId: "5585/1", feeLabel: "1st Installment Fees", mode: "Bank Transfer", from: "Chase Bank", ref: "TXN-88102", proof: "slip_253.jpg", comment: "Verified in bank statement" },
    { id: 252, admissionNo: "AD180012", name: "Sneha Patel", cls: "Class 1 (A)", mobile: "9876200001", email: "sneha.patel@school.edu", paymentDate: "07/03/2026", submitDate: "07/03/2026 01:08 pm", amount: 1000, fine: 0, status: "Approved", statusDate: "07/03/2026 01:16 pm", paymentId: "5529/1", feeLabel: "Tuition Fee (Q2)", mode: "NEFT", from: "HDFC Bank", ref: "NEFT-44210", proof: "neft_252.pdf", comment: "Cleared" },
    { id: 249, admissionNo: "AD180013", name: "Hariom Yadav", cls: "Class 1 (A)", mobile: "7662774343", email: "hariom.yadav@school.edu", paymentDate: "03/05/2026", submitDate: "03/02/2026 04:45 pm", amount: 100, fine: 0, status: "Pending", statusDate: "", paymentId: "", feeLabel: "Exam Fees", mode: "UPI / Bank", from: "SBI", ref: "UPI-31094", proof: "upi_249.png", comment: "" },
    { id: 248, admissionNo: "AD180014", name: "Nisha Sharma", cls: "Class 1 (B)", mobile: "7875566756", email: "nisha.sharma@school.edu", paymentDate: "03/02/2026", submitDate: "03/02/2026 04:44 pm", amount: 2000, fine: 0, status: "Pending", statusDate: "", paymentId: "", feeLabel: "Admission Fees", mode: "Bank Transfer", from: "ICICI Bank", ref: "IMPS-7712", proof: "imps_248.pdf", comment: "" },
    { id: 244, admissionNo: "AD180015", name: "Aarav Verma", cls: "Class 2 (A)", mobile: "9811223344", email: "aarav.verma@school.edu", paymentDate: "02/12/2026", submitDate: "02/12/2026 02:01 pm", amount: 345, fine: 0, status: "Rejected", statusDate: "02/13/2026 10:15 am", paymentId: "", feeLabel: "April Month Fees", mode: "Cheque", from: "Axis Bank", ref: "CHQ-1092", proof: "chq_244.jpg", comment: "Cheque image unclear" },
  ],
};

function getStudentFees(studentId) {
  if (!feesState.ledgers[studentId]) {
    feesState.ledgers[studentId] = [
      { id: "f1", name: "Lumpsum Fees (lumpsum-fees)", dueDate: "04/11/2026", amount: 150, discount: 0, fine: 0, paid: 150, paymentId: "5461/1", mode: "Cash", paidDate: "04/01/2026" },
      { id: "f2", name: "1st Installment Fees (1-installment-fees)", dueDate: "04/14/2026", amount: 250, discount: 25, fine: 0, paid: 100, paymentId: "5486/1", mode: "Cash", paidDate: "05/02/2026" },
      { id: "f3", name: "Exam Fees (exam-fees)", dueDate: "04/11/2026", amount: 250, discount: 25, fine: 25, paid: 175, paymentId: "5507/1", mode: "Cash", paidDate: "06/01/2026" },
      { id: "f4", name: "April Month Fees (apr-month-fees)", dueDate: "04/11/2026", amount: 350, discount: 50, fine: 0, paid: 0, paymentId: "", mode: "", paidDate: "" },
      { id: "f5", name: "Admission Fees (admission-fees)", dueDate: "04/11/2026", amount: 2500, discount: 0, fine: 0, paid: 0, paymentId: "", mode: "", paidDate: "" },
      { id: "f6", name: "May Month Fees (may-month-fees)", dueDate: "04/11/2026", amount: 350, discount: 50, fine: 50, paid: 250, paymentId: "5521/1", mode: "Cash", paidDate: "07/03/2026" },
    ];
  }
  return feesState.ledgers[studentId];
}

function feeBalance(f) {
  return Math.max(0, Number(f.amount) - Number(f.discount) + Number(f.fine) - Number(f.paid));
}

function feeStatus(f) {
  const bal = feeBalance(f);
  if (bal <= 0) return { label: "Paid", cls: "b-paid" };
  if (Number(f.paid) > 0) return { label: "Partial", cls: "b-pending" };
  return { label: "Unpaid", cls: "b-overdue" };
}

function fmtMoney(n) {
  return Number(n || 0).toFixed(2);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function renderCollectFeesList() {
  const root = document.getElementById("view-collect-fees");
  if (!root) return;

  const kw = feesState.keyword.trim().toLowerCase();
  const list = studentState.students.filter((s) => {
    if (s.status !== "Active") return false;
    if (feesState.classFilter && s.className !== feesState.classFilter) return false;
    if (feesState.sectionFilter && s.section !== feesState.sectionFilter) return false;
    if (kw) {
      const hay = `${s.firstName} ${s.lastName} ${s.admissionNo} ${s.rollNo} ${s.mobile} ${s.fatherName}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Collect Fees</h1>
        <p class="page-sub">Fees Collection &rarr; Select a student to view, collect, or print fees.</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-head">
        <div>
          <div class="panel-title">Select Criteria</div>
          <div class="panel-sub">Filter students by class, section, or keyword</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="filter-bar">
          <div>
            <label class="field-label" for="feeClassFilter">Class</label>
            <select class="field-input" id="feeClassFilter">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${feesState.classFilter === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="feeSectionFilter">Section</label>
            <select class="field-input" id="feeSectionFilter">
              <option value="">All Sections</option>
              ${SECTIONS.map((s) => `<option value="${s}" ${feesState.sectionFilter === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="feeKeywordInput">Search By Keyword</label>
            <input class="field-input" id="feeKeywordInput" type="search" value="${feesState.keyword.replace(/"/g, "&quot;")}" placeholder="Student name, admission no, mobile..." />
          </div>
          <button class="btn btn-primary" id="feeSearchBtn" type="button">Search</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Student List</div>
          <div class="panel-sub">${list.length} active student(s)</div>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Section</th>
              <th>Admission No</th>
              <th>Student Name</th>
              <th>Father Name</th>
              <th>Date Of Birth</th>
              <th>Mobile No.</th>
              <th style="text-align:right">Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              list.length
                ? list
                    .map(
                      (s) => `
                  <tr>
                    <td>${s.className}</td>
                    <td>${s.section}</td>
                    <td class="num">${s.admissionNo}</td>
                    <td><a class="stu-name-link" data-fee-student="${s.id}">${s.firstName} ${s.lastName}</a></td>
                    <td>${s.fatherName}</td>
                    <td class="num">${s.dob}</td>
                    <td class="num">${s.mobile}</td>
                    <td style="text-align:right">
                      <button class="btn btn-primary btn-sm" type="button" data-fee-student="${s.id}">Collect Fees</button>
                    </td>
                  </tr>`
                    )
                    .join("")
                : `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching students found.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  const applyFilter = () => {
    feesState.classFilter = document.getElementById("feeClassFilter").value;
    feesState.sectionFilter = document.getElementById("feeSectionFilter").value;
    feesState.keyword = document.getElementById("feeKeywordInput").value;
    renderCollectFeesList();
  };

  document.getElementById("feeSearchBtn").addEventListener("click", applyFilter);
  document.getElementById("feeClassFilter").addEventListener("change", applyFilter);
  document.getElementById("feeSectionFilter").addEventListener("change", applyFilter);
  document.getElementById("feeKeywordInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") applyFilter();
  });

  root.querySelectorAll("[data-fee-student]").forEach((btn) => {
    btn.addEventListener("click", () => {
      feesState.activeStudentId = Number(btn.getAttribute("data-fee-student"));
      feesState.selectedFeeIds.clear();
      renderStudentFeesDetail();
    });
  });
}

function renderStudentFeesDetail() {
  const root = document.getElementById("view-collect-fees");
  const student = studentState.students.find((s) => s.id === feesState.activeStudentId);
  if (!root || !student) {
    feesState.activeStudentId = null;
    renderCollectFeesList();
    return;
  }

  const fees = getStudentFees(student.id);
  const payableFees = fees.filter((f) => feeBalance(f) > 0);
  const allPayableSelected = payableFees.length > 0 && payableFees.every((f) => feesState.selectedFeeIds.has(f.id));
  const initials = `${student.firstName[0] || ""}${student.lastName[0] || ""}`.toUpperCase();

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Student Fees</h1>
        <p class="page-sub">Fees Collection &rarr; ${student.firstName} ${student.lastName} (${student.className} - ${student.section})</p>
      </div>
      <button class="btn" id="feeBackBtn" type="button">&larr; Back</button>
    </div>

    <div class="stu-detail-card" style="margin-bottom:18px;align-items:flex-start;">
      <div style="display:flex;gap:18px;align-items:center;width:100%;flex-wrap:wrap;">
        <div class="stu-avatar lg">${initials}</div>
        <div style="flex:1;min-width:260px;">
          <div style="font-size:17px;font-weight:700;">${student.firstName} ${student.lastName}</div>
          <div class="stu-detail-meta" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:10px;">
            <div>Father Name: <strong>${student.fatherName}</strong></div>
            <div>Class (Section): <strong>${student.className} (${student.section})</strong></div>
            <div>Admission No: <strong class="num">${student.admissionNo}</strong></div>
            <div>Mobile Number: <strong class="num">${student.mobile}</strong></div>
            <div>Roll Number: <strong class="num">${student.rollNo}</strong></div>
            <div>Category: <strong>${student.category}</strong></div>
            <div>RTE: <strong style="color:${student.rte === "Yes" ? "var(--emerald)" : "var(--rose)"}">${student.rte}</strong></div>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
        <div style="display:flex;gap:8px;align-items:center;">
          <button class="btn btn-sm" id="feePrintSelectedBtn" type="button">Print Selected</button>
          <button class="btn btn-primary btn-sm" id="feeCollectSelectedBtn" type="button">Collect Selected</button>
        </div>
        <div class="panel-sub num">Session: 2026-27 &bull; Date: ${todayIso()}</div>
      </div>
      <div class="table-wrap">
        <table style="font-size:13px;">
          <thead>
            <tr>
              <th style="width:32px;padding:10px 8px;"><input type="checkbox" id="feeSelectAll" ${allPayableSelected ? "checked" : ""} aria-label="Select all unpaid fees" /></th>
              <th style="padding:10px 8px;">Fees</th>
              <th style="padding:10px 8px;">Due Date</th>
              <th style="padding:10px 8px;">Status</th>
              <th style="padding:10px 8px;">Amount</th>
              <th style="padding:10px 8px;">Pay ID</th>
              <th style="padding:10px 8px;">Mode</th>
              <th style="padding:10px 8px;">Date</th>
              <th style="padding:10px 8px;">Disc.</th>
              <th style="padding:10px 8px;">Fine</th>
              <th style="padding:10px 8px;">Paid</th>
              <th style="padding:10px 8px;">Balance</th>
              <th style="text-align:right;padding:10px 8px;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${fees
              .map((f) => {
                const st = feeStatus(f);
                const bal = feeBalance(f);
                const checked = feesState.selectedFeeIds.has(f.id) ? "checked" : "";
                const parts = f.name.match(/^(.+?)\s*\(([^)]+)\)$/);
                const feeTitle = parts ? parts[1] : f.name;
                const feeCode = parts ? parts[2] : "";
                return `
                  <tr>
                    <td style="padding:10px 8px;">${bal > 0 ? `<input type="checkbox" data-fee-check="${f.id}" ${checked} />` : ""}</td>
                    <td style="padding:10px 8px;min-width:155px;">
                      <strong>${feeTitle}</strong>
                      ${feeCode ? `<div class="stu-sub">${feeCode}</div>` : ""}
                    </td>
                    <td class="num" style="padding:10px 8px;white-space:nowrap;">${f.dueDate}</td>
                    <td style="padding:10px 8px;"><span class="badge ${st.cls}">${st.label}</span></td>
                    <td class="num" style="padding:10px 8px;">$${fmtMoney(f.amount)}</td>
                    <td class="num" style="padding:10px 8px;">${f.paymentId || "—"}</td>
                    <td style="padding:10px 8px;">${f.mode || "—"}</td>
                    <td class="num" style="padding:10px 8px;white-space:nowrap;">${f.paidDate || "—"}</td>
                    <td class="num" style="padding:10px 8px;">$${fmtMoney(f.discount)}</td>
                    <td class="num" style="padding:10px 8px;">$${fmtMoney(f.fine)}</td>
                    <td class="num" style="padding:10px 8px;">$${fmtMoney(f.paid)}</td>
                    <td class="num" style="padding:10px 8px;"><strong>$${fmtMoney(bal)}</strong></td>
                    <td style="text-align:right;padding:10px 8px;white-space:nowrap;">
                      ${bal > 0 ? `<button class="btn btn-primary btn-sm" type="button" data-fee-add="${f.id}" title="Collect Fee">+</button>` : ""}
                      ${f.paid > 0 ? `<button class="btn btn-sm" type="button" data-fee-print="${f.id}" title="Print Receipt">Print</button>` : ""}
                    </td>
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("feeBackBtn").addEventListener("click", () => {
    feesState.activeStudentId = null;
    feesState.selectedFeeIds.clear();
    renderCollectFeesList();
  });

  document.getElementById("feeSelectAll").addEventListener("change", (e) => {
    if (e.target.checked) {
      payableFees.forEach((f) => feesState.selectedFeeIds.add(f.id));
    } else {
      feesState.selectedFeeIds.clear();
    }
    renderStudentFeesDetail();
  });

  root.querySelectorAll("[data-fee-check]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.getAttribute("data-fee-check");
      if (cb.checked) feesState.selectedFeeIds.add(id);
      else feesState.selectedFeeIds.delete(id);
    });
  });

  root.querySelectorAll("[data-fee-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = fees.find((f) => f.id === btn.getAttribute("data-fee-add"));
      if (item) openCollectFeeModal(student, [item]);
    });
  });

  root.querySelectorAll("[data-fee-print]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = fees.find((f) => f.id === btn.getAttribute("data-fee-print"));
      if (item) openReceiptModal(student, [item]);
    });
  });

  document.getElementById("feeCollectSelectedBtn").addEventListener("click", () => {
    const chosen = payableFees.filter((f) => feesState.selectedFeeIds.has(f.id));
    if (!chosen.length) {
      showToast("Select at least one unpaid/partial fee first");
      return;
    }
    openCollectFeeModal(student, chosen);
  });

  document.getElementById("feePrintSelectedBtn").addEventListener("click", () => {
    const paidOrSelected = fees.filter((f) => (feesState.selectedFeeIds.has(f.id) || f.paid > 0) && f.paid > 0);
    if (!paidOrSelected.length) {
      showToast("No paid fees to print yet");
      return;
    }
    openReceiptModal(student, paidOrSelected);
  });
}

function openReceiptModal(student, items) {
  const totalPaid = items.reduce((sum, f) => sum + Number(f.paid || 0), 0);
  const schoolName = (typeof SCHOOL_CONFIG !== "undefined" && SCHOOL_CONFIG.name) || "CodeSchool";

  openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--border);">
      <div>
        <h3 style="margin:0;font-size:16px;">${schoolName} &mdash; Fee Receipt</h3>
        <div class="stu-sub">Date: ${todayIso()} &bull; Session 2026-27</div>
      </div>
      <button class="btn btn-sm" type="button" id="rcCloseX" aria-label="Close">&times;</button>
    </div>

    <div class="stu-detail-meta" style="margin-bottom:14px;">
      <div>Student: <strong>${student.firstName} ${student.lastName}</strong></div>
      <div>Admission No: <strong class="num">${student.admissionNo}</strong></div>
      <div>Class: <strong>${student.className} (${student.section})</strong></div>
      <div>Father Name: <strong>${student.fatherName}</strong></div>
    </div>

    <div class="table-wrap" style="margin-bottom:14px;">
      <table style="font-size:13px;">
        <thead>
          <tr>
            <th>Fee</th>
            <th>Pay ID</th>
            <th>Mode</th>
            <th>Date</th>
            <th style="text-align:right">Paid</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (f) => `
            <tr>
              <td>${f.name}</td>
              <td class="num">${f.paymentId || "—"}</td>
              <td>${f.mode || "—"}</td>
              <td class="num">${f.paidDate || "—"}</td>
              <td class="num" style="text-align:right"><strong>$${fmtMoney(f.paid)}</strong></td>
            </tr>`
            )
            .join("")}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4" style="text-align:right;font-weight:700;">Total Paid</td>
            <td class="num" style="text-align:right;font-weight:800;">$${fmtMoney(totalPaid)}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div class="form-actions" style="justify-content:space-between;">
      <button class="btn" type="button" id="rcCloseBtn">Close</button>
      <button class="btn btn-primary" type="button" id="rcPrintBtn">Print Receipt</button>
    </div>
  `);

  const card = document.querySelector(".modal-card");
  if (card) card.style.maxWidth = "580px";

  document.getElementById("rcCloseX").addEventListener("click", closeModal);
  document.getElementById("rcCloseBtn").addEventListener("click", closeModal);
  document.getElementById("rcPrintBtn").addEventListener("click", () => window.print());
}

function openCollectFeeModal(student, feeItems) {
  const isSingle = feeItems.length === 1;
  const totalBalance = feeItems.reduce((sum, f) => sum + feeBalance(f), 0);
  const totalFine = feeItems.reduce((sum, f) => sum + Number(f.fine || 0), 0);
  const title = isSingle
    ? `${student.className} (${feeItems[0].name})`
    : `Collect Selected Fees (${feeItems.length} items)`;

  openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--border);">
      <h3 style="margin:0;font-size:16px;">${title}</h3>
      <button class="btn btn-sm" type="button" id="cfCloseX" aria-label="Close">&times;</button>
    </div>

    <div class="form-grid form-grid-2" style="gap:14px;">
      <div>
        <label class="field-label">Fees ($)</label>
        <input class="field-input num" type="text" value="${fmtMoney(totalBalance)}" readonly />
      </div>
      <div>
        <label class="field-label" for="cfDate">Date <span class="req">*</span></label>
        <input class="field-input" id="cfDate" type="date" value="${todayIso()}" />
      </div>
      <div>
        <label class="field-label" for="cfAmount">Paying Amount ($) <span class="req">*</span></label>
        <input class="field-input num" id="cfAmount" type="number" step="0.01" min="0" value="${fmtMoney(totalBalance)}" ${isSingle ? "" : "readonly"} />
      </div>
      <div>
        <label class="field-label" for="cfDiscountGroup">Discount Group</label>
        <select class="field-input" id="cfDiscountGroup">
          <option value="">No Discount Available</option>
          ${FEE_DISCOUNTS.map((d) => `<option value="${d.id}">${d.name}</option>`).join("")}
        </select>
      </div>
      <div>
        <label class="field-label" for="cfDiscount">Discount ($) <span class="req">*</span></label>
        <input class="field-input num" id="cfDiscount" type="number" step="0.01" min="0" value="0" ${isSingle ? "" : "readonly"} />
      </div>
      <div>
        <label class="field-label" for="cfFine">Fine ($) <span class="req">*</span></label>
        <input class="field-input num" id="cfFine" type="number" step="0.01" min="0" value="${fmtMoney(totalFine)}" ${isSingle ? "" : "readonly"} />
      </div>
      <div class="col-span-full">
        <label class="field-label">Payment Mode</label>
        <div style="display:flex;flex-wrap:wrap;gap:14px;padding:6px 0;font-size:13.5px;">
          ${["Cash", "Cheque", "DD", "Bank Transfer", "UPI", "Card"]
            .map(
              (m, i) => `
            <label style="display:inline-flex;align-items:center;gap:6px;font-weight:500;cursor:pointer;">
              <input type="radio" name="cfMode" value="${m}" ${i === 0 ? "checked" : ""} /> ${m}
            </label>`
            )
            .join("")}
        </div>
      </div>
      <div class="col-span-full">
        <label class="field-label" for="cfNote">Note</label>
        <textarea class="field-input" id="cfNote" rows="2" placeholder="Optional payment note..."></textarea>
      </div>
    </div>

    <div class="form-actions" style="justify-content:space-between;margin-top:16px;">
      <button class="btn" type="button" id="cfCancel">Cancel</button>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" type="button" id="cfCollect">$ Collect Fees</button>
        <button class="btn btn-primary" type="button" id="cfCollectPrint">$ Collect &amp; Print</button>
      </div>
    </div>
  `);

  const card = document.querySelector(".modal-card");
  if (card) card.style.maxWidth = "580px";

  document.getElementById("cfCloseX").addEventListener("click", closeModal);
  document.getElementById("cfCancel").addEventListener("click", closeModal);

  const submitPayment = async (shouldPrint) => {
    const modeEl = document.querySelector('input[name="cfMode"]:checked');
    const mode = modeEl ? modeEl.value : "Cash";
    const dateVal = document.getElementById("cfDate").value || todayIso();

    if (isSingle) {
      const f = feeItems[0];
      const extraDiscount = Math.max(0, Number(document.getElementById("cfDiscount").value || 0));
      const newFine = Math.max(0, Number(document.getElementById("cfFine").value || 0));
      const payAmt = Math.max(0, Number(document.getElementById("cfAmount").value || 0));
      if (payAmt <= 0) {
        showToast("Enter a valid paying amount");
        return;
      }
      f.discount = Number(f.discount || 0) + extraDiscount;
      f.fine = newFine;
      f.paid = Number(f.paid || 0) + payAmt;
      f.paymentId = `${feesState.nextPaymentId++}/1`;
      f.mode = mode;
      f.paidDate = dateVal;
    } else {
      feeItems.forEach((f) => {
        const bal = feeBalance(f);
        if (bal > 0) {
          f.paid = Number(f.paid || 0) + bal;
          f.paymentId = `${feesState.nextPaymentId++}/1`;
          f.mode = mode;
          f.paidDate = dateVal;
        }
      });
      feesState.selectedFeeIds.clear();
    }

    try {
      const data = await csApi(`/api/fees/ledgers/${student.id}`, {
        method: "PUT",
        body: JSON.stringify({ items: getStudentFees(student.id) }),
      });
      feesState.ledgers[student.id] = data.ledger;
    } catch (err) {
      return showToast(err.message);
    }

    closeModal();
    renderStudentFeesDetail();
    if (shouldPrint) {
      openReceiptModal(student, feeItems);
    } else {
      showToast(`Fee collected via ${mode}`);
    }
  };

  document.getElementById("cfCollect").addEventListener("click", () => submitPayment(false));
  document.getElementById("cfCollectPrint").addEventListener("click", () => submitPayment(true));
}

function offlineStatusBadge(status) {
  if (status === "Approved") return `<span class="badge b-paid">Approved</span>`;
  if (status === "Rejected") return `<span class="badge b-overdue">Rejected</span>`;
  return `<span class="badge b-pending">Pending</span>`;
}

function renderOfflinePaymentsRows() {
  const kw = feesState.offlineSearch.trim().toLowerCase();
  const rows = feesState.offlinePayments.filter((r) => {
    if (!kw) return true;
    return `${r.id} ${r.admissionNo} ${r.name} ${r.cls} ${r.status} ${r.paymentId}`.toLowerCase().includes(kw);
  });

  const sub = document.getElementById("obpCount");
  if (sub) sub.textContent = `${rows.length} request(s)`;

  const tbody = document.getElementById("obpTbody");
  if (!tbody) return;

  tbody.innerHTML = rows.length
    ? rows
        .map(
          (r) => `
      <tr>
        <td class="num" style="padding:10px 8px;"><strong>${r.id}</strong></td>
        <td class="num" style="padding:10px 8px;">${r.admissionNo}</td>
        <td style="padding:10px 8px;"><strong>${r.name}</strong></td>
        <td style="padding:10px 8px;white-space:nowrap;">${r.cls}</td>
        <td class="num" style="padding:10px 8px;white-space:nowrap;">${r.paymentDate}</td>
        <td class="num" style="padding:10px 8px;white-space:nowrap;">${r.submitDate}</td>
        <td class="num" style="padding:10px 8px;">$${fmtMoney(r.amount)}</td>
        <td style="padding:10px 8px;">${offlineStatusBadge(r.status)}</td>
        <td class="num" style="padding:10px 8px;white-space:nowrap;">${r.statusDate || "—"}</td>
        <td class="num" style="padding:10px 8px;">${r.paymentId || "—"}</td>
        <td style="text-align:right;padding:10px 8px;">
          <button class="btn btn-primary btn-sm" type="button" data-obp-open="${r.id}" title="View / Update Payment">&#9776;</button>
        </td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="11" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching requests found.</td></tr>`;

  tbody.querySelectorAll("[data-obp-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const req = feesState.offlinePayments.find((r) => r.id === Number(btn.getAttribute("data-obp-open")));
      if (req) openOfflinePaymentModal(req);
    });
  });
}

function renderOfflinePaymentsView() {
  const root = document.getElementById("view-offline-payments");
  if (!root) return;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Offline Bank Payments</h1>
        <p class="page-sub">Fees Collection &rarr; Review, approve, or reject offline bank payment requests.</p>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head" style="flex-wrap:wrap;gap:12px;">
        <div>
          <div class="panel-title">Payment Requests</div>
          <div class="panel-sub" id="obpCount"></div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <input class="field-input" id="obpSearch" type="search" value="${feesState.offlineSearch.replace(/"/g, "&quot;")}" placeholder="Search ID, admission no, student..." style="width:260px;" />
        </div>
      </div>
      <div class="table-wrap">
        <table style="font-size:13px;">
          <thead>
            <tr>
              <th style="padding:10px 8px;">Request ID</th>
              <th style="padding:10px 8px;">Admission No</th>
              <th style="padding:10px 8px;">Name</th>
              <th style="padding:10px 8px;">Class</th>
              <th style="padding:10px 8px;">Payment Date</th>
              <th style="padding:10px 8px;">Submit Date</th>
              <th style="padding:10px 8px;">Amount ($)</th>
              <th style="padding:10px 8px;">Status</th>
              <th style="padding:10px 8px;">Status Date</th>
              <th style="padding:10px 8px;">Payment ID</th>
              <th style="text-align:right;padding:10px 8px;">Action</th>
            </tr>
          </thead>
          <tbody id="obpTbody"></tbody>
        </table>
      </div>
    </div>
  `;

  renderOfflinePaymentsRows();

  document.getElementById("obpSearch").addEventListener("input", (e) => {
    feesState.offlineSearch = e.target.value;
    renderOfflinePaymentsRows();
  });
}

function openOfflinePaymentModal(req) {
  const isRejected = req.status === "Rejected";

  openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--border);">
      <h3 style="margin:0;font-size:16px;">Payment Details</h3>
      <button class="btn btn-sm" type="button" id="obpCloseX" aria-label="Close">&times;</button>
    </div>

    <div class="form-grid form-grid-2" style="gap:18px;margin-bottom:16px;">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>Student Details</strong>
          <span class="adm-link num">Request ID : ${req.id}</span>
        </div>
        <div class="kv-row"><span class="kv-label">Admission No</span><span class="kv-val num">${req.admissionNo}</span></div>
        <div class="kv-row"><span class="kv-label">Name</span><span class="kv-val">${req.name}</span></div>
        <div class="kv-row"><span class="kv-label">Class</span><span class="kv-val">${req.cls}</span></div>
        <div class="kv-row"><span class="kv-label">Mobile Number</span><span class="kv-val num">${req.mobile}</span></div>
        <div class="kv-row"><span class="kv-label">Email</span><span class="kv-val">${req.email}</span></div>
      </div>

      <div>
        <div style="margin-bottom:10px;">
          <label class="field-label">Status</label>
          <div style="display:flex;gap:16px;padding:4px 0;font-size:13.5px;">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="radio" name="obpStatus" value="Approved" ${!isRejected ? "checked" : ""} /> Approve
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="radio" name="obpStatus" value="Rejected" ${isRejected ? "checked" : ""} /> Reject
            </label>
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <label class="field-label" for="obpAmount">Amount ($) <span class="req">*</span></label>
          <input class="field-input num" id="obpAmount" type="number" step="0.01" min="0" value="${fmtMoney(req.amount)}" />
        </div>
        <div style="margin-bottom:10px;">
          <label class="field-label" for="obpFine">Fine ($) <span class="req">*</span></label>
          <input class="field-input num" id="obpFine" type="number" step="0.01" min="0" value="${req.fine || 0}" />
        </div>
        <div style="margin-bottom:10px;">
          <label class="field-label" for="obpComment">Comment / Reason</label>
          <textarea class="field-input" id="obpComment" rows="2" placeholder="Enter your reply...">${req.comment || ""}</textarea>
        </div>
        <div style="text-align:right;">
          <button class="btn btn-primary" type="button" id="obpUpdateBtn">Update</button>
        </div>
      </div>
    </div>

    <div style="border-top:1px solid var(--border);padding-top:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Payment Detail</strong>
        ${offlineStatusBadge(req.status)}
      </div>
      <div class="kv-grid" style="margin-top:0;">
        <div class="kv-row"><span class="kv-label">Fee / Month</span><span class="kv-val">${req.feeLabel}</span></div>
        <div class="kv-row"><span class="kv-label">Approved / Rejected Date</span><span class="kv-val num">${req.statusDate || "—"}</span></div>
        <div class="kv-row"><span class="kv-label">Date Of Submission</span><span class="kv-val num">${req.submitDate}</span></div>
        <div class="kv-row"><span class="kv-label">Payment Mode</span><span class="kv-val">${req.mode}</span></div>
        <div class="kv-row"><span class="kv-label">Date Of Payment</span><span class="kv-val num">${req.paymentDate}</span></div>
        <div class="kv-row"><span class="kv-label">Reference</span><span class="kv-val num">${req.ref || "—"}</span></div>
        <div class="kv-row"><span class="kv-label">Payment From</span><span class="kv-val">${req.from}</span></div>
        <div class="kv-row"><span class="kv-label">Proof Of Payment</span><span class="kv-val">${req.proof || "—"}</span></div>
        <div class="kv-row"><span class="kv-label">Amount</span><span class="kv-val num">$${fmtMoney(req.amount)}</span></div>
        <div class="kv-row"><span class="kv-label">Comment / Reason</span><span class="kv-val">${req.comment || "—"}</span></div>
      </div>
    </div>
  `);

  const card = document.querySelector(".modal-card");
  if (card) card.style.maxWidth = "760px";

  document.getElementById("obpCloseX").addEventListener("click", closeModal);
  document.getElementById("obpUpdateBtn").addEventListener("click", async () => {
    const statusEl = document.querySelector('input[name="obpStatus"]:checked');
    const nextStatus = statusEl ? statusEl.value : "Approved";
    const amt = Number(document.getElementById("obpAmount").value || 0);
    const fine = Number(document.getElementById("obpFine").value || 0);
    const comment = document.getElementById("obpComment").value.trim();

    try {
      const data = await csApi(`/api/fees/offline/${req.id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: nextStatus,
          comment,
          statusDate: `${todayIso()} ${new Date().toTimeString().slice(0, 5)}`,
          paymentId: nextStatus === "Approved" ? (req.paymentId || `${feesState.nextPaymentId++}/1`) : "",
        }),
      });
      Object.assign(req, data.offlinePayment);
      closeModal();
      renderOfflinePaymentsView();
      showToast(`Request #${req.id} marked ${nextStatus}`);
    } catch (err) {
      showToast(err.message);
    }
  });
}

function renderSearchFeesPaymentView() {
  const root = document.getElementById("view-search-fees-payment");
  if (!root) return;

  const query = feesState.searchPaymentId.trim().toLowerCase();
  const matches = [];
  if (query) {
    studentState.students.forEach((s) => {
      if (s.status !== "Active") return;
      getStudentFees(s.id).forEach((f) => {
        if (f.paymentId && f.paymentId.toLowerCase().includes(query)) {
          matches.push({ student: s, fee: f });
        }
      });
    });
  }

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Search Fees Payment</h1>
        <p class="page-sub">Fees Collection &rarr; Look up a payment receipt by Payment ID (e.g. 5461/1, 5486/1, 5507/1).</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div style="display:flex;gap:12px;align-items:flex-end;max-width:460px;">
          <div style="flex:1;">
            <label class="field-label" for="sfpInput">Payment ID <span class="req">*</span></label>
            <input class="field-input num" id="sfpInput" type="search" value="${feesState.searchPaymentId.replace(/"/g, "&quot;")}" placeholder="Enter Payment ID (e.g. 5461/1)" />
          </div>
          <button class="btn btn-primary" id="sfpBtn" type="button">Search</button>
        </div>
      </div>
    </div>

    ${
      query
        ? `
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Payment Results</div>
            <div class="panel-sub">${matches.length} matching payment(s)</div>
          </div>
        </div>
        <div class="table-wrap">
          <table style="font-size:13px;">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Date</th>
                <th>Admission No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Fee</th>
                <th>Mode</th>
                <th>Paid ($)</th>
                <th>Discount ($)</th>
                <th>Fine ($)</th>
                <th style="text-align:right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${
                matches.length
                  ? matches
                      .map(
                        ({ student: s, fee: f }) => `
                    <tr>
                      <td class="num"><strong>${f.paymentId}</strong></td>
                      <td class="num">${f.paidDate || "—"}</td>
                      <td class="num">${s.admissionNo}</td>
                      <td><strong>${s.firstName} ${s.lastName}</strong></td>
                      <td>${s.className} (${s.section})</td>
                      <td>${f.name}</td>
                      <td>${f.mode || "—"}</td>
                      <td class="num">$${fmtMoney(f.paid)}</td>
                      <td class="num">$${fmtMoney(f.discount)}</td>
                      <td class="num">$${fmtMoney(f.fine)}</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button class="btn btn-sm" type="button" data-sfp-print="${s.id}:${f.id}">Print</button>
                        <button class="btn btn-primary btn-sm" type="button" data-sfp-view="${s.id}">View</button>
                      </td>
                    </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="11" style="text-align:center;color:var(--ink-muted);padding:24px;">No payment found for "${feesState.searchPaymentId}".</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>`
        : ""
    }
  `;

  const runSearch = () => {
    feesState.searchPaymentId = document.getElementById("sfpInput").value;
    renderSearchFeesPaymentView();
  };

  document.getElementById("sfpBtn").addEventListener("click", runSearch);
  document.getElementById("sfpInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch();
  });

  root.querySelectorAll("[data-sfp-print]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [sid, fid] = btn.getAttribute("data-sfp-print").split(":");
      const s = studentState.students.find((x) => x.id === Number(sid));
      const f = s && getStudentFees(s.id).find((x) => x.id === fid);
      if (s && f) openReceiptModal(s, [f]);
    });
  });

  root.querySelectorAll("[data-sfp-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      feesState.activeStudentId = Number(btn.getAttribute("data-sfp-view"));
      feesState.selectedFeeIds.clear();
      showView("collect-fees");
    });
  });
}

function renderDueFeesRows() {
  const kw = feesState.dueKeyword.trim().toLowerCase();
  const rows = [];

  studentState.students.forEach((s) => {
    if (s.status !== "Active") return;
    if (feesState.dueClass && s.className !== feesState.dueClass) return;
    if (feesState.dueSection && s.section !== feesState.dueSection) return;
    getStudentFees(s.id).forEach((f) => {
      const bal = feeBalance(f);
      if (bal <= 0) return;
      if (feesState.dueFeeGroup && f.name !== feesState.dueFeeGroup) return;
      if (kw) {
        const hay = `${s.firstName} ${s.lastName} ${s.admissionNo} ${s.className} ${f.name}`.toLowerCase();
        if (!hay.includes(kw)) return;
      }
      rows.push({ student: s, fee: f, balance: bal });
    });
  });

  const sub = document.getElementById("sdfCount");
  if (sub) sub.textContent = `${rows.length} due fee record(s)`;

  const tbody = document.getElementById("sdfTbody");
  if (!tbody) return;

  tbody.innerHTML = rows.length
    ? rows
        .map(
          ({ student: s, fee: f, balance: bal }) => `
      <tr>
        <td style="padding:10px 8px;white-space:nowrap;">${s.className}-${s.section}</td>
        <td class="num" style="padding:10px 8px;">${s.admissionNo}</td>
        <td style="padding:10px 8px;"><strong>${s.firstName} ${s.lastName}</strong></td>
        <td style="padding:10px 8px;">${s.className} General (${f.name})</td>
        <td class="num" style="padding:10px 8px;">$${fmtMoney(f.amount)}</td>
        <td class="num" style="padding:10px 8px;">$${fmtMoney(f.paid)}</td>
        <td class="num" style="padding:10px 8px;">$${fmtMoney(f.discount)}</td>
        <td class="num" style="padding:10px 8px;">$${fmtMoney(f.fine)}</td>
        <td class="num" style="padding:10px 8px;"><strong>$${fmtMoney(bal)}</strong></td>
        <td style="text-align:right;padding:10px 8px;white-space:nowrap;">
          <button class="btn btn-primary btn-sm" type="button" data-sdf-collect="${s.id}">$ Add Fees</button>
        </td>
      </tr>`
        )
        .join("")
    : `<tr><td colspan="10" style="text-align:center;color:var(--ink-muted);padding:24px;">No due fees found for selected criteria.</td></tr>`;

  tbody.querySelectorAll("[data-sdf-collect]").forEach((btn) => {
    btn.addEventListener("click", () => {
      feesState.activeStudentId = Number(btn.getAttribute("data-sdf-collect"));
      feesState.selectedFeeIds.clear();
      showView("collect-fees");
    });
  });
}

function renderSearchDueFeesView() {
  const root = document.getElementById("view-search-due-fees");
  if (!root) return;

  const feeNames = getStudentFees(studentState.students[0]?.id || 1).map((f) => f.name);

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Search Due Fees</h1>
        <p class="page-sub">Fees Collection &rarr; Filter unpaid/partial fees and jump to Collect Fees.</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-head">
        <div>
          <div class="panel-title">Select Criteria</div>
          <div class="panel-sub">Filter due fees by fees group, class, and section</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="filter-bar">
          <div>
            <label class="field-label" for="sdfGroup">Fees Group <span class="req">*</span></label>
            <select class="field-input" id="sdfGroup">
              <option value="">All Fees Groups</option>
              ${feeNames.map((n) => `<option value="${n}" ${feesState.dueFeeGroup === n ? "selected" : ""}>${n}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="sdfClass">Class</label>
            <select class="field-input" id="sdfClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${feesState.dueClass === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="sdfSection">Section</label>
            <select class="field-input" id="sdfSection">
              <option value="">All Sections</option>
              ${SECTIONS.map((s) => `<option value="${s}" ${feesState.dueSection === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-primary" id="sdfSearchBtn" type="button">Search</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head" style="flex-wrap:wrap;gap:12px;">
        <div>
          <div class="panel-title">Student List</div>
          <div class="panel-sub" id="sdfCount"></div>
        </div>
        <input class="field-input" id="sdfKeyword" type="search" value="${feesState.dueKeyword.replace(/"/g, "&quot;")}" placeholder="Search student or fee..." style="width:240px;" />
      </div>
      <div class="table-wrap">
        <table style="font-size:13px;">
          <thead>
            <tr>
              <th style="padding:10px 8px;">Class</th>
              <th style="padding:10px 8px;">Admission No</th>
              <th style="padding:10px 8px;">Student Name</th>
              <th style="padding:10px 8px;">Fees Group</th>
              <th style="padding:10px 8px;">Amount ($)</th>
              <th style="padding:10px 8px;">Paid ($)</th>
              <th style="padding:10px 8px;">Discount ($)</th>
              <th style="padding:10px 8px;">Fine ($)</th>
              <th style="padding:10px 8px;">Balance ($)</th>
              <th style="text-align:right;padding:10px 8px;">Action</th>
            </tr>
          </thead>
          <tbody id="sdfTbody"></tbody>
        </table>
      </div>
    </div>
  `;

  renderDueFeesRows();

  const applyCriteria = () => {
    feesState.dueFeeGroup = document.getElementById("sdfGroup").value;
    feesState.dueClass = document.getElementById("sdfClass").value;
    feesState.dueSection = document.getElementById("sdfSection").value;
    renderDueFeesRows();
  };

  document.getElementById("sdfSearchBtn").addEventListener("click", applyCriteria);
  document.getElementById("sdfGroup").addEventListener("change", applyCriteria);
  document.getElementById("sdfClass").addEventListener("change", applyCriteria);
  document.getElementById("sdfSection").addEventListener("change", applyCriteria);
  document.getElementById("sdfKeyword").addEventListener("input", (e) => {
    feesState.dueKeyword = e.target.value;
    renderDueFeesRows();
  });
}

function renderFeesReminderView() {
  const root = document.getElementById("view-fees-reminder");
  if (!root) return;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Fees Reminder</h1>
        <p class="page-sub">Fees Collection &rarr; Configure automatic before/after due-date fee reminders.</p>
      </div>
    </div>

    <div class="panel">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width:160px;">Action</th>
              <th style="width:200px;">Reminder Type</th>
              <th>Days</th>
            </tr>
          </thead>
          <tbody>
            ${feesState.reminders
              .map(
                (r) => `
              <tr>
                <td>
                  <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;">
                    <input type="checkbox" data-rem-active="${r.id}" ${r.active ? "checked" : ""} /> Active
                  </label>
                </td>
                <td>${r.type}</td>
                <td>
                  <input class="field-input num" type="number" min="0" data-rem-days="${r.id}" value="${r.days}" />
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="panel-body" style="display:flex;justify-content:flex-end;border-top:1px solid var(--border);padding:14px 20px;">
        <button class="btn btn-primary" id="remSaveBtn" type="button">Save</button>
      </div>
    </div>
  `;

  document.getElementById("remSaveBtn").addEventListener("click", async () => {
    feesState.reminders.forEach((r) => {
      const cb = root.querySelector(`[data-rem-active="${r.id}"]`);
      const daysInput = root.querySelector(`[data-rem-days="${r.id}"]`);
      if (cb) r.active = cb.checked;
      if (daysInput) r.days = Math.max(0, Number(daysInput.value || 0));
    });
    try {
      await csApi("/api/fees/state/reminders", { method: "PUT", body: JSON.stringify({ payload: feesState.reminders }) });
      showToast("Fees reminder settings saved");
    } catch (err) { showToast(err.message); }
  });
}

function renderCarryForwardRows() {
  const cf = feesState.carryForward;
  const kw = cf.keyword.trim().toLowerCase();
  const students = studentState.students.filter((s) => {
    if (s.status !== "Active") return false;
    if (cf.classFilter && s.className !== cf.classFilter) return false;
    if (cf.sectionFilter && s.section !== cf.sectionFilter) return false;
    if (cf.deleteMode && !(Number(cf.balances[s.id] || 0) > 0)) return false;
    if (kw) {
      const hay = `${s.firstName} ${s.lastName} ${s.admissionNo} ${s.rollNo} ${s.fatherName}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("cfTbody");
  if (!tbody) return;

  if (!students.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:28px;">No data available in table</td></tr>`;
    return;
  }

  if (cf.deleteMode) {
    tbody.innerHTML = students
      .map(
        (s) => `
      <tr>
        <td><input type="checkbox" data-cf-del-check="${s.id}" ${cf.selectedIds.has(s.id) ? "checked" : ""} /></td>
        <td><strong>${s.firstName} ${s.lastName}</strong></td>
        <td class="num">${s.admissionNo}</td>
        <td class="num">${s.admissionDate}</td>
        <td class="num">${s.rollNo}</td>
        <td>${s.fatherName}</td>
        <td class="num"><strong>$${fmtMoney(cf.balances[s.id] || 0)}</strong></td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("[data-cf-del-check]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = Number(cb.getAttribute("data-cf-del-check"));
        if (cb.checked) cf.selectedIds.add(id);
        else cf.selectedIds.delete(id);
      });
    });
    return;
  }

  tbody.innerHTML = students
    .map((s) => {
      const bal = Number(cf.balances[s.id] || 0);
      const assigned = bal > 0;
      return `
        <tr>
          <td><strong>${s.firstName} ${s.lastName}</strong></td>
          <td class="num">${s.admissionNo}</td>
          <td class="num">${s.admissionDate}</td>
          <td class="num">${s.rollNo}</td>
          <td>${s.fatherName}</td>
          <td style="width:150px;">
            <input class="field-input num" type="number" step="0.01" min="0" data-cf-bal="${s.id}" value="${fmtMoney(bal)}" />
          </td>
          <td><span class="badge ${assigned ? "b-paid" : "b-pending"}">${assigned ? "Assigned" : "Not Assigned"}</span></td>
        </tr>`;
    })
    .join("");
}

function renderFeesCarryForwardView() {
  const root = document.getElementById("view-fees-carry-forward");
  if (!root) return;
  const cf = feesState.carryForward;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">${cf.deleteMode ? "Delete Carry Forward" : "Fees Carry Forward"}</h1>
        <p class="page-sub">Fees Collection &rarr; ${cf.deleteMode ? "Remove assigned previous session balance fees." : "Assign previous session balance fees to students."}</p>
      </div>
      <button class="btn ${cf.deleteMode ? "" : "btn-primary"}" id="cfToggleModeBtn" type="button">
        ${cf.deleteMode ? "&larr; Back to Carry Forward" : "Delete Carry Forward"}
      </button>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-head">
        <div>
          <div class="panel-title">Select Criteria</div>
          <div class="panel-sub">Select class and section</div>
        </div>
      </div>
      <div class="panel-body">
        <div class="filter-bar" style="grid-template-columns:1fr 1fr auto;">
          <div>
            <label class="field-label" for="cfClass">Class <span class="req">*</span></label>
            <select class="field-input" id="cfClass">
              ${CLASSES.map((c) => `<option value="${c}" ${cf.classFilter === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="cfSection">Section <span class="req">*</span></label>
            <select class="field-input" id="cfSection">
              ${SECTIONS.map((s) => `<option value="${s}" ${cf.sectionFilter === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-primary" id="cfSearchBtn" type="button">Search</button>
        </div>
      </div>
    </div>

    ${
      cf.searched
        ? `
      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:12px;">
          <div>
            <div class="panel-title">Previous Session Balance Fees</div>
            <div class="panel-sub" style="color:var(--rose);font-weight:600;">Due Date: 02/06/2027</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            ${
              cf.deleteMode
                ? `<label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
                     <input type="checkbox" id="cfSelectAllDel" /> Select All
                   </label>
                   <button class="btn btn-primary btn-sm" id="cfDeleteBtn" type="button">Delete</button>`
                : `<button class="btn btn-primary btn-sm" id="cfSaveBtn" type="button">Save</button>`
            }
            <input class="field-input" id="cfSearchInput" type="search" value="${cf.keyword.replace(/"/g, "&quot;")}" placeholder="Search..." style="width:200px;" />
          </div>
        </div>
        <div class="table-wrap">
          <table style="font-size:13px;">
            <thead>
              <tr>
                ${cf.deleteMode ? `<th style="width:36px;">#</th>` : ""}
                <th>Student Name</th>
                <th>Admission No</th>
                <th>Admission Date</th>
                <th>Roll Number</th>
                <th>Father Name</th>
                <th>Balance ($)</th>
                ${cf.deleteMode ? "" : `<th>Status</th>`}
              </tr>
            </thead>
            <tbody id="cfTbody"></tbody>
          </table>
        </div>
      </div>`
        : ""
    }
  `;

  document.getElementById("cfToggleModeBtn").addEventListener("click", () => {
    cf.deleteMode = !cf.deleteMode;
    cf.selectedIds.clear();
    cf.searched = true;
    renderFeesCarryForwardView();
  });

  document.getElementById("cfSearchBtn").addEventListener("click", () => {
    cf.classFilter = document.getElementById("cfClass").value;
    cf.sectionFilter = document.getElementById("cfSection").value;
    cf.searched = true;
    cf.selectedIds.clear();
    renderFeesCarryForwardView();
  });

  if (cf.searched) {
    renderCarryForwardRows();

    document.getElementById("cfSearchInput").addEventListener("input", (e) => {
      cf.keyword = e.target.value;
      renderCarryForwardRows();
    });

    if (cf.deleteMode) {
      document.getElementById("cfSelectAllDel").addEventListener("change", (e) => {
        const checked = e.target.checked;
        cf.selectedIds.clear();
        if (checked) {
          root.querySelectorAll("[data-cf-del-check]").forEach((cb) => {
            cb.checked = true;
            cf.selectedIds.add(Number(cb.getAttribute("data-cf-del-check")));
          });
        } else {
          root.querySelectorAll("[data-cf-del-check]").forEach((cb) => (cb.checked = false));
        }
      });

      document.getElementById("cfDeleteBtn").addEventListener("click", async () => {
        if (!cf.selectedIds.size) {
          showToast("Select at least one record to delete");
          return;
        }
        const count = cf.selectedIds.size;
        cf.selectedIds.forEach((id) => delete cf.balances[id]);
        cf.selectedIds.clear();
        try {
          await csApi("/api/fees/state/carryForwardBalances", { method: "PUT", body: JSON.stringify({ payload: cf.balances }) });
          renderFeesCarryForwardView();
          showToast(`Deleted ${count} carry forward balance(s)`);
        } catch (err) { showToast(err.message); }
      });
    } else {
      document.getElementById("cfSaveBtn").addEventListener("click", async () => {
        root.querySelectorAll("[data-cf-bal]").forEach((inp) => {
          const id = Number(inp.getAttribute("data-cf-bal"));
          const val = Math.max(0, Number(inp.value || 0));
          if (val > 0) cf.balances[id] = val;
          else delete cf.balances[id];
        });
        try {
          await csApi("/api/fees/state/carryForwardBalances", { method: "PUT", body: JSON.stringify({ payload: cf.balances }) });
          renderCarryForwardRows();
          showToast("Carry forward balances saved");
        } catch (err) { showToast(err.message); }
      });
    }
  }
}

function renderFeesGroupView() {
  const root = document.getElementById("view-fees-group");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const editing = editId ? feesState.feeGroups.find((g) => g.id === editId) : null;
    const rows = feesState.feeGroups.filter((g) => !kw || `${g.name} ${g.desc}`.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Fees Group</h1>
          <p class="page-sub">Fees Collection &rarr; Create and manage fee groups.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Fees Group" : "Add Fees Group"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:12px;">
              <label class="field-label" for="fgName">Name <span class="req">*</span></label>
              <input class="field-input" id="fgName" value="${editing ? editing.name.replace(/"/g, "&quot;") : ""}" placeholder="e.g. Class 1 General" />
            </div>
            <div style="margin-bottom:14px;">
              <label class="field-label" for="fgDesc">Description</label>
              <textarea class="field-input" id="fgDesc" rows="3">${editing ? editing.desc : ""}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="fgCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="fgSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Fees Group List</div>
            <input class="field-input" id="fgSearch" type="search" value="${kw.replace(/"/g, "&quot;")}" placeholder="Search..." style="width:220px;" />
          </div>
          <div class="table-wrap">
            <table style="font-size:13px;">
              <thead><tr><th>Name</th><th>Description</th><th style="text-align:right">Action</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (g) => `
                  <tr>
                    <td><strong>${g.name}</strong></td>
                    <td>${g.desc || "—"}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-fg-edit="${g.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-fg-del="${g.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fgSave").addEventListener("click", async () => {
      const name = document.getElementById("fgName").value.trim();
      const desc = document.getElementById("fgDesc").value.trim();
      if (!name) return showToast("Enter a group name");
      try {
        if (editing) {
          const data = await csApi(`/api/fees/catalog/groups/${editing.id}`, { method: "PUT", body: JSON.stringify({ name, desc }) });
          Object.assign(editing, data.item);
          editId = null;
          showToast("Fees group updated");
        } else {
          const data = await csApi("/api/fees/catalog/groups", { method: "POST", body: JSON.stringify({ name, desc }) });
          feesState.feeGroups.push(data.item);
          showToast("Fees group added");
        }
        draw();
      } catch (err) { showToast(err.message); }
    });

    const cancelBtn = document.getElementById("fgCancel");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editId = null; draw(); });

    document.getElementById("fgSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("fgSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(kw.length, kw.length); }
    });

    root.querySelectorAll("[data-fg-edit]").forEach((b) =>
      b.addEventListener("click", () => { editId = Number(b.getAttribute("data-fg-edit")); draw(); })
    );
    root.querySelectorAll("[data-fg-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.getAttribute("data-fg-del"));
        try {
          await csApi(`/api/fees/catalog/groups/${id}`, { method: "DELETE" });
          feesState.feeGroups = feesState.feeGroups.filter((g) => g.id !== id);
          showToast("Fees group deleted");
          draw();
        } catch (err) { showToast(err.message); }
      })
    );
  };
  draw();
}

function renderFeesTypeView() {
  const root = document.getElementById("view-fees-type");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const editing = editId ? feesState.feeTypes.find((t) => t.id === editId) : null;
    const rows = feesState.feeTypes.filter((t) => !kw || `${t.name} ${t.code}`.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Fees Type</h1>
          <p class="page-sub">Fees Collection &rarr; Define fee heads and codes.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Fees Type" : "Add Fees Type"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:12px;">
              <label class="field-label" for="ftName">Name <span class="req">*</span></label>
              <input class="field-input" id="ftName" value="${editing ? editing.name.replace(/"/g, "&quot;") : ""}" placeholder="e.g. Tuition Fees" />
            </div>
            <div style="margin-bottom:12px;">
              <label class="field-label" for="ftCode">Fees Code <span class="req">*</span></label>
              <input class="field-input num" id="ftCode" value="${editing ? editing.code.replace(/"/g, "&quot;") : ""}" placeholder="e.g. tuition-fees" />
            </div>
            <div style="margin-bottom:14px;">
              <label class="field-label" for="ftDesc">Description</label>
              <textarea class="field-input" id="ftDesc" rows="3">${editing ? editing.desc : ""}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="ftCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="ftSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Fees Type List</div>
            <input class="field-input" id="ftSearch" type="search" value="${kw.replace(/"/g, "&quot;")}" placeholder="Search..." style="width:220px;" />
          </div>
          <div class="table-wrap">
            <table style="font-size:13px;">
              <thead><tr><th>Name</th><th>Fees Code</th><th style="text-align:right">Action</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    (t) => `
                  <tr>
                    <td><strong>${t.name}</strong></td>
                    <td class="num">${t.code}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-ft-edit="${t.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-ft-del="${t.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("ftSave").addEventListener("click", async () => {
      const name = document.getElementById("ftName").value.trim();
      const code = document.getElementById("ftCode").value.trim();
      const desc = document.getElementById("ftDesc").value.trim();
      if (!name || !code) return showToast("Name and Fees Code are required");
      try {
        if (editing) {
          const data = await csApi(`/api/fees/catalog/types/${editing.id}`, { method: "PUT", body: JSON.stringify({ name, code, desc }) });
          Object.assign(editing, data.item);
          editId = null;
          showToast("Fees type updated");
        } else {
          const data = await csApi("/api/fees/catalog/types", { method: "POST", body: JSON.stringify({ name, code, desc }) });
          feesState.feeTypes.push(data.item);
          showToast("Fees type added");
        }
        draw();
      } catch (err) { showToast(err.message); }
    });

    const cancelBtn = document.getElementById("ftCancel");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editId = null; draw(); });

    document.getElementById("ftSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("ftSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(kw.length, kw.length); }
    });

    root.querySelectorAll("[data-ft-edit]").forEach((b) =>
      b.addEventListener("click", () => { editId = Number(b.getAttribute("data-ft-edit")); draw(); })
    );
    root.querySelectorAll("[data-ft-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.getAttribute("data-ft-del"));
        try {
          await csApi(`/api/fees/catalog/types/${id}`, { method: "DELETE" });
          feesState.feeTypes = feesState.feeTypes.filter((t) => t.id !== id);
          showToast("Fees type deleted");
          draw();
        } catch (err) { showToast(err.message); }
      })
    );
  };
  draw();
}

function renderFeesDiscountView() {
  const root = document.getElementById("view-fees-discount");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const editing = editId ? feesState.feeDiscounts.find((d) => d.id === editId) : null;
    const rows = feesState.feeDiscounts.filter((d) => !kw || `${d.name} ${d.code}`.toLowerCase().includes(kw.toLowerCase()));
    const dType = editing ? editing.type : "Fix Amount";

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Fees Discount</h1>
          <p class="page-sub">Fees Collection &rarr; Create percentage or fixed-amount fee discounts.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:310px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Fees Discount" : "Add Fees Discount"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fdName">Name <span class="req">*</span></label>
              <input class="field-input" id="fdName" value="${editing ? editing.name.replace(/"/g, "&quot;") : ""}" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fdCode">Discount Code <span class="req">*</span></label>
              <input class="field-input num" id="fdCode" value="${editing ? editing.code.replace(/"/g, "&quot;") : ""}" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label">Discount Type</label>
              <div style="display:flex;gap:16px;font-size:13.5px;padding:4px 0;">
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="radio" name="fdType" value="Percentage" ${dType === "Percentage" ? "checked" : ""} /> Percentage</label>
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="radio" name="fdType" value="Fix Amount" ${dType === "Fix Amount" ? "checked" : ""} /> Fix Amount</label>
              </div>
            </div>
            <div class="form-grid form-grid-2" style="gap:10px;margin-bottom:10px;">
              <div>
                <label class="field-label" for="fdPct">Percentage (%)</label>
                <input class="field-input num" id="fdPct" type="number" step="0.01" value="${editing ? editing.pct : ""}" />
              </div>
              <div>
                <label class="field-label" for="fdAmt">Amount ($)</label>
                <input class="field-input num" id="fdAmt" type="number" step="0.01" value="${editing ? editing.amount : ""}" />
              </div>
              <div>
                <label class="field-label" for="fdUses">Number Of Use Count <span class="req">*</span></label>
                <input class="field-input num" id="fdUses" type="number" min="1" value="${editing ? editing.uses : 10}" />
              </div>
              <div>
                <label class="field-label" for="fdExp">Expiry Date</label>
                <input class="field-input" id="fdExp" type="date" value="${editing ? editing.expiry : ""}" />
              </div>
            </div>
            <div style="margin-bottom:12px;">
              <label class="field-label" for="fdDesc">Description</label>
              <textarea class="field-input" id="fdDesc" rows="2">${editing ? editing.desc : ""}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="fdCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="fdSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Fees Discount List</div>
            <input class="field-input" id="fdSearch" type="search" value="${kw.replace(/"/g, "&quot;")}" placeholder="Search..." style="width:220px;" />
          </div>
          <div class="table-wrap">
            <table style="font-size:13px;">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>%</th>
                  <th>Amount ($)</th>
                  <th>Use Count</th>
                  <th>Expiry</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (d) => `
                  <tr>
                    <td><strong>${d.name}</strong></td>
                    <td class="num">${d.code}</td>
                    <td class="num">${d.pct !== "" ? fmtMoney(d.pct) : "—"}</td>
                    <td class="num">${d.amount !== "" ? "$" + fmtMoney(d.amount) : "—"}</td>
                    <td class="num">${d.uses}</td>
                    <td class="num">${d.expiry || "—"}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-fd-edit="${d.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-fd-del="${d.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fdSave").addEventListener("click", async () => {
      const name = document.getElementById("fdName").value.trim();
      const code = document.getElementById("fdCode").value.trim();
      const type = document.querySelector('input[name="fdType"]:checked')?.value || "Fix Amount";
      const pct = document.getElementById("fdPct").value;
      const amount = document.getElementById("fdAmt").value;
      const uses = Number(document.getElementById("fdUses").value || 1);
      const expiry = document.getElementById("fdExp").value;
      const desc = document.getElementById("fdDesc").value.trim();
      if (!name || !code) return showToast("Name and Discount Code are required");
      const payload = { name, code, type, pct: type === "Percentage" ? Number(pct || 0) : "", amount: type === "Fix Amount" ? Number(amount || 0) : "", uses, expiry, desc };
      try {
        if (editing) {
          const data = await csApi(`/api/fees/catalog/discounts/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
          Object.assign(editing, data.item);
          editId = null;
          showToast("Discount updated");
        } else {
          const data = await csApi("/api/fees/catalog/discounts", { method: "POST", body: JSON.stringify(payload) });
          feesState.feeDiscounts.push(data.item);
          showToast("Discount added");
        }
        draw();
      } catch (err) { showToast(err.message); }
    });

    const cancelBtn = document.getElementById("fdCancel");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editId = null; draw(); });

    document.getElementById("fdSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("fdSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(kw.length, kw.length); }
    });

    root.querySelectorAll("[data-fd-edit]").forEach((b) =>
      b.addEventListener("click", () => { editId = Number(b.getAttribute("data-fd-edit")); draw(); })
    );
    root.querySelectorAll("[data-fd-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.getAttribute("data-fd-del"));
        try {
          await csApi(`/api/fees/catalog/discounts/${id}`, { method: "DELETE" });
          feesState.feeDiscounts = feesState.feeDiscounts.filter((d) => d.id !== id);
          showToast("Discount deleted");
          draw();
        } catch (err) { showToast(err.message); }
      })
    );
  };
  draw();
}

function renderFeesMasterAssignView() {
  const root = document.getElementById("view-fees-master");
  const st = feesState.feeMasterAssign;
  const group = feesState.feeGroups.find((g) => g.id === st.groupId);
  if (!root || !group) {
    st.groupId = null;
    renderFeesMasterView();
    return;
  }

  const groupItems = feesState.feeMasters.filter((m) => m.groupId === group.id);
  const categories = [...new Set(studentState.students.map((s) => s.category))];
  const assignedSet = st.assignedMap[group.id] || new Set();

  const matchingStudents = st.searched
    ? studentState.students.filter((s) => {
        if (s.status !== "Active") return false;
        if (st.cls && s.className !== st.cls) return false;
        if (st.section && s.section !== st.section) return false;
        if (st.category && s.category !== st.category) return false;
        if (st.gender && s.gender !== st.gender) return false;
        if (st.rte && s.rte !== st.rte) return false;
        return true;
      })
    : [];

  const allChecked = matchingStudents.length > 0 && matchingStudents.every((s) => assignedSet.has(s.id));

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Assign Fees Group &mdash; ${group.name}</h1>
        <p class="page-sub">Fees Master &rarr; Select a class/criteria and assign this fee group to students in one click.</p>
      </div>
      <button class="btn" id="fmaBackBtn" type="button">&larr; Back to Fees Master</button>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
      <div class="panel-body">
        <div class="form-grid" style="grid-template-columns:repeat(5,1fr) auto;align-items:end;gap:12px;">
          <div>
            <label class="field-label">Class</label>
            <select class="field-input" id="fmaClass">
              <option value="">All Classes</option>
              ${CLASSES.map((c) => `<option value="${c}" ${st.cls === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Section</label>
            <select class="field-input" id="fmaSection">
              <option value="">All Sections</option>
              ${SECTIONS.map((s) => `<option value="${s}" ${st.section === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Category</label>
            <select class="field-input" id="fmaCategory">
              <option value="">All</option>
              ${categories.map((c) => `<option value="${c}" ${st.category === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Gender</label>
            <select class="field-input" id="fmaGender">
              <option value="">All</option>
              <option value="Male" ${st.gender === "Male" ? "selected" : ""}>Male</option>
              <option value="Female" ${st.gender === "Female" ? "selected" : ""}>Female</option>
            </select>
          </div>
          <div>
            <label class="field-label">RTE</label>
            <select class="field-input" id="fmaRte">
              <option value="">All</option>
              <option value="Yes" ${st.rte === "Yes" ? "selected" : ""}>Yes</option>
              <option value="No" ${st.rte === "No" ? "selected" : ""}>No</option>
            </select>
          </div>
          <button class="btn btn-primary" id="fmaSearchBtn" type="button">Search</button>
        </div>
      </div>
    </div>

    ${
      st.searched
        ? `
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Assign Fees Group</div>
          <button class="btn btn-primary btn-sm" id="fmaSaveBtn" type="button">Save</button>
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:280px 1fr;gap:20px;align-items:start;">
            <div>
              <div style="font-weight:700;margin-bottom:8px;">${group.name}</div>
              <table style="font-size:13px;">
                <thead><tr><th>Fees Code</th><th style="text-align:right">Amount</th></tr></thead>
                <tbody>
                  ${
                    groupItems.length
                      ? groupItems
                          .map((m) => {
                            const ft = feesState.feeTypes.find((t) => t.id === m.typeId);
                            return `<tr><td class="num">${ft ? ft.code : "fee"}</td><td class="num" style="text-align:right">$${fmtMoney(m.amount)}</td></tr>`;
                          })
                          .join("")
                      : `<tr><td colspan="2" style="color:var(--ink-muted);">No fee items in group</td></tr>`
                  }
                </tbody>
              </table>
            </div>

            <div class="table-wrap">
              <table style="font-size:13px;">
                <thead>
                  <tr>
                    <th style="width:52px;"><label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="fmaAll" ${allChecked ? "checked" : ""} /> All</label></th>
                    <th>Admission No</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Father Name</th>
                    <th>Category</th>
                    <th>Gender</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    matchingStudents.length
                      ? matchingStudents
                          .map(
                            (s) => `
                        <tr>
                          <td><input type="checkbox" data-fma-stu="${s.id}" ${assignedSet.has(s.id) ? "checked" : ""} /></td>
                          <td class="num">${s.admissionNo}</td>
                          <td><strong>${s.firstName} ${s.lastName}</strong></td>
                          <td>${s.className} (${s.section})</td>
                          <td>${s.fatherName}</td>
                          <td>${s.category}</td>
                          <td>${s.gender}</td>
                        </tr>`
                          )
                          .join("")
                      : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:20px;">No students match the selected criteria.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>`
        : ""
    }
  `;

  document.getElementById("fmaBackBtn").addEventListener("click", () => {
    st.groupId = null;
    st.searched = false;
    renderFeesMasterView();
  });

  document.getElementById("fmaSearchBtn").addEventListener("click", () => {
    st.cls = document.getElementById("fmaClass").value;
    st.section = document.getElementById("fmaSection").value;
    st.category = document.getElementById("fmaCategory").value;
    st.gender = document.getElementById("fmaGender").value;
    st.rte = document.getElementById("fmaRte").value;
    st.searched = true;
    renderFeesMasterAssignView();
  });

  if (st.searched) {
    document.getElementById("fmaAll").addEventListener("change", (e) => {
      root.querySelectorAll("[data-fma-stu]").forEach((cb) => { cb.checked = e.target.checked; });
    });

    document.getElementById("fmaSaveBtn").addEventListener("click", async () => {
      if (!st.assignedMap[group.id]) st.assignedMap[group.id] = new Set();
      const targetSet = st.assignedMap[group.id];
      let addedCount = 0;

      root.querySelectorAll("[data-fma-stu]").forEach((cb) => {
        const sid = Number(cb.getAttribute("data-fma-stu"));
        if (cb.checked) {
          targetSet.add(sid);
          addedCount++;
          const ledger = getStudentFees(sid);
          groupItems.forEach((m) => {
            const ft = feesState.feeTypes.find((t) => t.id === m.typeId);
            const label = ft ? `${ft.name} (${ft.code})` : `Fee #${m.id}`;
            if (!ledger.some((f) => f.name === label)) {
              ledger.push({
                id: `fm-${m.id}`,
                name: label,
                dueDate: m.dueDate || "04/11/2026",
                amount: m.amount,
                discount: 0,
                fine: 0,
                paid: 0,
                paymentId: "",
                mode: "",
                paidDate: "",
              });
            }
          });
        } else {
          targetSet.delete(sid);
        }
      });

      try {
        const serialized = Object.fromEntries(
          Object.entries(feesState.feeMasterAssign.assignedMap).map(([k, s]) => [k, Array.from(s)])
        );
        await csApi("/api/fees/state/assignedMap", { method: "PUT", body: JSON.stringify({ payload: serialized }) });
        showToast(`Assigned "${group.name}" to ${addedCount} student(s)`);
      } catch (err) { showToast(err.message); }
    });
  }
}

function renderFeesMasterView() {
  if (feesState.feeMasterAssign.groupId) {
    renderFeesMasterAssignView();
    return;
  }

  const root = document.getElementById("view-fees-master");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const editing = editId ? feesState.feeMasters.find((m) => m.id === editId) : null;
    const fineType = editing ? editing.fineType : "None";

    const grouped = feesState.feeGroups
      .map((g) => ({
        group: g,
        items: feesState.feeMasters.filter((m) => {
          if (m.groupId !== g.id) return false;
          if (!kw) return true;
          const ft = feesState.feeTypes.find((t) => t.id === m.typeId);
          return `${g.name} ${ft ? ft.name + " " + ft.code : ""}`.toLowerCase().includes(kw.toLowerCase());
        }),
      }))
      .filter((x) => x.items.length > 0);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Fees Master : 2026-27</h1>
          <p class="page-sub">Fees Collection &rarr; Configure fee amounts per group and assign them to whole classes.</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:310px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Fees Master" : "Add Fees Master : 2026-27"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fmGroup">Fees Group <span class="req">*</span></label>
              <select class="field-input" id="fmGroup">
                ${feesState.feeGroups.map((g) => `<option value="${g.id}" ${editing && editing.groupId === g.id ? "selected" : ""}>${g.name}</option>`).join("")}
              </select>
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fmType">Fees Type <span class="req">*</span></label>
              <select class="field-input" id="fmType">
                ${feesState.feeTypes.map((t) => `<option value="${t.id}" ${editing && editing.typeId === t.id ? "selected" : ""}>${t.name}</option>`).join("")}
              </select>
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fmDue">Due Date</label>
              <input class="field-input" id="fmDue" type="date" value="${editing ? editing.dueDate : "2026-04-11"}" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label" for="fmAmt">Amount ($) <span class="req">*</span></label>
              <input class="field-input num" id="fmAmt" type="number" step="0.01" min="0" value="${editing ? editing.amount : ""}" placeholder="350.00" />
            </div>
            <div style="margin-bottom:10px;">
              <label class="field-label">Fine Type</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:13px;padding:4px 0;">
                ${["None", "Percentage", "Fix Amount", "Cumulative"]
                  .map((ft) => `<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="radio" name="fmFineType" value="${ft}" ${fineType === ft ? "checked" : ""} /> ${ft}</label>`)
                  .join("")}
              </div>
            </div>
            <div class="form-grid form-grid-2" style="gap:10px;margin-bottom:14px;">
              <div>
                <label class="field-label" for="fmPct">Percentage (%)</label>
                <input class="field-input num" id="fmPct" type="number" step="0.01" value="${editing ? editing.pct : 0}" />
              </div>
              <div>
                <label class="field-label" for="fmFineAmt">Fix Amount ($)</label>
                <input class="field-input num" id="fmFineAmt" type="number" step="0.01" value="${editing ? editing.fineAmt : 0}" />
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="fmCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="fmSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Fees Master List : 2026-27</div>
            <input class="field-input" id="fmSearch" type="search" value="${kw.replace(/"/g, "&quot;")}" placeholder="Search..." style="width:220px;" />
          </div>
          <div class="table-wrap">
            <table style="font-size:13px;">
              <thead>
                <tr>
                  <th>Fees Group</th>
                  <th>Fees Code</th>
                  <th>Amount</th>
                  <th>Fine Type</th>
                  <th>Due Date</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  grouped.length
                    ? grouped
                        .map(({ group: g, items }) =>
                          items
                            .map((m, idx) => {
                              const ft = feesState.feeTypes.find((t) => t.id === m.typeId);
                              return `
                                <tr>
                                  <td style="white-space:nowrap;">
                                    ${idx === 0 ? `<strong>${g.name}</strong>` : ""}
                                  </td>
                                  <td>
                                    <strong>${ft ? ft.name : "Fee"}</strong>
                                    ${ft ? `<div class="stu-sub">${ft.code}</div>` : ""}
                                  </td>
                                  <td class="num" style="white-space:nowrap;">$${fmtMoney(m.amount)}</td>
                                  <td style="white-space:nowrap;">${m.fineType}${m.fineAmt ? ` ($${fmtMoney(m.fineAmt)})` : ""}</td>
                                  <td class="num" style="white-space:nowrap;">${m.dueDate}</td>
                                  <td style="text-align:right;white-space:nowrap;">
                                    ${idx === 0 ? `<button class="btn btn-primary btn-sm" type="button" data-fm-assign="${g.id}" title="Assign Fees Group"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg></button>` : ""}
                                    <button class="btn btn-sm" type="button" data-fm-edit="${m.id}" title="Edit">&#9998;</button>
                                    <button class="btn btn-sm" type="button" data-fm-del="${m.id}" title="Delete">&times;</button>
                                  </td>
                                </tr>`;
                            })
                            .join("")
                        )
                        .join("")
                    : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);padding:24px;">No fee masters found.</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fmSave").addEventListener("click", async () => {
      const groupId = Number(document.getElementById("fmGroup").value);
      const typeId = Number(document.getElementById("fmType").value);
      const dueDate = document.getElementById("fmDue").value;
      const amount = Number(document.getElementById("fmAmt").value || 0);
      const nextFineType = document.querySelector('input[name="fmFineType"]:checked')?.value || "None";
      const pct = Number(document.getElementById("fmPct").value || 0);
      const fineAmt = Number(document.getElementById("fmFineAmt").value || 0);
      if (amount <= 0) return showToast("Enter a valid Amount");
      const payload = { groupId, typeId, dueDate, amount, fineType: nextFineType, pct, fineAmt };
      try {
        if (editing) {
          const data = await csApi(`/api/fees/catalog/masters/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
          Object.assign(editing, data.item);
          editId = null;
          showToast("Fees master updated");
        } else {
          const data = await csApi("/api/fees/catalog/masters", { method: "POST", body: JSON.stringify(payload) });
          feesState.feeMasters.push(data.item);
          showToast("Fees master added");
        }
        draw();
      } catch (err) { showToast(err.message); }
    });

    const cancelBtn = document.getElementById("fmCancel");
    if (cancelBtn) cancelBtn.addEventListener("click", () => { editId = null; draw(); });

    document.getElementById("fmSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("fmSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(kw.length, kw.length); }
    });

    root.querySelectorAll("[data-fm-assign]").forEach((b) =>
      b.addEventListener("click", () => {
        feesState.feeMasterAssign.groupId = Number(b.getAttribute("data-fm-assign"));
        feesState.feeMasterAssign.searched = false;
        renderFeesMasterAssignView();
      })
    );
    root.querySelectorAll("[data-fm-edit]").forEach((b) =>
      b.addEventListener("click", () => { editId = Number(b.getAttribute("data-fm-edit")); draw(); })
    );
    root.querySelectorAll("[data-fm-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.getAttribute("data-fm-del"));
        try {
          await csApi(`/api/fees/catalog/masters/${id}`, { method: "DELETE" });
          feesState.feeMasters = feesState.feeMasters.filter((m) => m.id !== id);
          showToast("Fees master item deleted");
          draw();
        } catch (err) { showToast(err.message); }
      })
    );
  };
  draw();
}

function renderQuickFeesView() {
  const root = document.getElementById("view-quick-fees");
  if (!root) return;
  const qf = feesState.quickFees;

  const filteredStudents = studentState.students.filter((s) => {
    if (s.status !== "Active") return false;
    if (qf.cls && s.className !== qf.cls) return false;
    if (qf.section && s.section !== qf.section) return false;
    return true;
  });

  const selectedStudent = qf.studentId ? studentState.students.find((s) => s.id === qf.studentId) : null;
  const existingItems = selectedStudent ? qf.assigned[selectedStudent.id] : null;

  root.innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Quick Fees Master</h1>
        <p class="page-sub">Fees Collection &rarr; Assign or unassign custom installment plans per student.</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <div class="panel-body">
        <div class="form-grid form-grid-3" style="gap:16px;">
          <div>
            <label class="field-label" for="qfClass">Class</label>
            <select class="field-input" id="qfClass">
              <option value="">Select</option>
              ${CLASSES.map((c) => `<option value="${c}" ${qf.cls === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="qfSection">Section</label>
            <select class="field-input" id="qfSection">
              <option value="">Select</option>
              ${SECTIONS.map((s) => `<option value="${s}" ${qf.section === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label" for="qfStudent">Student</label>
            <select class="field-input" id="qfStudent">
              <option value="">Select Student</option>
              ${filteredStudents
                .map((s) => `<option value="${s.id}" ${qf.studentId === s.id ? "selected" : ""}>${s.firstName} ${s.lastName} (${s.admissionNo})</option>`)
                .join("")}
            </select>
          </div>
        </div>
      </div>
    </div>

    ${
      selectedStudent
        ? existingItems
          ? `
        <div class="panel">
          <div class="panel-body">
            <div style="background:rgba(14,165,233,0.12);color:var(--sky);padding:10px 14px;border-radius:10px;font-size:13.5px;font-weight:600;margin-bottom:16px;">
              Note: Fee Already Assigned
            </div>
            <div class="table-wrap">
              <table style="font-size:13px;">
                <thead>
                  <tr>
                    <th>Fees Group</th>
                    <th>Fees Type</th>
                    <th>Fees Code</th>
                    <th>Due Date</th>
                    <th>Fine Amount ($)</th>
                    <th style="text-align:right">Amount ($)</th>
                  </tr>
                </thead>
                <tbody>
                  ${existingItems
                    .map(
                      (item, idx) => `
                    <tr>
                      <td>${idx === 0 ? `<strong>${item.group}</strong>` : ""}</td>
                      <td>${item.type}</td>
                      <td class="num">${item.code}</td>
                      <td class="num" style="white-space:nowrap;">${item.dueDate}</td>
                      <td class="num">$${fmtMoney(item.fine)}</td>
                      <td class="num" style="text-align:right"><strong>$${fmtMoney(item.amount)}</strong></td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:16px;">
              <button class="btn btn-primary" id="qfUnassignBtn" type="button">Unassign Fees</button>
            </div>
          </div>
        </div>`
          : `
        <div class="panel">
          <div class="panel-head">
            <div>
              <div class="panel-title">Assign Quick Fees &mdash; ${selectedStudent.firstName} ${selectedStudent.lastName}</div>
              <div class="panel-sub">${selectedStudent.className} (${selectedStudent.section}) &bull; ${selectedStudent.admissionNo}</div>
            </div>
          </div>
          <div class="panel-body">
            <div class="form-grid" style="grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:16px;">
              <div>
                <label class="field-label" for="qfTotal">Total Fees ($) <span class="req">*</span></label>
                <input class="field-input num" id="qfTotal" type="number" step="0.01" min="1" value="3000" />
              </div>
              <div>
                <label class="field-label" for="qfCount">No. of Installments <span class="req">*</span></label>
                <input class="field-input num" id="qfCount" type="number" min="1" max="12" value="4" />
              </div>
              <div>
                <label class="field-label" for="qfStartDue">1st Due Date <span class="req">*</span></label>
                <input class="field-input" id="qfStartDue" type="date" value="${todayIso()}" />
              </div>
              <div>
                <label class="field-label" for="qfFine">Fine per Installment ($)</label>
                <input class="field-input num" id="qfFine" type="number" step="0.01" min="0" value="50" />
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="btn btn-primary" id="qfAssignBtn" type="button">Assign Fees</button>
            </div>
          </div>
        </div>`
        : ""
    }
  `;

  document.getElementById("qfClass").addEventListener("change", (e) => {
    qf.cls = e.target.value;
    qf.studentId = null;
    renderQuickFeesView();
  });

  document.getElementById("qfSection").addEventListener("change", (e) => {
    qf.section = e.target.value;
    qf.studentId = null;
    renderQuickFeesView();
  });

  document.getElementById("qfStudent").addEventListener("change", (e) => {
    qf.studentId = e.target.value ? Number(e.target.value) : null;
    renderQuickFeesView();
  });

  const unassignBtn = document.getElementById("qfUnassignBtn");
  if (unassignBtn && selectedStudent) {
    unassignBtn.addEventListener("click", async () => {
      delete qf.assigned[selectedStudent.id];
      try {
        await csApi("/api/fees/state/quickFees", { method: "PUT", body: JSON.stringify({ payload: qf.assigned }) });
        showToast(`Unassigned quick fees for ${selectedStudent.firstName}`);
        renderQuickFeesView();
      } catch (err) { showToast(err.message); }
    });
  }

  const assignBtn = document.getElementById("qfAssignBtn");
  if (assignBtn && selectedStudent) {
    assignBtn.addEventListener("click", async () => {
      const total = Number(document.getElementById("qfTotal").value || 0);
      const count = Math.max(1, Math.min(12, Number(document.getElementById("qfCount").value || 1)));
      const startDate = document.getElementById("qfStartDue").value || todayIso();
      const fine = Math.max(0, Number(document.getElementById("qfFine").value || 0));
      if (total <= 0) return showToast("Enter a valid Total Fees amount");

      const per = Math.round((total / count) * 100) / 100;
      const groupLabel = `${selectedStudent.admissionNo}-${selectedStudent.firstName} ${selectedStudent.lastName}`;
      const base = new Date(startDate);
      const items = [];
      for (let i = 1; i <= count; i++) {
        const d = new Date(base);
        d.setMonth(d.getMonth() + (i - 1));
        const label = `${selectedStudent.firstName} ${selectedStudent.lastName} (${selectedStudent.rollNo}) - Installment-${i}`;
        items.push({
          group: groupLabel,
          type: label,
          code: label,
          dueDate: d.toISOString().slice(0, 10),
          fine,
          amount: i === count ? Number((total - per * (count - 1)).toFixed(2)) : per,
        });
      }
      qf.assigned[selectedStudent.id] = items;
      try {
        await csApi("/api/fees/state/quickFees", { method: "PUT", body: JSON.stringify({ payload: qf.assigned }) });
        showToast(`Assigned ${count} installment(s) to ${selectedStudent.firstName}`);
        renderQuickFeesView();
      } catch (err) { showToast(err.message); }
    });
  }
}

window.renderFeesView = function (viewName) {
  if (viewName === "collect-fees") {
    if (feesState.activeStudentId) renderStudentFeesDetail();
    else renderCollectFeesList();
  }
  if (viewName === "offline-payments") {
    renderOfflinePaymentsView();
  }
  if (viewName === "search-fees-payment") {
    renderSearchFeesPaymentView();
  }
  if (viewName === "search-due-fees") {
    renderSearchDueFeesView();
  }
  if (viewName === "fees-master") {
    renderFeesMasterView();
  }
  if (viewName === "quick-fees") {
    renderQuickFeesView();
  }
  if (viewName === "fees-group") {
    renderFeesGroupView();
  }
  if (viewName === "fees-type") {
    renderFeesTypeView();
  }
  if (viewName === "fees-discount") {
    renderFeesDiscountView();
  }
  if (viewName === "fees-carry-forward") {
    renderFeesCarryForwardView();
  }
  if (viewName === "fees-reminder") {
    renderFeesReminderView();
  }
};
