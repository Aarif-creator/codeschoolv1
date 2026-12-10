// Hostel — wired to /api/hostel/*
(function () {
  const hs = {
    loaded: false,
    hostels: [],
    roomTypes: [],
    rooms: [],
    hostelTypes: ["Boys", "Girls", "Combine"],
    editIds: { hostel: null, roomType: null, room: null },
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  async function ensureLoaded(force = false) {
    if (hs.loaded && !force) return;
    const d = await csApi("/api/hostel/bootstrap");
    hs.hostels = d.hostels || [];
    hs.roomTypes = d.roomTypes || [];
    hs.rooms = d.rooms || [];
    hs.hostelTypes = d.hostelTypes || hs.hostelTypes;
    hs.loaded = true;
  }

  function renderHostelRooms() {
    const root = document.getElementById("view-hostel-rooms");
    if (!root) return;
    const editing = hs.rooms.find((r) => r.id === hs.editIds.room) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Hostel Rooms</h1><p class="page-sub">Hostel &rarr; Manage rooms, bed capacity, and cost per bed.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Hostel Room" : "Add Hostel Room"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="hsRoomForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Room Number / Name *</label><input class="input" name="room_no" value="${esc(editing?.room_no || "")}" required /></div>
              <div class="field"><label>Hostel *</label><select class="input" name="hostel_id" required><option value="">Select</option>${hs.hostels.map((h) => `<option value="${h.id}" ${editing?.hostel_id === h.id ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select></div>
              <div class="field"><label>Room Type *</label><select class="input" name="room_type_id" required><option value="">Select</option>${hs.roomTypes.map((t) => `<option value="${t.id}" ${editing?.room_type_id === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></div>
              <div class="field"><label>Number Of Bed *</label><input class="input" type="number" min="1" name="no_of_bed" value="${esc(editing?.no_of_bed ?? 1)}" required /></div>
              <div class="field"><label>Cost Per Bed (\$) *</label><input class="input" type="number" step="0.01" min="0" name="cost_per_bed" value="${esc(editing?.cost_per_bed ?? "")}" required /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="hsRoomCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Hostel Room List (${hs.rooms.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Room Number / Name</th><th>Hostel</th><th>Room Type</th><th>Number Of Bed</th><th>Cost Per Bed</th><th>Action</th></tr></thead>
              <tbody>
                ${hs.rooms.length ? hs.rooms.map((r) => `
                  <tr style="${editing?.id === r.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(r.room_no)}</strong>${editing?.id === r.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(r.hostel_name)}</td>
                    <td>${esc(r.room_type_name)}</td>
                    <td>${esc(r.no_of_bed)}</td>
                    <td>\$${Number(r.cost_per_bed).toFixed(2)}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Room", `data-hs-edit-room="${r.id}"`)}
                      ${window.csActionBtn("del", "Delete Room", `data-hs-del-room="${r.id}"`)}
                    </td>
                  </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted);">No rooms yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("hsRoomCancel").onclick = () => { hs.editIds.room = null; renderHostelRooms(); };
    document.getElementById("hsRoomForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.hostel_id = Number(payload.hostel_id);
      payload.room_type_id = Number(payload.room_type_id);
      payload.no_of_bed = Number(payload.no_of_bed);
      payload.cost_per_bed = Number(payload.cost_per_bed);
      try {
        const res = editing
          ? await csApi(`/api/hostel/rooms/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/hostel/rooms", { method: "POST", body: payload });
        hs.rooms = res.rooms || hs.rooms;
        hs.editIds.room = null;
        showToast(editing ? "Room updated" : "Room added");
        renderHostelRooms();
      } catch (err) {
        showToast(err.message || "Failed to save room");
      }
    };
    root.querySelectorAll("[data-hs-edit-room]").forEach((btn) => {
      btn.onclick = () => { hs.editIds.room = Number(btn.dataset.hsEditRoom); renderHostelRooms(); };
    });
    root.querySelectorAll("[data-hs-del-room]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this room?")) return;
        try {
          const res = await csApi(`/api/hostel/rooms/${btn.dataset.hsDelRoom}`, { method: "DELETE" });
          hs.rooms = res.rooms || hs.rooms;
          showToast("Room deleted");
          renderHostelRooms();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderRoomType() {
    const root = document.getElementById("view-room-type");
    if (!root) return;
    const editing = hs.roomTypes.find((t) => t.id === hs.editIds.roomType) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Room Type</h1><p class="page-sub">Hostel &rarr; Define hostel room categories.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Room Type" : "Add Room Type"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="hsTypeForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Room Type *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="hsTypeCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Room Type List (${hs.roomTypes.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Room Type</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                ${hs.roomTypes.map((t) => `
                  <tr style="${editing?.id === t.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(t.name)}</strong>${editing?.id === t.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(t.description || "—")}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Room Type", `data-hs-edit-type="${t.id}"`)}
                      ${window.csActionBtn("del", "Delete Room Type", `data-hs-del-type="${t.id}"`)}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("hsTypeCancel").onclick = () => { hs.editIds.roomType = null; renderRoomType(); };
    document.getElementById("hsTypeForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = editing
          ? await csApi(`/api/hostel/room-types/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/hostel/room-types", { method: "POST", body: payload });
        hs.roomTypes = res.roomTypes || hs.roomTypes;
        if (res.rooms) hs.rooms = res.rooms;
        hs.editIds.roomType = null;
        showToast(editing ? "Room type updated" : "Room type added");
        renderRoomType();
      } catch (err) {
        showToast(err.message || "Failed to save room type");
      }
    };
    root.querySelectorAll("[data-hs-edit-type]").forEach((btn) => {
      btn.onclick = () => { hs.editIds.roomType = Number(btn.dataset.hsEditType); renderRoomType(); };
    });
    root.querySelectorAll("[data-hs-del-type]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this room type?")) return;
        try {
          const res = await csApi(`/api/hostel/room-types/${btn.dataset.hsDelType}`, { method: "DELETE" });
          hs.roomTypes = res.roomTypes || hs.roomTypes;
          showToast("Room type deleted");
          renderRoomType();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  function renderHostel() {
    const root = document.getElementById("view-hostel");
    if (!root) return;
    const editing = hs.hostels.find((h) => h.id === hs.editIds.hostel) || null;

    root.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Hostel</h1><p class="page-sub">Hostel &rarr; Manage hostel buildings and bed intake.</p></div></div>
      <div class="split-grid" style="grid-template-columns:340px 1fr;gap:20px;align-items:start;">
        <div class="panel" style="${editing ? "border-color:var(--brand,#7c3aed);" : ""}">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Hostel" : "Add Hostel"}</div>${editing ? `<span class="badge b-paid">Editing</span>` : ""}</div>
          <div class="panel-body">
            <form id="hsHostelForm" style="display:flex;flex-direction:column;gap:12px;">
              <div class="field"><label>Hostel Name *</label><input class="input" name="name" value="${esc(editing?.name || "")}" required /></div>
              <div class="field"><label>Type *</label><select class="input" name="type" required><option value="">Select</option>${hs.hostelTypes.map((t) => `<option value="${esc(t)}" ${editing?.type === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
              <div class="field"><label>Address</label><input class="input" name="address" value="${esc(editing?.address || "")}" /></div>
              <div class="field"><label>Intake</label><input class="input" type="number" min="0" name="intake" value="${esc(editing?.intake ?? "")}" /></div>
              <div class="field"><label>Description</label><textarea class="input" name="description" rows="2">${esc(editing?.description || "")}</textarea></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                ${editing ? `<button type="button" class="btn" id="hsHostelCancel">Cancel</button>` : ""}
                <button type="submit" class="btn btn-primary">${editing ? "Update" : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Hostel List (${hs.hostels.length})</div></div>
          <div class="panel-body" style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Hostel Name</th><th>Type</th><th>Address</th><th>Intake</th><th>Action</th></tr></thead>
              <tbody>
                ${hs.hostels.map((h) => `
                  <tr style="${editing?.id === h.id ? "background:rgba(124,58,237,0.09);" : ""}">
                    <td><strong>${esc(h.name)}</strong>${editing?.id === h.id ? ` <span class="badge b-paid">Editing</span>` : ""}</td>
                    <td>${esc(h.type)}</td>
                    <td>${esc(h.address || "—")}</td>
                    <td>${h.intake != null ? esc(h.intake) : "—"}</td>
                    <td style="white-space:nowrap;">
                      ${window.csActionBtn("edit", "Edit Hostel", `data-hs-edit-hostel="${h.id}"`)}
                      ${window.csActionBtn("del", "Delete Hostel", `data-hs-del-hostel="${h.id}"`)}
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (editing) document.getElementById("hsHostelCancel").onclick = () => { hs.editIds.hostel = null; renderHostel(); };
    document.getElementById("hsHostelForm").onsubmit = async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(e.target).entries());
      payload.intake = payload.intake === "" ? null : Number(payload.intake);
      try {
        const res = editing
          ? await csApi(`/api/hostel/hostels/${editing.id}`, { method: "PUT", body: payload })
          : await csApi("/api/hostel/hostels", { method: "POST", body: payload });
        hs.hostels = res.hostels || hs.hostels;
        if (res.rooms) hs.rooms = res.rooms;
        hs.editIds.hostel = null;
        showToast(editing ? "Hostel updated" : "Hostel added");
        renderHostel();
      } catch (err) {
        showToast(err.message || "Failed to save hostel");
      }
    };
    root.querySelectorAll("[data-hs-edit-hostel]").forEach((btn) => {
      btn.onclick = () => { hs.editIds.hostel = Number(btn.dataset.hsEditHostel); renderHostel(); };
    });
    root.querySelectorAll("[data-hs-del-hostel]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this hostel?")) return;
        try {
          const res = await csApi(`/api/hostel/hostels/${btn.dataset.hsDelHostel}`, { method: "DELETE" });
          hs.hostels = res.hostels || hs.hostels;
          showToast("Hostel deleted");
          renderHostel();
        } catch (err) {
          showToast(err.message || "Delete failed");
        }
      };
    });
  }

  window.renderHostelView = async function (viewName) {
    try {
      await ensureLoaded();
      if (viewName === "hostel-rooms") renderHostelRooms();
      else if (viewName === "room-type") renderRoomType();
      else if (viewName === "hostel") renderHostel();
    } catch (err) {
      showToast(err.message || "Failed to load Hostel");
    }
  };
})();
