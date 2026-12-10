// Inventory — wired to /api/inventory/*
(function () {
  const inv = {
    loaded: false,
    categories: [],
    stores: [],
    suppliers: [],
    items: [],
    stocks: [],
    issues: [],
    roles: [],
    staff: [],
    search: "",
    editIds: { category: null, store: null, supplier: null, item: null, stock: null },
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  async function ensureLoaded(force = false) {
    if (inv.loaded && !force) return;
    const d = await csApi("/api/inventory/bootstrap");
    inv.categories = d.categories || [];
    inv.stores = d.stores || [];
    inv.suppliers = d.suppliers || [];
    inv.items = d.items || [];
    inv.stocks = d.stocks || [];
    inv.issues = d.issues || [];
    inv.roles = d.roles || [];
    inv.staff = d.staff || [];
    inv.loaded = true;
  }

  function catOptions(sel) {
    return `<option value="">Select</option>` + inv.categories.map((c) => `<option value="${c.id}" ${Number(sel) === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("");
  }

  function itemOptions(catId, sel) {
    const list = catId ? inv.items.filter((i) => i.category_id === Number(catId)) : inv.items;
    return `<option value="">Select</option>` + list.map((i) => `<option value="${i.id}" ${Number(sel) === i.id ? "selected" : ""}>${esc(i.name)} (${esc(i.available_qty)} avail)</option>`).join("");
  }

  function openIssueItemModal() {
    const today = new Date().toISOString().slice(0, 10);
    const staffOpts = inv.staff.map((s) => `<option value="${esc(s.label)}">${esc(s.label)}</option>`).join("");
    const roleOpts = inv.roles.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
    const firstCat = inv.categories[0]?.id || "";

    const body = `
      <form id="invIssueForm" class="form-grid" style="grid-template-columns:1fr 1fr 1fr;gap:12px;">
        <div class="field"><label>User Type *</label><select class="input" name="user_type" required><option value="">Select</option>${roleOpts}</select></div>
        <div class="field"><label>Issue To *</label><select class="input" name="issue_to" required><option value="">Select</option>${staffOpts}</select></div>
        <div class="field"><label>Issue By *</label><select class="input" name="issue_by" required><option value="">Select</option>${staffOpts}</select></div>
        <div class="field"><label>Issue Date *</label><input class="input" type="date" name="issue_date" value="${today}" required /></div>
        <div class="field"><label>Return Date</label><input class="input" type="date" name="return_date" /></div>
        <div class="field"><label>Note</label><input class="input" name="note" /></div>
        <div class="field"><label>Item Category *</label><select class="input" name="category_id" id="invIssCat" required>${catOptions(firstCat)}</select></div>
        <div class="field"><label>Item *</label><select class="input" name="item_id" id="invIssItem" required>${itemOptions(firstCat, "")}</select></div>
        <div class="field"><label>Quantity *</label><input class="input" type="number" min="1" name="quantity" value="1" required /></div>
        <div style="grid-column:span 3;display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button type="button" class="btn" onclick="window.csCloseModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Submit</button>
        </div>
      </form>`;
    window.csOpenModal("Issue Item", body, true);

    document.getElementById("invIssCat").onchange = (e) => {
      document.getElementById("invIssItem").innerHTML = itemOptions(e.target.value, "");
    };
    document.getElementById("invIssueForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.category_id = Number(payload.category_id);
      payload.item_id = Number(payload.item_id);
      payload.quantity = Number(payload.quantity);
      if (!payload.return_date) payload.return_date = null;
      try {
        const res = await csApi("/api/inventory/issues", { method: "POST", body: payload });
        inv.issues = res.issues || inv.issues;
        inv.items = res.items || inv.items;
        showToast("Item issued");
        window.csCloseModal();
        renderIssueItem();
      } catch (err) {
        showToast(err.message || "Failed to issue item");
      }
    };
  }

  function renderIssueItem() {
    const root = document.getElementById("view-issue-item");
    if (!root) return;
    const q = inv.search.trim().toLowerCase();
    const rows = inv.issues.filter((i) =>
      !q || [i.item_name, i.category_name, i.issue_to, i.issue_by, i.note].some((v) => String(v || "").toLowerCase().includes(q))
    );

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Issue Item List</h1>
          <p class="page-sub">Inventory &rarr; Track issued items and mark returns.</p>
        </div>
        <button class="btn btn-primary" id="invNewIssueBtn" type="button">+ Issue Item</button>
      </div>
      <div class="panel">
        <div class="panel-head">
          <div class="panel-title">Issued Items (${rows.length})</div>
          <input class="input" id="invSearch" type="search" placeholder="Search item, staff..." value="${esc(inv.search)}" style="max-width:260px;" />
        </div>
        <div class="panel-body" style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr><th>Item</th><th>Note</th><th>Item Category</th><th>Issue - Return</th><th>Issue To</th><th>Issued By</th><th>Quantity</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.item_name)}</strong></td>
                  <td>${esc(r.note || "—")}</td>
                  <td>${esc(r.category_name)}</td>
                  <td>${esc(r.issue_date || "")}${r.return_date ? " - " + esc(r.return_date) : ""}</td>
                  <td>${esc(r.issue_to)}</td>
                  <td>${esc(r.issue_by)}</td>
                  <td>${esc(r.quantity)}</td>
                  <td>
                    ${r.is_returned
                      ? `<span class="badge b-paid">Returned</span>`
                      : `<button class="btn btn-sm" style="background:#ef4444;color:#fff;border-color:#ef4444;" type="button" data-inv-return="${r.id}">Click To Return</button>`}
                  </td>
                  <td>${window.csActionBtn("del", "Delete Issue", `data-inv-del-issue="${r.id}"`)}</td>
                </tr>`).join("") : `<tr><td colspan="9" style="text-align:center;color:var(--muted);">No issued items found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    document.getElementById("invNewIssueBtn").onclick = () => openIssueItemModal();
    document.getElementById("invSearch").oninput = (e) => {
      inv.search = e.target.value;
      renderIssueItem();
      const inp = document.getElementById("invSearch");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    };
    root.querySelectorAll("[data-inv-return]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Mark this item as returned?")) return;
        try {
          const res = await csApi(`/api/inventory/issues/${btn.dataset.invReturn}/return`, { method: "POST", body: {} });
          inv.issues = res.issues || inv.issues;
          inv.items = res.items || inv.items;
          showToast("Item marked returned");
          renderIssueItem();
        } catch (err) {
          showToast(err.message || "Failed");
        }
      };
    });
    root.querySelectorAll("[data-inv-del-issue]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this issue record?")) return;
        try {
          const res = await csApi(`/api/inventory/issues/${btn.dataset.invDelIssue}`, { method: "DELETE" });
          inv.issues = res.issues || inv.issues;
          inv.items = res.items || inv.items;
          showToast("Issue deleted");
          renderIssueItem();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderItemStock() {
    const root = document.getElementById("view-add-item-stock");
    if (!root) return;
    const editing = inv.stocks.find((s) => s.id === inv.editIds.stock) || null;
    const today = new Date().toISOString().slice(0, 10);
    const selCat = editing?.category_id || inv.categories[0]?.id || "";

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add Item Stock</h1>
          <p class="page-sub">Inventory &rarr; Record incoming stock or adjustments with supplier &amp; store.</p>
        </div>
      </div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Item Stock" : "Add Item Stock"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="invStockForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Item Category *</label><select class="input" name="category_id" id="invStkCat" required>${catOptions(selCat)}</select></div>
              <div class="field"><label>Item *</label><select class="input" name="item_id" id="invStkItem" required>${itemOptions(selCat, editing?.item_id)}</select></div>
              <div class="field"><label>Supplier</label><select class="input" name="supplier_id"><option value="">Select</option>${inv.suppliers.map((s) => `<option value="${s.id}" ${editing?.supplier_id === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
              <div class="field"><label>Store</label><select class="input" name="store_id"><option value="">Select</option>${inv.stores.map((s) => `<option value="${s.id}" ${editing?.store_id === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
              <div class="field">
                <label>Quantity *</label>
                <div style="display:flex;gap:8px;">
                  <select class="input" name="symbol" style="width:70px;">
                    <option value="+" ${(editing?.symbol || "+") === "+" ? "selected" : ""}>+</option>
                    <option value="-" ${editing?.symbol === "-" ? "selected" : ""}>-</option>
                  </select>
                  <input class="input" type="number" min="1" name="quantity" value="${esc(editing?.quantity ?? "")}" required />
                </div>
              </div>
              <div class="field"><label>Purchase Price (\$) *</label><input class="input" type="number" step="0.01" min="0" name="purchase_price" value="${esc(editing?.purchase_price ?? "")}" required /></div>
              <div class="field"><label>Date *</label><input class="input" type="date" name="stock_date" value="${esc(editing?.stock_date || today)}" required /></div>
              <div class="field"><label>Attach Document</label><input class="input" type="file" id="invStkFile" />${editing?.attachment_name ? `<div class="panel-sub">Current: ${esc(editing.attachment_name)}</div>` : ""}</div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="invStkCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Item Stock List (${inv.stocks.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Item</th><th>Category</th><th>Supplier</th><th>Store</th><th>Qty</th><th>Purchase Price (\$)</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>
                ${inv.stocks.length ? inv.stocks.map((st) => `
                  <tr style="${editing?.id === st.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(st.item_name)}</strong>${editing?.id === st.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(st.category_name)}</td>
                    <td>${esc(st.supplier_name || "—")}</td>
                    <td>${esc(st.store_name || "—")}</td>
                    <td>${esc(st.symbol === "-" ? "-" : "")}${esc(st.quantity)}</td>
                    <td>${Number(st.purchase_price).toFixed(2)}</td>
                    <td>${esc(st.stock_date)}</td>
                    <td style="white-space:nowrap;">
                      ${st.attachment_url ? `<a class="btn btn-sm" href="/${esc(st.attachment_url)}" target="_blank">File</a>` : ""}
                      ${window.csActionBtn("edit", "Edit Stock", `data-inv-edit-stk="${st.id}"`)}
                      ${window.csActionBtn("del", "Delete Stock", `data-inv-del-stk="${st.id}"`)}
                    </td>
                  </tr>`).join("") : `<tr><td colspan="8" style="text-align:center;color:var(--muted);">No stock entries yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    document.getElementById("invStkCat").onchange = (e) => {
      document.getElementById("invStkItem").innerHTML = itemOptions(e.target.value, "");
    };
    if (editing) {
      document.getElementById("invStkCancel").onclick = () => { inv.editIds.stock = null; renderItemStock(); };
    }
    document.getElementById("invStockForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      payload.category_id = Number(payload.category_id);
      payload.item_id = Number(payload.item_id);
      payload.supplier_id = payload.supplier_id ? Number(payload.supplier_id) : null;
      payload.store_id = payload.store_id ? Number(payload.store_id) : null;
      payload.quantity = Number(payload.quantity);
      payload.purchase_price = Number(payload.purchase_price);

      const fileInput = document.getElementById("invStkFile");
      if (fileInput.files && fileInput.files[0]) {
        const up = new FormData();
        up.append("file", fileInput.files[0]);
        const upRes = await csApi("/api/inventory/upload", { method: "POST", body: up });
        payload.attachment_url = upRes.url;
        payload.attachment_name = upRes.name;
      } else if (editing) {
        payload.attachment_url = editing.attachment_url;
        payload.attachment_name = editing.attachment_name;
      }

      try {
        const res = editing
          ? await csApi(`/api/inventory/stocks/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/inventory/stocks", { method: "POST", body: payload });
        inv.stocks = res.stocks || inv.stocks;
        inv.items = res.items || inv.items;
        inv.editIds.stock = null;
        showToast(editing ? "Stock updated" : "Stock added");
        renderItemStock();
      } catch (err) {
        showToast(err.message || "Failed to save stock");
      }
    };
    root.querySelectorAll("[data-inv-edit-stk]").forEach((btn) => {
      btn.onclick = () => { inv.editIds.stock = Number(btn.dataset.invEditStk); renderItemStock(); };
    });
    root.querySelectorAll("[data-inv-del-stk]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this stock entry?")) return;
        try {
          const res = await csApi(`/api/inventory/stocks/${btn.dataset.invDelStk}`, { method: "DELETE" });
          inv.stocks = res.stocks || inv.stocks;
          inv.items = res.items || inv.items;
          showToast("Stock deleted");
          renderItemStock();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderAddItem() {
    const root = document.getElementById("view-add-item");
    if (!root) return;
    const editing = inv.items.find((i) => i.id === inv.editIds.item) || null;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Add Item</h1>
          <p class="page-sub">Inventory &rarr; Define inventory items and view available quantities.</p>
        </div>
      </div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Item" : "Add Item"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="invItemForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Item *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Item Category *</label><select class="input" name="category_id" required>${catOptions(editing?.category_id)}</select></div>
              <div class="field"><label>Unit *</label><input class="input" name="unit" value="${esc(editing?.unit || "Piece")}" required /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="invItemCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Item List (${inv.items.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Item</th><th>Description</th><th>Item Category</th><th>Unit</th><th>Available Quantity</th><th>Action</th></tr></thead>
              <tbody>
                ${inv.items.length ? inv.items.map((i) => `
                  <tr style="${editing?.id === i.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(i.name)}</strong>${editing?.id === i.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(i.description || "—")}</td>
                    <td>${esc(i.category_name)}</td>
                    <td>${esc(i.unit)}</td>
                    <td><span class="badge ${i.available_qty > 0 ? "b-paid" : "b-due"}">${esc(i.available_qty)}</span></td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Item", `data-inv-edit-item="${i.id}"`)}
                      ${window.csActionBtn("del", "Delete Item", `data-inv-del-item="${i.id}"`)}
                    </td>
                  </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);">No items yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("invItemCancel").onclick = () => { inv.editIds.item = null; renderAddItem(); };
    document.getElementById("invItemForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.category_id = Number(payload.category_id);
      try {
        const res = editing
          ? await csApi(`/api/inventory/items/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/inventory/items", { method: "POST", body: payload });
        inv.items = res.items || inv.items;
        inv.editIds.item = null;
        showToast(editing ? "Item updated" : "Item added");
        renderAddItem();
      } catch (err) {
        showToast(err.message || "Failed to save item");
      }
    };
    root.querySelectorAll("[data-inv-edit-item]").forEach((btn) => {
      btn.onclick = () => { inv.editIds.item = Number(btn.dataset.invEditItem); renderAddItem(); };
    });
    root.querySelectorAll("[data-inv-del-item]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this item?")) return;
        try {
          const res = await csApi(`/api/inventory/items/${btn.dataset.invDelItem}`, { method: "DELETE" });
          inv.items = res.items || inv.items;
          showToast("Item deleted");
          renderAddItem();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderCategory() {
    const root = document.getElementById("view-item-category");
    if (!root) return;
    const editing = inv.categories.find((c) => c.id === inv.editIds.category) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Item Category</h1><p class="page-sub">Inventory &rarr; Group items by category.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Item Category" : "Add Item Category"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="invCatForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Item Category *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="invCatCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Item Category List (${inv.categories.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Item Category</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                ${inv.categories.map((c) => `
                  <tr style="${editing?.id === c.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(c.name)}</strong>${editing?.id === c.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(c.description || "—")}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Category", `data-inv-edit-cat="${c.id}"`)}
                      ${window.csActionBtn("del", "Delete Category", `data-inv-del-cat="${c.id}"`)}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("invCatCancel").onclick = () => { inv.editIds.category = null; renderCategory(); };
    document.getElementById("invCatForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = editing
          ? await csApi(`/api/inventory/categories/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/inventory/categories", { method: "POST", body: payload });
        inv.categories = res.categories || inv.categories;
        inv.editIds.category = null;
        showToast(editing ? "Category updated" : "Category added");
        renderCategory();
      } catch (err) {
        showToast(err.message || "Failed to save category");
      }
    };
    root.querySelectorAll("[data-inv-edit-cat]").forEach((btn) => {
      btn.onclick = () => { inv.editIds.category = Number(btn.dataset.invEditCat); renderCategory(); };
    });
    root.querySelectorAll("[data-inv-del-cat]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this category?")) return;
        try {
          const res = await csApi(`/api/inventory/categories/${btn.dataset.invDelCat}`, { method: "DELETE" });
          inv.categories = res.categories || inv.categories;
          showToast("Category deleted");
          renderCategory();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderStore() {
    const root = document.getElementById("view-item-store");
    if (!root) return;
    const editing = inv.stores.find((s) => s.id === inv.editIds.store) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Item Store</h1><p class="page-sub">Inventory &rarr; Manage storage rooms and store codes.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Item Store" : "Add Item Store"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="invStoreForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Item Store Name *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Item Store Code</label><input class="input" name="code" value="${esc(editing?.code || "")}" /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="invStoreCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Item Store List (${inv.stores.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Item Store Name</th><th>Item Store Code</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                ${inv.stores.map((s) => `
                  <tr style="${editing?.id === s.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(s.name)}</strong>${editing?.id === s.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(s.code || "—")}</td>
                    <td>${esc(s.description || "—")}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Store", `data-inv-edit-store="${s.id}"`)}
                      ${window.csActionBtn("del", "Delete Store", `data-inv-del-store="${s.id}"`)}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("invStoreCancel").onclick = () => { inv.editIds.store = null; renderStore(); };
    document.getElementById("invStoreForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = editing
          ? await csApi(`/api/inventory/stores/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/inventory/stores", { method: "POST", body: payload });
        inv.stores = res.stores || inv.stores;
        inv.editIds.store = null;
        showToast(editing ? "Store updated" : "Store added");
        renderStore();
      } catch (err) {
        showToast(err.message || "Failed to save store");
      }
    };
    root.querySelectorAll("[data-inv-edit-store]").forEach((btn) => {
      btn.onclick = () => { inv.editIds.store = Number(btn.dataset.invEditStore); renderStore(); };
    });
    root.querySelectorAll("[data-inv-del-store]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this store?")) return;
        try {
          const res = await csApi(`/api/inventory/stores/${btn.dataset.invDelStore}`, { method: "DELETE" });
          inv.stores = res.stores || inv.stores;
          showToast("Store deleted");
          renderStore();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderSupplier() {
    const root = document.getElementById("view-item-supplier");
    if (!root) return;
    const editing = inv.suppliers.find((s) => s.id === inv.editIds.supplier) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Item Supplier</h1><p class="page-sub">Inventory &rarr; Manage vendors and contact persons.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Item Supplier" : "Add Item Supplier"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="invSupForm" style="display:flex;flex-direction:column;gap:10px;">
              <div class="field"><label>Name *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Phone</label><input class="input" name="phone" value="${esc(editing?.phone || "")}" /></div>
              <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(editing?.email || "")}" /></div>
              <div class="field"><label>Address</label><textarea class="input" name="address" rows="2">${esc(editing?.address || "")}</textarea></div>
              <div class="field"><label>Contact Person Name</label><input class="input" name="contact_person_name" value="${esc(editing?.contact_person_name || "")}" /></div>
              <div class="field"><label>Contact Person Phone</label><input class="input" name="contact_person_phone" value="${esc(editing?.contact_person_phone || "")}" /></div>
              <div class="field"><label>Contact Person Email</label><input class="input" type="email" name="contact_person_email" value="${esc(editing?.contact_person_email || "")}" /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="invSupCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Item Supplier List (${inv.suppliers.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Item Supplier</th><th>Contact Person</th><th>Address</th><th>Action</th></tr></thead>
              <tbody>
                ${inv.suppliers.map((s) => `
                  <tr style="${editing?.id === s.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td>
                      <strong>${esc(s.name)}</strong>${editing?.id === s.id ? ` <span class="badge b-paid">Editing</span>` : ""}
                      ${s.phone ? `<div class="panel-sub">${esc(s.phone)}</div>` : ""}
                      ${s.email ? `<div class="panel-sub">${esc(s.email)}</div>` : ""}
                    </td>
                    <td>
                      <strong>${esc(s.contact_person_name || "—")}</strong>
                      ${s.contact_person_phone ? `<div class="panel-sub">${esc(s.contact_person_phone)}</div>` : ""}
                      ${s.contact_person_email ? `<div class="panel-sub">${esc(s.contact_person_email)}</div>` : ""}
                    </td>
                    <td>${esc(s.address || "—")}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Supplier", `data-inv-edit-sup="${s.id}"`)}
                      ${window.csActionBtn("del", "Delete Supplier", `data-inv-del-sup="${s.id}"`)}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("invSupCancel").onclick = () => { inv.editIds.supplier = null; renderSupplier(); };
    document.getElementById("invSupForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = editing
          ? await csApi(`/api/inventory/suppliers/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/inventory/suppliers", { method: "POST", body: payload });
        inv.suppliers = res.suppliers || inv.suppliers;
        inv.editIds.supplier = null;
        showToast(editing ? "Supplier updated" : "Supplier added");
        renderSupplier();
      } catch (err) {
        showToast(err.message || "Failed to save supplier");
      }
    };
    root.querySelectorAll("[data-inv-edit-sup]").forEach((btn) => {
      btn.onclick = () => { inv.editIds.supplier = Number(btn.dataset.invEditSup); renderSupplier(); };
    });
    root.querySelectorAll("[data-inv-del-sup]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this supplier?")) return;
        try {
          const res = await csApi(`/api/inventory/suppliers/${btn.dataset.invDelSup}`, { method: "DELETE" });
          inv.suppliers = res.suppliers || inv.suppliers;
          showToast("Supplier deleted");
          renderSupplier();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  window.renderInventoryView = async function (viewName) {
    try {
      await ensureLoaded();
      if (viewName === "issue-item") renderIssueItem();
      else if (viewName === "add-item-stock") renderItemStock();
      else if (viewName === "add-item") renderAddItem();
      else if (viewName === "item-category") renderCategory();
      else if (viewName === "item-store") renderStore();
      else if (viewName === "item-supplier") renderSupplier();
    } catch (err) {
      showToast(err.message || "Failed to load Inventory");
    }
  };
})();
