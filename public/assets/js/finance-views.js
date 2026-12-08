// Income & Expenses Views (Add Income, Search Income, Income Head, Add Expense, Search Expense, Expense Head)

const financeState = {
  incomeHeads: [
    { id: 1, name: "Donation", desc: "" },
    { id: 2, name: "Rent", desc: "" },
    { id: 3, name: "Miscellaneous", desc: "" },
    { id: 4, name: "Book Sale", desc: "" },
    { id: 5, name: "Uniform Sale", desc: "" },
    { id: 6, name: "Miscellaneous1", desc: "" },
  ],
  expenseHeads: [
    { id: 1, name: "Stationery Purchase", desc: "" },
    { id: 2, name: "Electricity Bill", desc: "" },
    { id: 3, name: "Telephone Bill", desc: "" },
    { id: 4, name: "Miscellaneous", desc: "" },
    { id: 5, name: "Flower", desc: "" },
  ],
  incomes: [
    { id: 1, headId: 1, name: "Fees Donation", invoice: "6756757", date: "2026-12-07", amount: 1000, doc: "", desc: "Annual school development donation" },
    { id: 2, headId: 6, name: "Class III to V - Patriotic Song Competition", invoice: "4545", date: "2026-12-10", amount: 400, doc: "", desc: "Event sponsorship & entry collection" },
    { id: 3, headId: 4, name: "Term 2 Textbooks Sale", invoice: "INV-2091", date: "2026-11-24", amount: 650, doc: "", desc: "Primary wing textbook distribution" },
    { id: 4, headId: 2, name: "Auditorium Weekend Rent", invoice: "INV-2084", date: "2026-11-15", amount: 850, doc: "rent_agreement.pdf", desc: "Community science fair hall booking" },
    { id: 5, headId: 5, name: "Winter Uniform Batch", invoice: "INV-2040", date: "2026-10-18", amount: 1240, doc: "", desc: "Blazers and sweaters sale" },
    { id: 6, headId: 1, name: "Alumni Library Fund", invoice: "INV-1988", date: "2026-09-05", amount: 1500, doc: "", desc: "New reading room furniture" },
  ],
  expenses: [
    { id: 1, headId: 1, name: "Stock Material", invoice: "34534", date: "2026-12-05", amount: 150, doc: "", desc: "Office and classroom stationery" },
    { id: 2, headId: 1, name: "Online Course Classes", invoice: "67456", date: "2026-12-01", amount: 250, doc: "", desc: "Studio whiteboard markers & supplies" },
    { id: 3, headId: 4, name: "Staff Event", invoice: "5645", date: "2026-11-28", amount: 120, doc: "", desc: "Annual teacher appreciation refreshments" },
    { id: 4, headId: 2, name: "November Electricity Bill", invoice: "EB-2026-11", date: "2026-11-20", amount: 680, doc: "eb_nov.pdf", desc: "Main campus & computer lab power" },
    { id: 5, headId: 3, name: "Campus Fiber & Telephone", invoice: "TB-8841", date: "2026-11-12", amount: 145, doc: "", desc: "Monthly broadband and landline" },
    { id: 6, headId: 5, name: "Annual Day Decoration", invoice: "FL-902", date: "2026-10-22", amount: 210, doc: "", desc: "Stage floral arrangement" },
  ],
};

const FINANCE_META = {
  income: {
    module: "Income",
    singular: "Income",
    plural: "Incomes",
    headLabel: "Income Head",
    headsKey: "incomeHeads",
    itemsKey: "incomes",
    searchPlaceholder: "Search By Income",
  },
  expense: {
    module: "Expenses",
    singular: "Expense",
    plural: "Expenses",
    headLabel: "Expense Head",
    headsKey: "expenseHeads",
    itemsKey: "expenses",
    searchPlaceholder: "Search by Expense",
  },
};

function finEsc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function finFmtDate(iso) {
  if (!iso) return "—";
  const parts = iso.split("-");
  return parts.length === 3 ? `${parts[1]}/${parts[2]}/${parts[0]}` : iso;
}

