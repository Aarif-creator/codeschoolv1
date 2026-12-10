// Library — wired to /api/library/*
(function () {
  const lib = {
    loaded: false,
    books: [],
    members: [],
    students: [],
    staff: [],
    classes: [],
    bookSearch: "",
    memberSearch: "",
    staffSearch: "",
    studentFilter: { className: "", section: "" },
    activeMemberId: null,
    memberIssues: [],
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const opts = (list, sel, ph = "Select") =>
    `<option value="">${esc(ph)}</option>` + list.map((v) => `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded(force = false) {
    if (lib.loaded && !force) return;
    const d = await csApi("/api/library/bootstrap");
    lib.books = d.books || [];
    lib.members = d.members || [];
    lib.students = d.students || [];
    lib.staff = d.staff || [];
    lib.classes = d.classes || [];
    lib.loaded = true;
  }

  function openBookModal(book = null) {
    const today = new Date().toISOString().slice(0, 10);
    const body = `
      <form id="libBookForm" class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;">
        <div class="field" style="grid-column:span 2;"><label>Book Title *</label><input class="input" name="book_title" value="${esc(book?.book_title || "")}" required /></div>
        <div class="field"><label>Book Number</label><input class="input" name="book_no" value="${esc(book?.book_no || "")}" /></div>
        <div class="field"><label>ISBN Number</label><input class="input" name="isbn_no" value="${esc(book?.isbn_no || "")}" /></div>
        <div class="field"><label>Publisher</label><input class="input" name="publisher" value="${esc(book?.publisher || "")}" /></div>
        <div class="field"><label>Author</label><input class="input" name="author" value="${esc(book?.author || "")}" /></div>
        <div class="field"><label>Subject</label><input class="input" name="subject" value="${esc(book?.subject || "")}" /></div>
        <div class="field"><label>Rack Number</label><input class="input" name="rack_no" value="${esc(book?.rack_no || "")}" /></div>
        <div class="field"><label>Qty *</label><input class="input" type="number" min="0" name="qty" value="${esc(book?.qty ?? 1)}" required /></div>
        <div class="field"><label>Book Price (\$)</label><input class="input" type="number" step="0.01" min="0" name="book_price" value="${esc(book?.book_price ?? "")}" /></div>
        <div class="field"><label>Post Date</label><input class="input" type="date" name="post_date" value="${esc(book?.post_date || today)}" /></div>
        <div class="field" style="grid-column:span 2;"><label>Description</label><textarea class="input" name="description" rows="2">${esc(book?.description || "")}</textarea></div>
        <div style="grid-column:span 2;display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button type="button" class="btn" onclick="window.csCloseModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${book ? "Update Book" : "Save Book"}</button>
        </div>
      </form>`;
    window.csOpenModal(book ? "Edit Book" : "Add Book", body, true);
    document.getElementById("libBookForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      payload.qty = Number(payload.qty || 0);
      payload.book_price = payload.book_price === "" ? null : Number(payload.book_price);
      try {
        if (book) {
          const res = await csApi(`/api/library/books/${book.id}`, { method: "PUT", body: payload });
          lib.books = res.books || lib.books;
          showToast("Book updated");
        } else {
          const res = await csApi("/api/library/books", { method: "POST", body: payload });
          lib.books = res.books || lib.books;
          showToast("Book added");
        }
        window.csCloseModal();
        renderBookList();
      } catch (err) {
        showToast(err.message || "Failed to save book");
      }
    };
  }

  function openImportModal() {
    const body = `
      <form id="libImportForm" style="display:flex;flex-direction:column;gap:12px;">
        <p class="panel-sub" style="margin:0;">Upload a CSV file with columns: <code>book_title, book_no, isbn_no, subject, rack_no, publisher, author, qty, book_price, post_date, description</code>.</p>
        <div><a class="btn btn-sm" href="/api/library/books/sample-csv" target="_blank">Download Sample CSV</a></div>
        <div class="field"><label>Select CSV File *</label><input class="input" type="file" name="file" accept=".csv,text/csv" required /></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" onclick="window.csCloseModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Import Books</button>
        </div>
      </form>`;
    window.csOpenModal("Import Books (CSV)", body, false);
    document.getElementById("libImportForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await csApi("/api/library/books/import", { method: "POST", body: fd });
        lib.books = res.books || lib.books;
        showToast(`Imported ${res.imported || 0} book(s)`);
        window.csCloseModal();
        renderBookList();
      } catch (err) {
        showToast(err.message || "Import failed");
      }
    };
  }

  function renderBookList() {
    const root = document.getElementById("view-book-list");
    if (!root) return;
    const q = lib.bookSearch.trim().toLowerCase();
    const rows = lib.books.filter((b) =>
      !q || [b.book_title, b.book_no, b.isbn_no, b.author, b.publisher, b.subject, b.rack_no].some((v) => String(v || "").toLowerCase().includes(q))
    );

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Book List</h1>
          <p class="page-sub">Library &rarr; Manage books, stock quantities, and CSV import.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn" id="libImportBtn" type="button">Import Book</button>
          <button class="btn btn-primary" id="libAddBookBtn" type="button">+ Add Book</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Books (${rows.length})</div>
          <input class="input" id="libBookSearch" type="search" placeholder="Search title, ISBN, author..." value="${esc(lib.bookSearch)}" style="max-width:260px;" />
        </div>
        <div class="panel-body" style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Book Title</th><th>Book Number</th><th>ISBN Number</th><th>Publisher</th><th>Author</th><th>Subject</th><th>Rack</th><th>Qty</th><th>Available</th><th>Book Price</th><th>Post Date</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((b) => `
                <tr>
                  <td><strong>${esc(b.book_title)}</strong>${b.description ? `<div class="panel-sub">${esc(b.description)}</div>` : ""}</td>
                  <td>${esc(b.book_no || "—")}</td>
                  <td>${esc(b.isbn_no || "—")}</td>
                  <td>${esc(b.publisher || "—")}</td>
                  <td>${esc(b.author || "—")}</td>
                  <td>${esc(b.subject || "—")}</td>
                  <td>${esc(b.rack_no || "—")}</td>
                  <td>${esc(b.qty)}</td>
                  <td><span class="badge ${b.available_qty > 0 ? "b-paid" : "b-due"}">${esc(b.available_qty)}</span></td>
                  <td>${b.book_price != null ? "$" + Number(b.book_price).toFixed(2) : "—"}</td>
                  <td>${esc(b.post_date || "—")}</td>
                  <td style="white-space:nowrap;">
                    ${window.csActionBtn("edit", "Edit Book", `data-lib-edit="${b.id}"`)}
                    ${window.csActionBtn("del", "Delete Book", `data-lib-del="${b.id}"`)}
                  </td>
                </tr>`).join("") : `<tr><td colspan="12" style="text-align:center;color:var(--muted);">No books found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("libAddBookBtn").onclick = () => openBookModal(null);
    document.getElementById("libImportBtn").onclick = () => openImportModal();
    document.getElementById("libBookSearch").oninput = (e) => {
      lib.bookSearch = e.target.value;
      renderBookList();
      const inp = document.getElementById("libBookSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    root.querySelectorAll("[data-lib-edit]").forEach((btn) => {
      btn.onclick = () => {
        const b = lib.books.find((x) => x.id === Number(btn.dataset.libEdit));
        if (b) openBookModal(b);
      };
    });
    root.querySelectorAll("[data-lib-del]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this book?")) return;
        try {
          const res = await csApi(`/api/library/books/${btn.dataset.libDel}`, { method: "DELETE" });
          lib.books = res.books || lib.books;
          showToast("Book deleted");
          renderBookList();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  async function openMemberIssueView(memberId) {
    lib.activeMemberId = memberId;
    try {
      const res = await csApi(`/api/library/members/${memberId}/issues`);
      lib.memberIssues = res.issues || [];
    } catch (err) {
      showToast(err.message || "Failed to load issues");
      lib.memberIssues = [];
    }
    renderIssueReturn();
  }

  function renderIssueReturn() {
    const root = document.getElementById("view-issue-return");
    if (!root) return;

    if (lib.activeMemberId) {
      const m = lib.members.find((x) => x.id === lib.activeMemberId);
      if (!m) { lib.activeMemberId = null; renderIssueReturn(); return; }
      const today = new Date().toISOString().slice(0, 10);
      const availBooks = lib.books.filter((b) => b.available_qty > 0);
      const barcodeSeed = esc(m.admission_no || m.library_card_no || String(m.id));

      root.innerHTML = `
        <div class="page-head">
          <div>
            <h1 class="page-title">Issue Book</h1>
            <p class="page-sub">Library &rarr; Issue and return books for ${esc(m.name)}.</p>
          </div>
          <button class="btn" id="libBackMembers" type="button">&larr; Back to Members</button>
        </div>
        <div class="split-grid" style="grid-template-columns:300px 1fr;gap:20px;align-items:start;">
          <div class="panel">
            <div class="panel-body" style="text-align:center;">
              <div style="width:82px;height:82px;border-radius:14px;background:var(--brand-soft,rgba(124,58,237,.12));color:var(--brand,#7c3aed);display:inline-flex;align-items:center;justify-content:center;font-size:26px;font-weight:700;margin-bottom:10px;">
                ${esc((m.name || "M").slice(0, 2).toUpperCase())}
              </div>
              <div style="font-size:17px;font-weight:700;margin-bottom:12px;">${esc(m.name)}</div>
              <table class="data-table" style="text-align:left;font-size:13.5px;">
                <tr><th>Member ID</th><td>${esc(m.id)}</td></tr>
                <tr><th>Library Card No.</th><td>${esc(m.library_card_no || "—")}</td></tr>
                <tr><th>Admission No</th><td>${esc(m.admission_no || "—")}</td></tr>
                <tr><th>Gender</th><td>${esc(m.gender || "—")}</td></tr>
                <tr><th>Member Type</th><td style="text-transform:capitalize;">${esc(m.member_type)}</td></tr>
                <tr><th>Mobile Number</th><td>${esc(m.phone || "—")}</td></tr>
                <tr><th>Session Year</th><td>${esc(m.session || "2026-27")}</td></tr>
                <tr><th>Barcode</th><td><svg viewBox="0 0 120 28" style="width:110px;height:26px;"><rect x="2" y="2" width="3" height="22" fill="currentColor"/><rect x="8" y="2" width="2" height="22" fill="currentColor"/><rect x="13" y="2" width="5" height="22" fill="currentColor"/><rect x="21" y="2" width="2" height="22" fill="currentColor"/><rect x="26" y="2" width="4" height="22" fill="currentColor"/><rect x="33" y="2" width="2" height="22" fill="currentColor"/><rect x="38" y="2" width="5" height="22" fill="currentColor"/><rect x="46" y="2" width="3" height="22" fill="currentColor"/><rect x="52" y="2" width="2" height="22" fill="currentColor"/><rect x="57" y="2" width="4" height="22" fill="currentColor"/><rect x="64" y="2" width="2" height="22" fill="currentColor"/><rect x="69" y="2" width="5" height="22" fill="currentColor"/><rect x="77" y="2" width="3" height="22" fill="currentColor"/><rect x="83" y="2" width="2" height="22" fill="currentColor"/><rect x="88" y="2" width="4" height="22" fill="currentColor"/><rect x="95" y="2" width="2" height="22" fill="currentColor"/><rect x="100" y="2" width="5" height="22" fill="currentColor"/><rect x="108" y="2" width="3" height="22" fill="currentColor"/></svg><div style="font-size:11px;color:var(--muted);">${barcodeSeed}</div></td></tr>
              </table>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:20px;">
            <div class="panel">
              <div class="panel-head"><div class="panel-title">Issue Book</div></div>
              <div class="panel-body">
                <form id="libIssueForm" class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;">
                  <div class="field">
                    <label>Books *</label>
                    <select class="input" name="book_id" required>
                      <option value="">Select</option>
                      ${availBooks.map((b) => `<option value="${b.id}">${esc(b.book_title)} (${esc(b.available_qty)} avail)</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label>Due Return Date *</label>
                    <input class="input" type="date" name="due_return_date" value="${today}" required />
                  </div>
                  <div style="grid-column:span 2;display:flex;justify-content:flex-end;">
                    <button type="submit" class="btn btn-primary">Save</button>
                  </div>
                </form>
              </div>
            </div>
            <div class="panel">
              <div class="panel-head"><div class="panel-title">Book Issued (${lib.memberIssues.length})</div></div>
              <div class="panel-body" style="overflow-x:auto;">
                <table class="data-table">
                  <thead>
                    <tr><th>Book Title</th><th>Book Number</th><th>Issue Date</th><th>Due Return Date</th><th>Return Date</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    ${lib.memberIssues.length ? lib.memberIssues.map((iss) => `
                      <tr>
                        <td><strong>${esc(iss.book_title)}</strong></td>
                        <td>${esc(iss.book_no || "—")}</td>
                        <td>${esc(iss.issue_date || "—")}</td>
                        <td>${esc(iss.due_return_date || "—")}</td>
                        <td>${iss.is_returned ? `<span class="badge b-paid">${esc(iss.return_date)}</span>` : `<span class="badge b-due">Issued</span>`}</td>
                        <td>
                          ${iss.is_returned ? "—" : window.csActionBtn("view", "Return Book", `data-lib-return="${iss.id}"`)}
                        </td>
                      </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);">No books issued yet.</td></tr>`}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>`;

      document.getElementById("libBackMembers").onclick = () => { lib.activeMemberId = null; renderIssueReturn(); };
      document.getElementById("libIssueForm").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          const res = await csApi(`/api/library/members/${m.id}/issue`, {
            method: "POST",
            body: { book_id: Number(fd.get("book_id")), due_return_date: fd.get("due_return_date") },
          });
          lib.books = res.books || lib.books;
          showToast("Book issued");
          await openMemberIssueView(m.id);
        } catch (err) {
          showToast(err.message || "Failed to issue book");
        }
      };
      root.querySelectorAll("[data-lib-return]").forEach((btn) => {
        btn.onclick = async () => {
          try {
            const res = await csApi(`/api/library/issues/${btn.dataset.libReturn}/return`, { method: "POST", body: {} });
            lib.books = res.books || lib.books;
            showToast("Book returned");
            await openMemberIssueView(m.id);
          } catch (err) {
            showToast(err.message || "Failed to return book");
          }
        };
      });
      return;
    }

    const q = lib.memberSearch.trim().toLowerCase();
    const rows = lib.members.filter((m) =>
      !q || [m.id, m.library_card_no, m.admission_no, m.name, m.member_type, m.phone].some((v) => String(v || "").toLowerCase().includes(q))
    );

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Members</h1>
          <p class="page-sub">Library &rarr; Select a member to issue or return books.</p>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Library Members (${rows.length})</div>
          <input class="input" id="libMemSearch" type="search" placeholder="Search member, card no, phone..." value="${esc(lib.memberSearch)}" style="max-width:260px;" />
        </div>
        <div class="panel-body" style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Member ID</th><th>Library Card No.</th><th>Admission No</th><th>Name</th><th>Member Type</th><th>Phone</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((m) => `
                <tr>
                  <td>${esc(m.id)}</td>
                  <td>${esc(m.library_card_no || "—")}</td>
                  <td>${esc(m.admission_no || "—")}</td>
                  <td><strong>${esc(m.name)}</strong></td>
                  <td style="text-transform:capitalize;">${esc(m.member_type)}</td>
                  <td>${esc(m.phone || "—")}</td>
                  <td>${window.csActionBtn("view", "Issue / Return Books", `data-lib-open-member="${m.id}"`)}</td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted);">No library members yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("libMemSearch").oninput = (e) => {
      lib.memberSearch = e.target.value;
      renderIssueReturn();
      const inp = document.getElementById("libMemSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    root.querySelectorAll("[data-lib-open-member]").forEach((btn) => {
      btn.onclick = () => openMemberIssueView(Number(btn.dataset.libOpenMember));
    });
  }

  function openAddMemberModal(type, personId, label, refreshFn) {
    const body = `
      <form id="libAddMemForm" style="display:flex;flex-direction:column;gap:12px;">
        <p class="panel-sub" style="margin:0;">Add <strong>${esc(label)}</strong> as a library member.</p>
        <div class="field"><label>Library Card No.</label><input class="input" name="library_card_no" placeholder="e.g. 00L9" /></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" onclick="window.csCloseModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Member</button>
        </div>
      </form>`;
    window.csOpenModal("Add Member", body, false);
    document.getElementById("libAddMemForm").onsubmit = async (e) => {
      e.preventDefault();
      const cardNo = new FormData(e.target).get("library_card_no");
      try {
        await csApi("/api/library/members", {
          method: "POST",
          body: {
            member_type: type,
            student_id: type === "student" ? personId : null,
            staff_id: type === "teacher" ? personId : null,
            library_card_no: cardNo,
          },
        });
        showToast("Member added");
        window.csCloseModal();
        await ensureLoaded(true);
        refreshFn();
      } catch (err) {
        showToast(err.message || "Failed to add member");
      }
    };
  }

  async function surrenderMember(memberId, refreshFn) {
    if (!confirm("Are you sure you want to surrender this library membership?")) return;
    try {
      await csApi(`/api/library/members/${memberId}`, { method: "DELETE" });
      showToast("Membership surrendered");
      await ensureLoaded(true);
      refreshFn();
    } catch (err) {
      showToast(err.message || "Cannot surrender membership");
    }
  }

  function renderAddStudent() {
    const root = document.getElementById("view-add-student");
    if (!root) return;
    const classNames = lib.classes.map((c) => c.name);
    const selClass = lib.studentFilter.className || classNames[0] || "";
    const clsObj = lib.classes.find((c) => c.name === selClass);
    const secs = clsObj && Array.isArray(clsObj.sections) ? clsObj.sections : [];
    const selSec = lib.studentFilter.section;

    const filtered = lib.students.filter((s) =>
      (!selClass || s.class_name === selClass) && (!selSec || s.section === selSec)
    );

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add Student</h1>
          <p class="page-sub">Library &rarr; Enroll students into library membership or surrender cards.</p>
        </div>
      </div>
      <div class="panel" style="margin-bottom:18px;">
        <div class="panel-head"><div class="panel-title">Select Criteria</div></div>
        <div class="panel-body">
          <div class="form-grid" style="grid-template-columns:1fr 1fr auto;gap:12px;align-items:end;">
            <div class="field"><label>Class</label><select class="input" id="libStuClass">${opts(classNames, selClass, "All Classes")}</select></div>
            <div class="field"><label>Section</label><select class="input" id="libStuSec">${opts(secs, selSec, "All Sections")}</select></div>
            <button class="btn btn-primary" id="libStuSearchBtn" type="button">Search</button>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Student Member List (${filtered.length})</div></div>
        <div class="panel-body" style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Member ID</th><th>Library Card No.</th><th>Admission No</th><th>Student Name</th><th>Class</th><th>Father Name</th><th>Date Of Birth</th><th>Gender</th><th>Mobile Number</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.map((s) => {
                const isMem = Boolean(s.library_member_id);
                return `
                  <tr style="${isMem ? "background:rgba(16,185,129,0.09);" : ""}">
                    <td>${isMem ? esc(s.library_member_id) : "—"}</td>
                    <td>${isMem ? esc(s.library_card_no || "—") : "—"}</td>
                    <td>${esc(s.admission_no || "—")}</td>
                    <td><strong>${esc(s.name)}</strong></td>
                    <td>${esc(s.class_name)} (${esc(s.section)})</td>
                    <td>${esc(s.father_name || "—")}</td>
                    <td>${esc(s.dob || "—")}</td>
                    <td>${esc(s.gender || "—")}</td>
                    <td>${esc(s.mobile || "—")}</td>
                    <td>
                      ${isMem
                        ? window.csActionBtn("del", "Surrender Membership", `data-lib-surrender="${s.library_member_id}"`)
                        : `<button class="btn btn-sm btn-primary" type="button" data-lib-add-stu="${s.id}">+ Add</button>`}
                    </td>
                  </tr>`;
              }).join("") : `<tr><td colspan="10" style="text-align:center;color:var(--muted);">No students match the selected criteria.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("libStuClass").onchange = (e) => {
      lib.studentFilter.className = e.target.value;
      lib.studentFilter.section = "";
      renderAddStudent();
    };
    document.getElementById("libStuSec").onchange = (e) => {
      lib.studentFilter.section = e.target.value;
    };
    document.getElementById("libStuSearchBtn").onclick = () => renderAddStudent();
    root.querySelectorAll("[data-lib-add-stu]").forEach((btn) => {
      btn.onclick = () => {
        const stu = lib.students.find((x) => x.id === Number(btn.dataset.libAddStu));
        if (stu) openAddMemberModal("student", stu.id, stu.name, renderAddStudent);
      };
    });
    root.querySelectorAll("[data-lib-surrender]").forEach((btn) => {
      btn.onclick = () => surrenderMember(Number(btn.dataset.libSurrender), renderAddStudent);
    });
  }

  function renderAddStaff() {
    const root = document.getElementById("view-add-staff-member");
    if (!root) return;
    const q = lib.staffSearch.trim().toLowerCase();
    const rows = lib.staff.filter((st) =>
      !q || [st.full_name, st.email, st.phone, st.library_card_no].some((v) => String(v || "").toLowerCase().includes(q))
    );

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Staff Member List</h1>
          <p class="page-sub">Library &rarr; Enroll staff into library membership or surrender cards.</p>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Staff (${rows.length})</div>
          <input class="input" id="libStaffSearch" type="search" placeholder="Search staff name, email..." value="${esc(lib.staffSearch)}" style="max-width:260px;" />
        </div>
        <div class="panel-body" style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Member ID</th><th>Library Card No.</th><th>Staff Name</th><th>Email</th><th>Date Of Birth</th><th>Phone</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((st) => {
                const isMem = Boolean(st.library_member_id);
                return `
                  <tr style="${isMem ? "background:rgba(16,185,129,0.09);" : ""}">
                    <td>${isMem ? esc(st.library_member_id) : "—"}</td>
                    <td>${isMem ? esc(st.library_card_no || "—") : "—"}</td>
                    <td><strong>${esc(st.full_name)}</strong></td>
                    <td>${esc(st.email || "—")}</td>
                    <td>${esc(st.dob || "—")}</td>
                    <td>${esc(st.phone || "—")}</td>
                    <td>
                      ${isMem
                        ? window.csActionBtn("del", "Surrender Membership", `data-lib-surrender-st="${st.library_member_id}"`)
                        : `<button class="btn btn-sm btn-primary" type="button" data-lib-add-st="${st.id}">+ Add</button>`}
                    </td>
                  </tr>`;
              }).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--muted);">No staff found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("libStaffSearch").oninput = (e) => {
      lib.staffSearch = e.target.value;
      renderAddStaff();
      const inp = document.getElementById("libStaffSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    root.querySelectorAll("[data-lib-add-st]").forEach((btn) => {
      btn.onclick = () => {
        const st = lib.staff.find((x) => x.id === Number(btn.dataset.libAddSt));
        if (st) openAddMemberModal("teacher", st.id, st.full_name, renderAddStaff);
      };
    });
    root.querySelectorAll("[data-lib-surrender-st]").forEach((btn) => {
      btn.onclick = () => surrenderMember(Number(btn.dataset.libSurrenderSt), renderAddStaff);
    });
  }

  window.renderLibraryView = async function (viewName) {
    try {
      await ensureLoaded();
      if (viewName === "book-list") renderBookList();
      else if (viewName === "issue-return") renderIssueReturn();
      else if (viewName === "add-student") renderAddStudent();
      else if (viewName === "add-staff-member") renderAddStaff();
    } catch (err) {
      showToast(err.message || "Failed to load Library");
    }
  };
})();
