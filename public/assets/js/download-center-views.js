// Download Center (4 screens) — wired to /api/download-center/*
(function () {
  const dc = {
    loaded: false,
    classes: [],
    contentTypes: [],
    contents: [],
    shares: [],
    videos: [],
    search: "",
    viewMode: "grid",
    vidFilter: { className: "", section: "", title: "" },
    editingType: null,
  };

  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const opts = (list, sel, ph = "Select") =>
    `<option value="">${esc(ph)}</option>` + list.map((v) => `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(v)}</option>`).join("");

  async function ensureLoaded(force = false) {
    if (dc.loaded && !force) return;
    const d = await csApi("/api/download-center/bootstrap");
    dc.classes = d.classes || [];
    dc.contentTypes = d.contentTypes || [];
    dc.contents = d.contents || [];
    dc.shares = d.shares || [];
    dc.videos = d.videos || [];
    dc.loaded = true;
  }

  function sectionsFor(clsName) {
    const c = dc.classes.find((x) => x.name === clsName);
    return c && Array.isArray(c.sections) ? c.sections : [];
  }

  function openDcModal(title, html, wide = false) {
    return window.csOpenModal(title, html, wide);
  }

  function closeDcModal() {
    window.csCloseModal();
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  function youtubeId(url) {
    const m = String(url || "").match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : null;
  }

  function openUploadModal() {
    const m = openDcModal("Upload", `
      <form id="dcUploadForm" style="display:grid;gap:14px;">
        <div>
          <label class="field-label">Content Type *</label>
          <select class="select-clean" name="content_type_id" required style="width:100%;">
            <option value="">Select</option>
            ${dc.contentTypes.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;">
          <div>
            <label class="field-label">Upload Your File</label>
            <input class="field-input" type="file" name="file" />
          </div>
          <div style="font-size:12px;color:var(--muted);padding-top:18px;">— or —</div>
          <div>
            <label class="field-label">Upload YouTube Video Link</label>
            <input class="field-input" type="url" name="youtube_url" placeholder="https://youtube.com/..." />
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" type="submit">Save</button>
        </div>
      </form>`, true);

    m.querySelector("#dcUploadForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const csrf = document.querySelector('meta[name="csrf-token"]')?.content || "";
      const res = await fetch("/api/download-center/contents", {
        method: "POST",
        headers: { "X-CSRF-TOKEN": csrf, Accept: "application/json" },
        body: fd,
        credentials: "same-origin",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return showToast(err.message || "Upload failed");
      }
      closeDcModal();
      await ensureLoaded(true);
      renderUploadContent(document.getElementById("view-upload-content"));
      showToast("Content uploaded");
    };
  }

  function openShareModal(contentId) {
    const today = new Date().toISOString().slice(0, 10);
    const m = openDcModal("Share Content", `
      <form id="dcShareForm" style="display:grid;gap:12px;">
        <div><label class="field-label">Title *</label><input class="field-input" name="title" required /></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="field-label">Send To *</label>
            <select class="select-clean" name="send_to" style="width:100%;">
              <option value="Group">Group</option>
              <option value="Class">Class</option>
              <option value="Individual">Individual</option>
            </select>
          </div>
          <div><label class="field-label">Target (e.g. Students, Class 1 A)</label><input class="field-input" name="target_summary" value="Students, Guardians" /></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Share Date *</label><input class="field-input" type="date" name="share_date" required value="${today}" /></div>
          <div><label class="field-label">Valid Upto</label><input class="field-input" type="date" name="valid_upto" /></div>
        </div>
        <div><label class="field-label">Description</label><textarea class="field-input" name="description" rows="2"></textarea></div>
        <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" type="submit">Share</button></div>
      </form>`);
    m.querySelector("#dcShareForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await csApi("/api/download-center/shares", {
        method: "POST",
        body: {
          title: fd.get("title"),
          send_to: fd.get("send_to"),
          target_summary: fd.get("target_summary"),
          share_date: fd.get("share_date"),
          valid_upto: fd.get("valid_upto") || null,
          description: fd.get("description"),
          content_ids: [contentId],
        },
      });
      closeDcModal();
      await ensureLoaded(true);
      showToast("Content shared");
    };
  }

  function renderUploadContent(container) {
    const q = dc.search.trim().toLowerCase();
    const list = dc.contents.filter((c) => !q || c.file_name.toLowerCase().includes(q) || (c.content_type?.name || "").toLowerCase().includes(q));
    const totalBytes = dc.contents.reduce((s, c) => s + Number(c.file_size || 0), 0);

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Content List</h1>
          <p class="page-sub">Download Center &rarr; Upload, organize, and share school documents &amp; links.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-sm ${dc.viewMode === "list" ? "btn-primary" : ""}" type="button" id="dcListModeBtn">List</button>
          <button class="btn btn-sm ${dc.viewMode === "grid" ? "btn-primary" : ""}" type="button" id="dcGridModeBtn">Grid</button>
          <button class="btn btn-primary" type="button" id="dcUploadBtn">+ Upload</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,3fr) minmax(220px,1fr);gap:20px;align-items:start;">
        <div class="panel">
          <div class="panel-head">
            <input class="field-input" id="dcSearchInp" placeholder="Search files..." value="${esc(dc.search)}" style="max-width:320px;" />
          </div>
          <div class="panel-body">
            ${dc.viewMode === "grid" ? `
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;">
                ${list.length ? list.map((c) => `
                  <div style="border:1px solid var(--border);border-radius:12px;padding:14px;display:grid;gap:8px;background:var(--surface-2);">
                    <div style="font-weight:700;font-size:13.5px;word-break:break-word;">${esc(c.file_name)}</div>
                    <div style="font-size:12px;color:var(--muted);">${esc(c.content_type?.name || "Document")} • ${formatBytes(c.file_size)}</div>
                    <div style="font-size:12px;color:var(--muted);">By ${esc(c.uploaded_by || "Admin")}</div>
                    <div style="display:flex;gap:6px;justify-content:flex-end;margin-top:4px;">
                      <button class="btn btn-sm" type="button" data-share-c="${c.id}">Share</button>
                      ${window.csActionBtn("del", "Delete", `data-del-c="${c.id}"`)}
                    </div>
                  </div>`).join("") : `<div style="color:var(--muted);">No documents uploaded yet.</div>`}
              </div>` : `
              <table class="table">
                <thead><tr><th>File Name</th><th>Content Type</th><th>Size</th><th>Uploaded By</th><th>Action</th></tr></thead>
                <tbody>
                  ${list.map((c) => `
                    <tr>
                      <td><strong>${esc(c.file_name)}</strong></td>
                      <td>${esc(c.content_type?.name || "—")}</td>
                      <td>${formatBytes(c.file_size)}</td>
                      <td>${esc(c.uploaded_by || "—")}</td>
                      <td>
                        <div style="display:flex;gap:6px;">
                          <button class="btn btn-sm" type="button" data-share-c="${c.id}">Share</button>
                          ${window.csActionBtn("del", "Delete", `data-del-c="${c.id}"`)}
                        </div>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>`}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Storage Summary</div></div>
          <div class="panel-body" style="display:grid;gap:12px;">
            <div style="display:flex;justify-content:space-between;"><span>Total Documents</span><strong>${dc.contents.length}</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Total Size</span><strong>${formatBytes(totalBytes)}</strong></div>
          </div>
        </div>
      </div>`;

    container.querySelector("#dcUploadBtn").onclick = () => openUploadModal();
    container.querySelector("#dcGridModeBtn").onclick = () => { dc.viewMode = "grid"; renderUploadContent(container); };
    container.querySelector("#dcListModeBtn").onclick = () => { dc.viewMode = "list"; renderUploadContent(container); };
    container.querySelector("#dcSearchInp").oninput = (e) => { dc.search = e.target.value; renderUploadContent(container); };
    container.querySelectorAll("[data-share-c]").forEach((b) => {
      b.onclick = () => openShareModal(Number(b.dataset.shareC));
    });
    container.querySelectorAll("[data-del-c]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/download-center/contents/${b.dataset.delC}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderUploadContent(container);
        showToast("Content deleted");
      };
    });
  }

  function renderContentShareList(container) {
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Content Share List</h1>
          <p class="page-sub">Download Center &rarr; Shared study materials and announcements.</p>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div class="panel-title">Content Share List</div></div>
        <div class="panel-body" style="padding:0;overflow-x:auto;">
          <table class="table">
            <thead><tr><th>Title</th><th>Send To</th><th>Share Date</th><th>Valid Upto</th><th>Shared By</th><th>Description</th><th>Action</th></tr></thead>
            <tbody>
              ${dc.shares.length ? dc.shares.map((s) => `
                <tr>
                  <td><strong>${esc(s.title)}</strong></td>
                  <td>${esc(s.send_to)}${s.target_summary ? ` (${esc(s.target_summary)})` : ""}</td>
                  <td>${esc(s.share_date)}</td>
                  <td>${esc(s.valid_upto || "—")}</td>
                  <td>${esc(s.shared_by || "—")}</td>
                  <td>${esc(s.description || "No Description")}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      ${window.csActionBtn("view", "View", `data-view-sh="${s.id}"`)}
                      ${window.csActionBtn("del", "Delete", `data-del-sh="${s.id}"`)}
                    </div>
                  </td>
                </tr>`).join("") : `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--muted);">No shared items yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    container.querySelectorAll("[data-view-sh]").forEach((b) => {
      b.onclick = () => {
        const s = dc.shares.find((x) => String(x.id) === b.dataset.viewSh);
        if (!s) return;
        const files = dc.contents.filter((c) => (s.content_ids || []).includes(c.id));
        openDcModal(s.title, `
          <div style="display:grid;gap:10px;">
            <div><strong>Send To:</strong> ${esc(s.send_to)} (${esc(s.target_summary || "")})</div>
            <div><strong>Share Date:</strong> ${esc(s.share_date)} &nbsp; <strong>Valid Upto:</strong> ${esc(s.valid_upto || "—")}</div>
            <div><strong>Description:</strong> ${esc(s.description || "—")}</div>
            <div><strong>Attachments:</strong> ${files.length ? files.map((f) => `<div>• ${esc(f.file_name)}</div>`).join("") : "None"}</div>
          </div>`);
      };
    });
    container.querySelectorAll("[data-del-sh]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/download-center/shares/${b.dataset.delSh}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderContentShareList(container);
        showToast("Share entry deleted");
      };
    });
  }

  function openVideoModal(vid = null) {
    let cls = vid?.class_name || dc.classes[0]?.name || "";
    let sec = vid?.section || sectionsFor(cls)[0] || "";
    const m = openDcModal(vid ? "Edit Video Tutorial" : "Add Video Tutorial", `
      <form id="vidForm" style="display:grid;gap:12px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Class *</label><select class="select-clean" name="class_name" id="vidMCls" required style="width:100%;">${opts(dc.classes.map((c) => c.name), cls)}</select></div>
          <div><label class="field-label">Section *</label><select class="select-clean" name="section" id="vidMSec" required style="width:100%;">${opts(sectionsFor(cls), sec)}</select></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="field-label">Title *</label><input class="field-input" name="title" required value="${esc(vid?.title || "")}" /></div>
          <div><label class="field-label">Video Link *</label><input class="field-input" type="url" name="video_link" required value="${esc(vid?.video_link || "")}" /></div>
        </div>
        <div><label class="field-label">Description</label><textarea class="field-input" name="description" rows="2">${esc(vid?.description || "")}</textarea></div>
        <div style="display:flex;justify-content:flex-end;"><button class="btn btn-primary" type="submit">Save</button></div>
      </form>`, true);

    m.querySelector("#vidMCls").onchange = (e) => {
      m.querySelector("#vidMSec").innerHTML = opts(sectionsFor(e.target.value), sectionsFor(e.target.value)[0] || "");
    };
    m.querySelector("#vidForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        class_name: fd.get("class_name"),
        section: fd.get("section"),
        title: fd.get("title"),
        video_link: fd.get("video_link"),
        description: fd.get("description"),
      };
      if (vid) {
        await csApi(`/api/download-center/videos/${vid.id}`, { method: "PUT", body: payload });
        showToast("Video updated");
      } else {
        await csApi("/api/download-center/videos", { method: "POST", body: payload });
        showToast("Video added");
      }
      closeDcModal();
      await ensureLoaded(true);
      renderVideoTutorial(document.getElementById("view-video-tutorial"));
    };
  }

  function renderVideoTutorial(container) {
    const f = dc.vidFilter;
    const list = dc.videos.filter((v) => {
      if (f.className && v.class_name !== f.className) return false;
      if (f.section && v.section !== f.section) return false;
      if (f.title && !v.title.toLowerCase().includes(f.title.toLowerCase())) return false;
      return true;
    });

    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Video Tutorial List</h1>
          <p class="page-sub">Download Center &rarr; Class-wise video lessons and tutorials.</p>
        </div>
        <button class="btn btn-primary" type="button" id="vidAddBtn">+ Add</button>
      </div>
      <div class="panel" style="margin-bottom:20px;">
        <div class="panel-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end;">
          <div><label class="field-label">Class</label><select class="select-clean" id="vidFCls" style="width:100%;">${opts(dc.classes.map((c) => c.name), f.className, "All Classes")}</select></div>
          <div><label class="field-label">Section</label><select class="select-clean" id="vidFSec" style="width:100%;">${opts(sectionsFor(f.className), f.section, "All Sections")}</select></div>
          <div><label class="field-label">Search By Title</label><input class="field-input" id="vidFTtl" value="${esc(f.title)}" placeholder="Search By Title" /></div>
          <div><button class="btn btn-primary" type="button" id="vidSearchBtn" style="width:100%;">Search</button></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;">
        ${list.length ? list.map((v) => {
          const yid = youtubeId(v.video_link);
          const thumb = yid ? `https://img.youtube.com/vi/${yid}/hqdefault.jpg` : "";
          return `
            <div class="panel" style="overflow:hidden;">
              <div style="height:125px;background:#0f172a;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                ${thumb ? `<img src="${esc(thumb)}" alt="${esc(v.title)}" style="width:100%;height:100%;object-fit:cover;" />` : `<span style="color:#fff;font-weight:700;">Video</span>`}
              </div>
              <div class="panel-body" style="padding:12px;display:grid;gap:6px;">
                <div style="font-weight:700;font-size:14px;">${esc(v.title)}</div>
                <div style="font-size:12px;color:var(--muted);">${esc(v.class_name)} (${esc(v.section)})</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
                  <a class="btn btn-sm" href="${esc(v.video_link)}" target="_blank" rel="noopener">Watch</a>
                  <div style="display:flex;gap:6px;">
                    ${window.csActionBtn("edit", "Edit", `data-edit-vid="${v.id}"`)}
                    ${window.csActionBtn("del", "Delete", `data-del-vid="${v.id}"`)}
                  </div>
                </div>
              </div>
            </div>`;
        }).join("") : `<div class="panel" style="grid-column:1/-1;padding:28px;text-align:center;color:var(--muted);">No video tutorials found.</div>`}
      </div>`;

    container.querySelector("#vidAddBtn").onclick = () => openVideoModal();
    container.querySelector("#vidFCls").onchange = (e) => { f.className = e.target.value; f.section = ""; renderVideoTutorial(container); };
    container.querySelector("#vidFSec").onchange = (e) => { f.section = e.target.value; };
    container.querySelector("#vidFTtl").oninput = (e) => { f.title = e.target.value; };
    container.querySelector("#vidSearchBtn").onclick = () => renderVideoTutorial(container);
    container.querySelectorAll("[data-edit-vid]").forEach((b) => {
      b.onclick = () => {
        const vid = dc.videos.find((x) => String(x.id) === b.dataset.editVid);
        if (vid) openVideoModal(vid);
      };
    });
    container.querySelectorAll("[data-del-vid]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/download-center/videos/${b.dataset.delVid}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderVideoTutorial(container);
        showToast("Video deleted");
      };
    });
  }

  function renderContentType(container) {
    const ed = dc.editingType;
    container.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Content Type</h1>
          <p class="page-sub">Download Center &rarr; Manage categories for uploaded study materials.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${ed ? "Edit Content Type" : "Add Content Type"}</div></div>
          <form class="panel-body" id="ctForm" style="display:grid;gap:12px;">
            <div><label class="field-label">Name *</label><input class="field-input" name="name" required value="${esc(ed?.name || "")}" /></div>
            <div><label class="field-label">Description</label><textarea class="field-input" name="description" rows="3">${esc(ed?.description || "")}</textarea></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              ${ed ? `<button class="btn" type="button" id="ctCancelBtn">Cancel</button>` : ""}
              <button class="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <div class="panel-head"><div class="panel-title">Content Type List</div></div>
          <div class="panel-body" style="padding:0;overflow-x:auto;">
            <table class="table">
              <thead><tr><th>Name</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                ${dc.contentTypes.map((t) => `
                  <tr>
                    <td><strong>${esc(t.name)}</strong></td>
                    <td>${esc(t.description || "No Description")}</td>
                    <td>
                      <div style="display:flex;gap:6px;">
                        ${window.csActionBtn("edit", "Edit", `data-edit-ct="${t.id}"`)}
                        ${window.csActionBtn("del", "Delete", `data-del-ct="${t.id}"`)}
                      </div>
                    </td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;

    if (ed) container.querySelector("#ctCancelBtn").onclick = () => { dc.editingType = null; renderContentType(container); };
    container.querySelector("#ctForm").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = { name: fd.get("name"), description: fd.get("description") };
      if (ed) {
        await csApi(`/api/download-center/types/${ed.id}`, { method: "PUT", body: payload });
        dc.editingType = null;
        showToast("Content type updated");
      } else {
        await csApi("/api/download-center/types", { method: "POST", body: payload });
        showToast("Content type added");
      }
      await ensureLoaded(true);
      renderContentType(container);
    };
    container.querySelectorAll("[data-edit-ct]").forEach((b) => {
      b.onclick = () => {
        dc.editingType = dc.contentTypes.find((x) => String(x.id) === b.dataset.editCt) || null;
        renderContentType(container);
      };
    });
    container.querySelectorAll("[data-del-ct]").forEach((b) => {
      b.onclick = async () => {
        await csApi(`/api/download-center/types/${b.dataset.delCt}`, { method: "DELETE" });
        await ensureLoaded(true);
        renderContentType(container);
        showToast("Content type deleted");
      };
    });
  }

  window.renderDownloadCenterView = async function (viewName) {
    const container = document.getElementById(`view-${viewName}`);
    if (!container) return;
    await ensureLoaded();
    if (viewName === "upload-content") renderUploadContent(container);
    else if (viewName === "content-share-list") renderContentShareList(container);
    else if (viewName === "video-tutorial") renderVideoTutorial(container);
    else if (viewName === "content-type") renderContentType(container);
  };
})();