function finFmtMoney(val) {
  const n = Number(val) || 0;
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function finTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function finExportCsv(filename, headers, rows) {
  const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast(`Exported ${filename}`);
}

function finPrintTable(title, headers, rows, footerText) {
  const win = window.open("", "_blank", "width=920,height=640");
  if (!win) {
    showToast("Allow popups to print");
    return;
  }
  win.document.write(`
    <!doctype html><html><head><title>${finEsc(title)}</title>
    <style>
      body{font-family:system-ui,-apple-system,sans-serif;padding:24px;color:#111827}
      h2{margin:0 0 4px} .sub{color:#6b7280;font-size:13px;margin-bottom:16px}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th,td{border:1px solid #e5e7eb;padding:8px 10px;text-align:left}
      th{background:#f9fafb;font-weight:600} .num{text-align:right}
      .foot{margin-top:12px;text-align:right;font-weight:700;font-size:14px}
    </style></head><body>
    <h2>${finEsc(SCHOOL_CONFIG.name)} — ${finEsc(title)}</h2>
    <div class="sub">Printed on ${new Date().toLocaleDateString()}</div>
    <table><thead><tr>${headers.map((h) => `<th>${finEsc(h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${finEsc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    ${footerText ? `<div class="foot">${finEsc(footerText)}</div>` : ""}
    <script>window.onload=()=>{window.print();}</script></body></html>
  `);
  win.document.close();
}

function finMatchSearchType(isoDate, searchType, fromDate, toDate) {
  if (!isoDate || !searchType || searchType === "Select") return false;
  const d = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (searchType === "Today") return d.getTime() === today.getTime();
  if (searchType === "This Week") {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return d >= start && d <= end;
  }
  if (searchType === "This Month") return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
  if (searchType === "Last Month") {
    const m = today.getMonth() === 0 ? 11 : today.getMonth() - 1;
    const y = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    return d.getFullYear() === y && d.getMonth() === m;
  }
  if (searchType === "Last 3 Months" || searchType === "Last 6 Months" || searchType === "Last 12 Months") {
    const months = searchType === "Last 3 Months" ? 3 : searchType === "Last 6 Months" ? 6 : 12;
    const start = new Date(today);
    start.setMonth(today.getMonth() - months);
    return d >= start && d <= today;
  }
  if (searchType === "This Year") return d.getFullYear() === today.getFullYear();
  if (searchType === "Last Year") return d.getFullYear() === today.getFullYear() - 1;
  if (searchType === "Period") {
    if (fromDate && isoDate < fromDate) return false;
    if (toDate && isoDate > toDate) return false;
    return Boolean(fromDate || toDate);
  }
  return false;
}

function renderFinanceHeadView(kind) {
  const m = FINANCE_META[kind];
  const root = document.getElementById(`view-${kind}-head`);
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const heads = financeState[m.headsKey];
    const editing = editId ? heads.find((h) => h.id === editId) : null;
    const rows = heads.filter((h) => !kw || `${h.name} ${h.desc}`.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">${m.headLabel}</h1>
          <p class="page-sub">${m.module} &rarr; Create and manage ${m.headLabel.toLowerCase()} categories.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:320px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? `Edit ${m.headLabel}` : `Add ${m.headLabel}`}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:14px;">
              <label class="field-label" for="fhName">${m.headLabel} <span class="req">*</span></label>
              <input class="field-input" id="fhName" value="${finEsc(editing ? editing.name : "")}" placeholder="e.g. ${kind === "income" ? "Donation" : "Electricity Bill"}" />
            </div>
            <div style="margin-bottom:16px;">
              <label class="field-label" for="fhDesc">Description</label>
              <textarea class="field-input" id="fhDesc" rows="3">${finEsc(editing ? editing.desc : "")}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="fhCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="fhSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">${m.headLabel} List</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <input class="field-input" id="fhSearch" type="search" value="${finEsc(kw)}" placeholder="Search..." style="width:210px;" />
              <button class="btn btn-sm" id="fhCsv" type="button">CSV</button>
              <button class="btn btn-sm" id="fhPrint" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${m.headLabel}</th>
                  <th>Description</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(
                          (h) => `
                  <tr>
                    <td><strong>${finEsc(h.name)}</strong></td>
                    <td>${finEsc(h.desc) || "—"}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-fh-edit="${h.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-fh-del="${h.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                        )
                        .join("")
                    : `<tr><td colspan="3" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching ${m.headLabel.toLowerCase()} records</td></tr>`
                }
              </tbody>
            </table>
          </div>
          <div class="panel-body" style="padding:12px 24px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-muted);">
            Showing ${rows.length ? 1 : 0} to ${rows.length} of ${heads.length} entries
          </div>
        </div>
      </div>
    `;

    document.getElementById("fhSave").addEventListener("click", () => {
      const name = document.getElementById("fhName").value.trim();
      const desc = document.getElementById("fhDesc").value.trim();
      if (!name) {
        showToast(`${m.headLabel} is required`);
        return;
      }
      if (editing) {
        editing.name = name;
        editing.desc = desc;
        editId = null;
        showToast(`${m.headLabel} updated`);
      } else {
        const nextId = Math.max(0, ...heads.map((h) => h.id)) + 1;
        heads.push({ id: nextId, name, desc });
        showToast(`${m.headLabel} added`);
      }
      draw();
    });

    document.getElementById("fhCancel")?.addEventListener("click", () => {
      editId = null;
      draw();
    });

    document.getElementById("fhSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("fhSearch");
      inp.focus();
      inp.setSelectionRange(kw.length, kw.length);
    });

    document.getElementById("fhCsv").addEventListener("click", () => {
      finExportCsv(`${kind}-heads.csv`, [m.headLabel, "Description"], rows.map((h) => [h.name, h.desc]));
    });

    document.getElementById("fhPrint").addEventListener("click", () => {
      finPrintTable(`${m.headLabel} List`, [m.headLabel, "Description"], rows.map((h) => [h.name, h.desc || "—"]));
    });

    root.querySelectorAll("[data-fh-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editId = Number(b.dataset.fhEdit);
        draw();
      })
    );

    root.querySelectorAll("[data-fh-del]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.fhDel);
        const used = financeState[m.itemsKey].some((item) => item.headId === id);
        if (used) {
          showToast(`Cannot delete: ${m.headLabel.toLowerCase()} is in use`);
          return;
        }
        financeState[m.headsKey] = heads.filter((h) => h.id !== id);
        if (editId === id) editId = null;
        showToast(`${m.headLabel} deleted`);
        draw();
      })
    );
  };

  draw();
}

function renderFinanceEntryView(kind) {
  const m = FINANCE_META[kind];
  const root = document.getElementById(`view-add-${kind}`);
  if (!root) return;
  let editId = null;
  let kw = "";
  let attachedName = "";

  const draw = () => {
    const heads = financeState[m.headsKey];
    const items = financeState[m.itemsKey];
    const editing = editId ? items.find((x) => x.id === editId) : null;
    const headName = (headId) => heads.find((h) => h.id === headId)?.name || "—";
    const rows = items.filter(
      (x) => !kw || `${x.name} ${x.desc} ${x.invoice} ${headName(x.headId)}`.toLowerCase().includes(kw.toLowerCase())
    );
    const currentDoc = attachedName || (editing ? editing.doc : "");

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add ${m.singular}</h1>
          <p class="page-sub">${m.module} &rarr; Record and manage ${m.singular.toLowerCase()} transactions.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? `Edit ${m.singular}` : `Add ${m.singular}`}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:12px;">
              <label class="field-label" for="feHead">${m.headLabel} <span class="req">*</span></label>
              <select class="field-input" id="feHead">
                <option value="">Select</option>
                ${heads.map((h) => `<option value="${h.id}" ${editing && editing.headId === h.id ? "selected" : ""}>${finEsc(h.name)}</option>`).join("")}
              </select>
            </div>
            <div style="margin-bottom:12px;">
              <label class="field-label" for="feName">Name <span class="req">*</span></label>
              <input class="field-input" id="feName" value="${finEsc(editing ? editing.name : "")}" placeholder="e.g. ${kind === "income" ? "Fees Donation" : "Electricity Bill"}" />
            </div>
            <div style="margin-bottom:12px;">
              <label class="field-label" for="feInvoice">Invoice Number</label>
              <input class="field-input" id="feInvoice" value="${finEsc(editing ? editing.invoice : "")}" placeholder="Optional invoice or receipt no." />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
              <div>
                <label class="field-label" for="feDate">Date <span class="req">*</span></label>
                <input class="field-input" id="feDate" type="date" value="${finEsc(editing ? editing.date : finTodayIso())}" />
              </div>
              <div>
                <label class="field-label" for="feAmount">Amount ($) <span class="req">*</span></label>
                <input class="field-input" id="feAmount" type="number" step="0.01" min="0" value="${editing ? editing.amount : ""}" placeholder="0.00" />
              </div>
            </div>
            <div style="margin-bottom:12px;">
              <label class="field-label" for="feDoc">Attach Document</label>
              <label for="feDoc" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 12px;border:1px dashed var(--border);border-radius:10px;cursor:pointer;font-size:13px;color:var(--ink-muted);background:var(--bg-soft);">
                <span>${currentDoc ? finEsc(currentDoc) : "Drag and drop a file here or click"}</span>
              </label>
              <input id="feDoc" type="file" hidden />
            </div>
            <div style="margin-bottom:16px;">
              <label class="field-label" for="feDesc">Description</label>
              <textarea class="field-input" id="feDesc" rows="3">${finEsc(editing ? editing.desc : "")}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="feCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="feSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">${m.singular} List</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <input class="field-input" id="feSearch" type="search" value="${finEsc(kw)}" placeholder="Search..." style="width:210px;" />
              <button class="btn btn-sm" id="feCsv" type="button">CSV</button>
              <button class="btn btn-sm" id="fePrint" type="button">Print</button>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Invoice Number</th>
                  <th>Date</th>
                  <th>${m.headLabel}</th>
                  <th style="text-align:right">Amount ($)</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(
                          (x) => `
                  <tr>
                    <td>
                      <strong>${finEsc(x.name)}</strong>
                      ${x.doc ? `<div class="panel-sub">${finEsc(x.doc)}</div>` : ""}
                    </td>
                    <td>${finEsc(x.desc) || "—"}</td>
                    <td class="num">${finEsc(x.invoice) || "—"}</td>
                    <td>${finFmtDate(x.date)}</td>
                    <td><span class="badge">${finEsc(headName(x.headId))}</span></td>
                    <td class="num" style="text-align:right"><strong>${finFmtMoney(x.amount)}</strong></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="btn btn-sm" type="button" data-fe-edit="${x.id}" title="Edit">&#9998;</button>
                      <button class="btn btn-sm" type="button" data-fe-del="${x.id}" title="Delete">&times;</button>
                    </td>
                  </tr>`
                        )
                        .join("")
                    : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching ${m.singular.toLowerCase()} records</td></tr>`
                }
              </tbody>
            </table>
          </div>
          <div class="panel-body" style="padding:12px 24px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-muted);">
            Showing ${rows.length ? 1 : 0} to ${rows.length} of ${items.length} entries
          </div>
        </div>
      </div>
    `;

    document.getElementById("feDoc").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        attachedName = file.name;
        const label = root.querySelector('label[for="feDoc"] span');
        if (label) label.textContent = file.name;
      }
    });

    document.getElementById("feSave").addEventListener("click", () => {
      const headId = Number(document.getElementById("feHead").value);
      const name = document.getElementById("feName").value.trim();
      const invoice = document.getElementById("feInvoice").value.trim();
      const date = document.getElementById("feDate").value;
      const amount = parseFloat(document.getElementById("feAmount").value);
      const desc = document.getElementById("feDesc").value.trim();

      if (!headId || !name || !date || isNaN(amount) || amount <= 0) {
        showToast(`Please fill ${m.headLabel}, Name, Date, and valid Amount`);
        return;
      }
      if (editing) {
        Object.assign(editing, { headId, name, invoice, date, amount, desc, doc: attachedName || editing.doc });
        editId = null;
        attachedName = "";
        showToast(`${m.singular} updated`);
      } else {
        const nextId = Math.max(0, ...items.map((x) => x.id)) + 1;
        items.unshift({ id: nextId, headId, name, invoice, date, amount, doc: attachedName, desc });
        attachedName = "";
        showToast(`${m.singular} added`);
      }
      draw();
    });

    document.getElementById("feCancel")?.addEventListener("click", () => {
      editId = null;
      attachedName = "";
      draw();
    });

    document.getElementById("feSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("feSearch");
      inp.focus();
      inp.setSelectionRange(kw.length, kw.length);
    });

    document.getElementById("feCsv").addEventListener("click", () => {
      finExportCsv(
        `${kind}-list.csv`,
        ["Name", "Description", "Invoice Number", "Date", m.headLabel, "Amount ($)"],
        rows.map((x) => [x.name, x.desc, x.invoice, finFmtDate(x.date), headName(x.headId), x.amount.toFixed(2)])
      );
    });

    document.getElementById("fePrint").addEventListener("click", () => {
      const total = rows.reduce((s, x) => s + Number(x.amount || 0), 0);
      finPrintTable(
        `${m.singular} List`,
        ["Name", "Description", "Invoice Number", "Date", m.headLabel, "Amount ($)"],
        rows.map((x) => [x.name, x.desc || "—", x.invoice || "—", finFmtDate(x.date), headName(x.headId), finFmtMoney(x.amount)]),
        `Grand Total : ${finFmtMoney(total)}`
      );
    });

    root.querySelectorAll("[data-fe-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editId = Number(b.dataset.feEdit);
        attachedName = "";
        draw();
      })
    );

    root.querySelectorAll("[data-fe-del]").forEach((b) =>
      b.addEventListener("click", () => {
        const id = Number(b.dataset.feDel);
        financeState[m.itemsKey] = items.filter((x) => x.id !== id);
        if (editId === id) editId = null;
        showToast(`${m.singular} deleted`);
        draw();
      })
    );
  };

  draw();
}

function renderFinanceSearchView(kind) {
  const m = FINANCE_META[kind];
  const root = document.getElementById(`view-search-${kind}`);
  if (!root) return;

  let searchType = "This Month";
  let fromDate = "";
  let toDate = "";
  let keyword = "";
  let mode = "type"; // "type" | "keyword"
  let tableKw = "";

  const searchTypes = [
    "Select",
    "Today",
    "This Week",
    "This Month",
    "Last Month",
    "Last 3 Months",
    "Last 6 Months",
    "Last 12 Months",
    "This Year",
    "Last Year",
    "Period",
  ];

  const draw = () => {
    const heads = financeState[m.headsKey];
    const items = financeState[m.itemsKey];
    const headName = (headId) => heads.find((h) => h.id === headId)?.name || "—";

    const filtered = items.filter((x) => {
      if (mode === "keyword") {
        if (!keyword.trim()) return false;
        const q = keyword.trim().toLowerCase();
        return `${x.name} ${x.invoice} ${headName(x.headId)} ${x.desc}`.toLowerCase().includes(q);
      }
      return finMatchSearchType(x.date, searchType, fromDate, toDate);
    });

    const rows = filtered.filter(
      (x) => !tableKw || `${x.name} ${x.invoice} ${headName(x.headId)}`.toLowerCase().includes(tableKw.toLowerCase())
    );
    const grandTotal = rows.reduce((s, x) => s + Number(x.amount || 0), 0);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Search ${m.singular}</h1>
          <p class="page-sub">${m.module} &rarr; Filter ${m.singular.toLowerCase()} records by period or keyword.</p>
        </div>
      </div>

      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:end;">
            <div>
              <label class="field-label" for="fsType">Search Type <span class="req">*</span></label>
              <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                <select class="field-input" id="fsType" style="flex:1;min-width:180px;">
                  ${searchTypes.map((t) => `<option value="${t}" ${t === searchType ? "selected" : ""}>${t}</option>`).join("")}
                </select>
                ${
                  searchType === "Period"
                    ? `<input class="field-input" id="fsFrom" type="date" value="${finEsc(fromDate)}" style="width:150px;" />
                       <input class="field-input" id="fsTo" type="date" value="${finEsc(toDate)}" style="width:150px;" />`
                    : ""
                }
                <button class="btn btn-primary" id="fsBtnType" type="button">Search</button>
              </div>
            </div>

            <div>
              <label class="field-label" for="fsKeyword">Search <span class="req">*</span></label>
              <div style="display:flex;gap:10px;align-items:center;">
                <input class="field-input" id="fsKeyword" value="${finEsc(keyword)}" placeholder="${m.searchPlaceholder}" style="flex:1;" />
                <button class="btn btn-primary" id="fsBtnKw" type="button">Search</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div class="panel-title">${m.singular} List</div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input class="field-input" id="fsTableSearch" type="search" value="${finEsc(tableKw)}" placeholder="Search..." style="width:210px;" />
            <button class="btn btn-sm" id="fsCsv" type="button">CSV</button>
            <button class="btn btn-sm" id="fsPrint" type="button">Print</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Invoice Number</th>
                <th>${m.headLabel}</th>
                <th>Date</th>
                <th style="text-align:right">Amount ($)</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length
                  ? rows
                      .map(
                        (x) => `
                <tr>
                  <td><strong>${finEsc(x.name)}</strong></td>
                  <td class="num">${finEsc(x.invoice) || "—"}</td>
                  <td><span class="badge">${finEsc(headName(x.headId))}</span></td>
                  <td>${finFmtDate(x.date)}</td>
                  <td class="num" style="text-align:right"><strong>${finFmtMoney(x.amount)}</strong></td>
                </tr>`
                      )
                      .join("") +
                    `<tr>
                      <td colspan="4" style="text-align:right;font-weight:700;">Grand Total :</td>
                      <td class="num" style="text-align:right;font-weight:700;">${finFmtMoney(grandTotal)}</td>
                    </tr>`
                  : `<tr><td colspan="5" style="text-align:center;padding:36px 16px;">
                      <div style="color:var(--danger,#ef4444);font-weight:600;margin-bottom:6px;">No data available in table</div>
                      <div style="color:var(--emerald,#10b981);font-size:13px;">Add new record or search with different criteria.</div>
                    </td></tr>`
              }
            </tbody>
          </table>
        </div>
        <div class="panel-body" style="padding:12px 24px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-muted);">
          Showing ${rows.length ? 1 : 0} to ${rows.length} of ${rows.length} entries
        </div>
      </div>
    `;

    document.getElementById("fsType").addEventListener("change", (e) => {
      searchType = e.target.value;
      draw();
    });

    document.getElementById("fsBtnType").addEventListener("click", () => {
      searchType = document.getElementById("fsType").value;
      if (searchType === "Period") {
        fromDate = document.getElementById("fsFrom")?.value || "";
        toDate = document.getElementById("fsTo")?.value || "";
      }
      if (searchType === "Select") {
        showToast("Please select a Search Type");
      }
      mode = "type";
      draw();
    });

    document.getElementById("fsBtnKw").addEventListener("click", () => {
      keyword = document.getElementById("fsKeyword").value;
      if (!keyword.trim()) {
        showToast("Please enter a search keyword");
      }
      mode = "keyword";
      draw();
    });

    document.getElementById("fsTableSearch").addEventListener("input", (e) => {
      tableKw = e.target.value;
      draw();
      const inp = document.getElementById("fsTableSearch");
      inp.focus();
      inp.setSelectionRange(tableKw.length, tableKw.length);
    });

    document.getElementById("fsCsv").addEventListener("click", () => {
      finExportCsv(
        `search-${kind}.csv`,
        ["Name", "Invoice Number", m.headLabel, "Date", "Amount ($)"],
        rows.map((x) => [x.name, x.invoice, headName(x.headId), finFmtDate(x.date), x.amount.toFixed(2)])
      );
    });

    document.getElementById("fsPrint").addEventListener("click", () => {
      finPrintTable(
        `Search ${m.singular}`,
        ["Name", "Invoice Number", m.headLabel, "Date", "Amount ($)"],
        rows.map((x) => [x.name, x.invoice || "—", headName(x.headId), finFmtDate(x.date), finFmtMoney(x.amount)]),
        rows.length ? `Grand Total : ${finFmtMoney(grandTotal)}` : ""
      );
    });
  };

  draw();
}

window.renderFinanceView = function (viewName) {
  if (viewName === "income-head") return renderFinanceHeadView("income");
  if (viewName === "expense-head") return renderFinanceHeadView("expense");
  if (viewName === "add-income") return renderFinanceEntryView("income");
  if (viewName === "add-expense") return renderFinanceEntryView("expense");
  if (viewName === "search-income") return renderFinanceSearchView("income");
  if (viewName === "search-expense") return renderFinanceSearchView("expense");
};
