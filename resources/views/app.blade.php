<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Dashboard — CodeSchool</title>
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <link rel="stylesheet" href="assets/css/app.css?v=9" />
</head>
<body>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <div class="brand-bar">
        <div class="brand-id">
          <div class="brand-logo" id="brandLogo">CS</div>
          <span id="brandName">CodeSchool</span>
        </div>
        <span class="badge b-paid">v1</span>
      </div>

      <div class="sidebar-top-tools">
        <div class="sidebar-user">
          <div class="avatar">AK</div>
          <div>
            <div class="user-name" id="adminName">Aarif Khan</div>
            <div class="user-role" id="adminRole">Super Admin</div>
          </div>
        </div>
        <button class="quick-links-trigger" id="openQuickLinks" type="button">
          <span>Quick Links (All Modules)</span>
          <span>&#9783;</span>
        </button>
      </div>

      <nav class="nav-scroll" id="sidebarNav"></nav>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div class="topbar-left">
          <button class="menu-btn" id="menuBtn" type="button">Menu</button>
          <button class="icon-btn" id="sidebarCollapseBtn" type="button" data-tip="Toggle Mini Sidebar" aria-label="Toggle Mini Sidebar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>
          </button>
          <div class="search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="search-input" id="searchInput" type="search" placeholder="Search by student name, ID, class..." />
          </div>
          <select class="select-clean" id="branchSelect" aria-label="Campus">
            <option value="main">Main Campus</option>
            <option value="north">North Wing</option>
          </select>
          <select class="select-clean" aria-label="Session">
            <option>Session 2026-27</option>
            <option>Session 2025-26</option>
          </select>
        </div>

        <div class="topbar-right">
          <div class="online-pill">
            <span class="pulse"></span>
            <span class="num" id="onlineTop">42 users • 18 staff online</span>
          </div>
          <button class="icon-btn" type="button" data-view-link="calendar-todo" data-tip="Calendar" aria-label="Calendar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </button>
          <button class="icon-btn" type="button" data-view-link="calendar-todo" data-tip="To Do List" aria-label="To Do List" style="position:relative;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span id="todoCountBadge" style="display:none;position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:#ef4444;color:#fff;font-size:10.5px;font-weight:700;align-items:center;justify-content:center;">0</span>
          </button>
          <button class="btn" id="themeBtn" type="button">Dark</button>
          <button class="btn btn-primary" type="button" data-view-link="collect-fees">+ Collect Fee</button>
        </div>
      </header>

      <main class="page-body">
        <div id="view-dashboard">
        <div class="page-head">
          <div>
            <h1 class="page-title">Admin Dashboard</h1>
            <p class="page-sub">School &rarr; Manage fees, expenses, admissions, student &amp; staff attendance, and online activity.</p>
          </div>
          <div style="display:flex;gap:10px;">
            <button class="btn" type="button" data-view-link="student-admission">+ New Admission</button>
            <button class="btn" type="button" data-view-link="roles">Role Permissions</button>
          </div>
        </div>

        <section class="top-bento">
          <div class="kpi-grid-6" id="kpiGrid6"></div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Student Attendance</div>
                <div class="panel-sub" id="attSubtitle">1,086 / 1,248 students present today</div>
              </div>
              <span class="badge b-paid">Today</span>
            </div>
            <div class="panel-body">
              <div class="seg-bar">
                <div class="seg seg-present" id="segPresent" style="width:87%"></div>
                <div class="seg seg-absent" id="segAbsent" style="width:6%"></div>
                <div class="seg seg-late" id="segLate" style="width:4%"></div>
                <div class="seg seg-half" id="segHalf" style="width:3%"></div>
              </div>
              <div class="att-rows">
                <div class="att-row"><span class="att-left"><span class="sq" style="background:var(--brand)"></span>Present</span><span class="att-val num" id="valPresent">87%</span></div>
                <div class="att-row"><span class="att-left"><span class="sq" style="background:var(--orange)"></span>Absent</span><span class="att-val num" id="valAbsent">6%</span></div>
                <div class="att-row"><span class="att-left"><span class="sq" style="background:var(--purple)"></span>Late</span><span class="att-val num" id="valLate">4%</span></div>
                <div class="att-row"><span class="att-left"><span class="sq" style="background:#22c55e"></span>Half Day</span><span class="att-val num" id="valHalf">3%</span></div>
              </div>
              <div class="online-box num" id="onlineBottom"></div>
            </div>
          </div>
        </section>

        <section class="ratio-strip" id="ratioStrip"></section>

        <section class="chart-grid">
          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Fees Collection &amp; Expenses (Monthly)</div>
                <div class="panel-sub">June – December 2026 comparison</div>
              </div>
              <span class="badge b-pending">2026</span>
            </div>
            <div class="panel-body">
              <div class="chart-legend">
                <span><span class="dot" style="background:var(--brand)"></span>Fees Collected</span>
                <span><span class="dot" style="background:var(--orange)"></span>Expenses</span>
              </div>
              <div class="svg-box" id="barChartBox"></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Income Breakdown</div>
                <div class="panel-sub">December 2026 sources</div>
              </div>
            </div>
            <div class="panel-body">
              <div class="donut-wrap">
                <div id="incomeDonutSvg"></div>
                <div class="donut-legend" id="incomeDonutLegend"></div>
              </div>
            </div>
          </div>
        </section>

        <section class="chart-grid">
          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Session 2026-27 Fee Trend</div>
                <div class="panel-sub">Cumulative collection curve</div>
              </div>
            </div>
            <div class="panel-body">
              <div class="svg-box" id="areaChartBox"></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Expense Breakdown</div>
                <div class="panel-sub">December 2026 categories</div>
              </div>
            </div>
            <div class="panel-body">
              <div class="donut-wrap">
                <div id="expenseDonutSvg"></div>
                <div class="donut-legend" id="expenseDonutLegend"></div>
              </div>
            </div>
          </div>
        </section>

        <section class="bottom-grid">
          <div class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">Admissions &amp; Fee Ledger</div>
                <div class="panel-sub">Latest student admissions and fee payments</div>
              </div>
              <div class="tabs">
                <button class="tab-btn active" type="button" data-filter="All">All</button>
                <button class="tab-btn" type="button" data-filter="Paid">Paid</button>
                <button class="tab-btn" type="button" data-filter="Pending">Pending</button>
                <button class="tab-btn" type="button" data-filter="Overdue">Overdue</button>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th style="text-align:right">Action</th>
                  </tr>
                </thead>
                <tbody id="ledgerBody"></tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head" style="cursor:pointer;" data-view-link="calendar-todo" title="Open Calendar &amp; To Do List">
              <div class="panel-title">Annual Calendar</div>
              <span class="panel-sub" id="miniCalMonthLabel"></span>
            </div>
            <div class="panel-body">
              <div class="cal-grid" id="miniCal"></div>
              <div class="cal-events" id="miniCalEvents"></div>
            </div>
          </div>
        </section>
        </div>
        <div id="view-roles" hidden></div>
        <div id="view-modules" hidden></div>
        <div id="view-student-details" hidden></div>
        <div id="view-student-admission" hidden></div>
        <div id="view-disabled-students" hidden></div>
        <div id="view-student-categories" hidden></div>
        <div id="view-student-house" hidden></div>
        <div id="view-online-admission" hidden></div>
        <div id="view-multi-class" hidden></div>
        <div id="view-bulk-delete" hidden></div>
        <div id="view-disable-reason" hidden></div>
        <div id="view-collect-fees" hidden></div>
        <div id="view-offline-payments" hidden></div>
        <div id="view-search-fees-payment" hidden></div>
        <div id="view-search-due-fees" hidden></div>
        <div id="view-fees-master" hidden></div>
        <div id="view-quick-fees" hidden></div>
        <div id="view-fees-group" hidden></div>
        <div id="view-fees-type" hidden></div>
        <div id="view-fees-discount" hidden></div>
        <div id="view-fees-carry-forward" hidden></div>
        <div id="view-fees-reminder" hidden></div>
        <div id="view-add-income" hidden></div>
        <div id="view-search-income" hidden></div>
        <div id="view-income-head" hidden></div>
        <div id="view-add-expense" hidden></div>
        <div id="view-search-expense" hidden></div>
        <div id="view-expense-head" hidden></div>
        <div id="view-general-setting" hidden></div>
        <div id="view-session-setting" hidden></div>
        <div id="view-notification-setting" hidden></div>
        <div id="view-whatsapp-messaging" hidden></div>
        <div id="view-sms-setting" hidden></div>
        <div id="view-email-setting" hidden></div>
        <div id="view-admin-profile" hidden></div>
        <div id="view-change-password" hidden></div>
        <div id="view-admission-enquiry" hidden></div>
        <div id="view-visitor-book" hidden></div>
        <div id="view-phone-call-log" hidden></div>
        <div id="view-postal-dispatch" hidden></div>
        <div id="view-postal-receive" hidden></div>
        <div id="view-complain" hidden></div>
        <div id="view-setup-front-office" hidden></div>
        <div id="view-student-attendance" hidden></div>
        <div id="view-approve-leave" hidden></div>
        <div id="view-attendance-by-date" hidden></div>
        <div id="view-class-timetable" hidden></div>
        <div id="view-teachers-timetable" hidden></div>
        <div id="view-assign-class-teacher" hidden></div>
        <div id="view-promote-students" hidden></div>
        <div id="view-subject-group" hidden></div>
        <div id="view-subjects" hidden></div>
        <div id="view-class" hidden></div>
        <div id="view-sections" hidden></div>
        <div id="view-staff-directory" hidden></div>
        <div id="view-staff-attendance" hidden></div>
        <div id="view-payroll" hidden></div>
        <div id="view-approve-leave-request" hidden></div>
        <div id="view-apply-leave" hidden></div>
        <div id="view-leave-type" hidden></div>
        <div id="view-teachers-rating" hidden></div>
        <div id="view-department" hidden></div>
        <div id="view-designation" hidden></div>
        <div id="view-disabled-staff" hidden></div>
        <div id="view-exam-group" hidden></div>
        <div id="view-exam-schedule" hidden></div>
        <div id="view-exam-result" hidden></div>
        <div id="view-design-admit-card" hidden></div>
        <div id="view-print-admit-card" hidden></div>
        <div id="view-design-marksheet" hidden></div>
        <div id="view-print-marksheet" hidden></div>
        <div id="view-marks-grade" hidden></div>
        <div id="view-marks-division" hidden></div>
        <div id="view-notice-board" hidden></div>
        <div id="view-send-email" hidden></div>
        <div id="view-send-sms" hidden></div>
        <div id="view-email-sms-log" hidden></div>
        <div id="view-schedule-email-sms-log" hidden></div>
        <div id="view-login-credentials-send" hidden></div>
        <div id="view-email-template" hidden></div>
        <div id="view-sms-template" hidden></div>
        <div id="view-copy-old-lessons" hidden></div>
        <div id="view-manage-lesson-plan" hidden></div>
        <div id="view-manage-syllabus-status" hidden></div>
        <div id="view-lesson" hidden></div>
        <div id="view-topic" hidden></div>
        <div id="view-calendar-todo" hidden></div>
        <div id="view-annual-calendar" hidden></div>
        <div id="view-holiday-type" hidden></div>
        <div id="view-add-homework" hidden></div>
        <div id="view-daily-assignment" hidden></div>
        <div id="view-upload-content" hidden></div>
        <div id="view-content-share-list" hidden></div>
        <div id="view-video-tutorial" hidden></div>
        <div id="view-content-type" hidden></div>
        <div id="view-book-list" hidden></div>
        <div id="view-issue-return" hidden></div>
        <div id="view-add-student" hidden></div>
        <div id="view-add-staff-member" hidden></div>
        <div id="view-issue-item" hidden></div>
        <div id="view-add-item-stock" hidden></div>
        <div id="view-add-item" hidden></div>
        <div id="view-item-category" hidden></div>
        <div id="view-item-store" hidden></div>
        <div id="view-item-supplier" hidden></div>
        <div id="view-hostel-rooms" hidden></div>
        <div id="view-room-type" hidden></div>
        <div id="view-hostel" hidden></div>
      </main>
    </div>
  </div>

  <div class="mega-overlay" id="megaModal" role="dialog" aria-modal="true" aria-label="Quick Links">
    <div class="mega-card">
      <div class="mega-head">
        <div>
          <strong>Quick Links — All Admin Modules</strong>
          <span class="panel-sub" style="margin-left:10px;">Every module in CodeSchool Admin</span>
        </div>
        <button class="btn btn-sm" id="closeQuickLinks" type="button">Close</button>
      </div>
      <div class="mega-grid" id="megaGrid"></div>
    </div>
  </div>

  <div class="toast" id="toast"></div>
  <script defer src="assets/js/app.js?v=4"></script>
  <script defer src="assets/js/permissions-data.js?v=3"></script>
  <script defer src="assets/js/api.js?v=2"></script>
  <script defer src="assets/js/settings-views.js?v=3"></script>
  <script defer src="assets/js/student-views.js?v=3"></script>
  <script defer src="assets/js/fees-views.js?v=3"></script>
  <script defer src="assets/js/finance-views.js?v=1"></script>
  <script defer src="assets/js/general-settings-view.js?v=1"></script>
  <script defer src="assets/js/system-settings-views.js?v=1"></script>
  <script defer src="assets/js/front-office-views.js?v=1"></script>
  <script defer src="assets/js/attendance-views.js?v=2"></script>
  <script defer src="assets/js/academics-views.js?v=1"></script>
  <script defer src="assets/js/hr-views.js?v=1"></script>
  <script defer src="assets/js/examinations-views.js?v=4"></script>
  <script defer src="assets/js/communicate-views.js?v=1"></script>
  <script defer src="assets/js/lesson-plan-views.js?v=1"></script>
  <script defer src="assets/js/calendar-views.js?v=1"></script>
  <script defer src="assets/js/homework-views.js?v=1"></script>
  <script defer src="assets/js/download-center-views.js?v=1"></script>
  <script defer src="assets/js/library-views.js?v=1"></script>
  <script defer src="assets/js/inventory-views.js?v=1"></script>
  <script defer src="assets/js/hostel-views.js?v=1"></script>
</body>
</html>
