# CodeSchool v1 — Workflow & Handoff Notes

- **Target Folder:** `codeschool version 1 from codemeonline` (ONLY this folder is tracked and pushed)
- **GitHub Repo:** `https://github.com/Aarif-creator/codeschoolv1.git` (`main`)
- **Product Goal:** White-label School Management System (CodeCanyon / Codester / client-ready), running on both **shared hosting** and **VPS** (Redis/Node optional, never required).
- **Build Strategy:** One module at a time with **Laravel 13** backend + frontend together (wire existing frontend modules to Laravel first, then build remaining modules full-stack).
- **Local Demo Server:** `php artisan serve --port=8090` (inside `codeschool version 1 from codemeonline`)

## Keys / Env Needed
- None yet (Phase 1 is static frontend + mock data).

## Done So Far
- **Step 0:** Initialized git repo with `origin` = `https://github.com/Aarif-creator/codeschoolv1.git`, added `.gitignore` and `WORKFLOW.md`.
- **Step 1 (Pushed `867635e`):** Built standalone **Main Admin Dashboard** (`index.html`, `assets/css/app.css`, `assets/js/app.js`) with:
  - Plus Jakarta Sans typography, readable font scale (`15.5px` base), Light/Dark toggle, and `24px` spacious grid layout.
  - Full **33-group CodeSchool sidebar menu** with smooth `grid-template-rows` accordion + tree-line dots, plus **Quick Links** mega-menu.
  - 6 tinted KPI cards, segmented Student Attendance + Live Online Users/Staff card, 4-card Ratio Strip, SVG Monthly Fees vs Expenses bar chart, SVG Income & Expense donuts, Session Fee Trend area chart, Admissions & Fee Ledger, and Annual Calendar.
- **Step 2 (Pushed):** Built **Roles & Permissions** + **Modules Settings** (`assets/js/settings-views.js`) + sidebar/theme upgrades:
  - **Roles & Permissions:** Add/Edit Role form, searchable Role List with compact icon action buttons (`Assign Permission`, `Edit`, `Delete`), and full 32-category **View / Add / Edit / Delete** permission matrix.
  - **Modules:** **System** (35), **Student** (25), and **Parent** (24) tabs with live toggles (disabling a System module hides it from the sidebar & Quick Links).
  - **UI Upgrades:** Purple (`--brand: #7c3aed`) active theme, distinct `18px` icons for all 33 sidebar categories, collapsible **Mini Sidebar** mode, and immediate active highlight on clicked categories/sub-items.

- **Step 3 (Pushed):** Built full **Student Information** module (`assets/js/student-views.js`) in EduDash visual style + CodeSchool features:
  - **Student Details:** Class/Section/Keyword filter, List View & Details View toggle, CSV export, instant CSS tooltips, and full **8-tab Student Profile** (`Profile`, `Fees`, `Exam`, `CBSE Exam`, `Attendance`, `Documents`, `Timeline`, `Behaviour`) + `Login Details` & `Suspend` modals.
  - **Student Admission (Add & Edit):** 4-section form with Father/Mother/Other guardian auto-fill and Fee Group/Discount checkboxes.
  - **Disabled Students, Online Admission, Multi Class Student, Bulk Delete, Student Categories, Student House, Disable Reason:** All 9 screens wired and interactive with mock state.
- **Step 4:** Built full **Fees Collection** module (`assets/js/fees-views.js`) + CodeSchool **Role Permissions** upgrade (`assets/js/permissions-data.js`):
  - **Collect Fees:** Student list filter, Student Fees detail ledger, single/multi-select **Collect Fee** modal, and **Receipt** print preview modal (`Print`, `Print Selected`, `$ Collect & Print`).
  - **Offline Bank Payments:** Searchable requests list + **Payment Details** approve/reject modal.
  - **Search Fees Payment & Search Due Fees:** Payment ID lookup (with Receipt/View) and Due Fees filter jumping straight to Collect Fees.
  - **Fees Master + Assign Fees Group, Quick Fees, Fees Group, Fees Type, Fees Discount, Fees Carry Forward (with Delete Carry Forward), Fees Reminder:** All 11 Fees Collection screens wired and interactive.
  - **Role Permissions Matrix:** Upgraded to CodeSchool's exact **30 modules / 244 features / 528 action slots** (`View / Add / Edit / Delete` per-feature).
- **Step 5:** Built **Income & Expenses** module (`assets/js/finance-views.js`) + Typography upgrade (`assets/css/app.css`):
  - **Income & Expenses (6 screens):** `Add Income`, `Search Income`, `Income Head`, `Add Expense`, `Search Expense`, `Expense Head` with CSV/Print export, `Search Type` period filters, and `Grand Total`.
  - **Typography:** Set base `font-weight: 500`, `15px` body size, and removed stroke-thinning font smoothing on Windows.
- **Step 6 (In Progress):** **System Setting** module (`public/assets/js/general-settings-view.js`, `public/assets/js/system-settings-views.js`):
  - Expanded **System Setting** sidebar menu to all **25 items**.
  - **General Setting (14 tabs):** `General Setting` (live school name sync), `Logo` & `Login Page Background` (persisted file uploads via `/api/settings/upload`), `Backend Theme`, `Mobile App`, `Student / Guardian Panel`, `Fees`, `ID Auto Generation`, `Attendance Type`, `Google Drive Setting`, `Whatsapp Settings`, `Chat`, `Maintenance`, `Miscellaneous`.
  - **Session Setting, Notification Setting (with Template modal), Whatsapp Messaging (Meta & Twilio):** Wired and interactive.
- **Step 7 (Done):** **Laravel 13 Backend + Full-Stack Wiring (Foundation, Login, Students, Fees, Admin Profile):**
  - Installed **PHP 8.4.28** + **Composer 2.11.3** + **Laravel 13 (`v13.45.0`)** in `codeschool version 1 from codemeonline` (SQLite active for local dev; MySQL-ready via `.env`).
  - **Auth & Login Pages:** `/site/stafflogin` (`Admin Login`) & `/site/userlogin` (`User Login`) split-screen pages pulling `Login Page Background` & `Logo` from `settings`, with `/` protected by `auth` middleware.
  - **Roles, Modules & General Settings:** Persisted to `roles` & `settings` tables via `/api/roles/*` and `/api/settings/*`.
  - **Student Information (All 9 Screens + CSV Import):** Migrated & seeded `students`, `student_categories`, `student_houses`, `disable_reasons`, `online_admissions`; wired CRUD, disable/restore, timeline, multi-class, bulk delete, online admission enroll, plus **Import Student** full-page CSV bulk uploader & `/api/students/import/sample`.
  - **Fees Collection (All 11 Screens):** Migrated & seeded `fee_groups`, `fee_types`, `fee_discounts`, `fee_masters`, `student_fees`, `offline_payments`; wired Collect Fees, Offline Payments, Catalog CRUD, Quick Fees, Carry Forward, and Reminders.
  - **Admin Profile & Password:** Added `users.profile` JSON column, small user popover (Name/Role -> Staff Profile, Password -> Change Password, Logout), 2-column Staff Profile page with pencil edit modal & key shortcut, and Change Password page.
  - **Tests:** All 6 PHPUnit tests (`68 assertions`) + `node --check` pass.

- **Step 8 (Done):** **Front Office (FDO) Full-Stack (All 7 Screens):**
  - Migrated & seeded `front_office_lookups`, `admission_enquiries`, `visitors`, `phone_call_logs`, `postal_records`, `complaints`; built `FrontOfficeController` (`/api/front-office/*`, including file uploads) & `public/assets/js/front-office-views.js` (Admission Enquiry + Follow Up history, Visitor Book, Phone Call Log, Postal Dispatch/Receive, Complain, Setup Front Office).
- **Step 9 (Done):** **Income & Expenses Full-Stack (All 6 Screens):**
  - Migrated & seeded `finance_heads` & `finance_entries`; built `FinanceController` (`/api/finance/*`) and wired `public/assets/js/finance-views.js` to Laravel.
- **Step 10 (Done):** **Attendance Full-Stack (All 3 Screens):**
  - Migrated & seeded `student_attendances` & `student_leaves`; built `AttendanceController` (`/api/attendance/*`) & `public/assets/js/attendance-views.js` (Student Attendance bulk save, Approve Leave with attachment upload, Attendance By Date).
- **Step 11 (Done):** **Academics Full-Stack (All 8 Screens):**
  - Migrated & seeded `academic_sections`, `academic_classes`, `academic_subjects`, `academic_subject_groups`, `academic_class_teachers`, `academic_timetables`; built `AcademicsController` (`/api/academics/*`) & `public/assets/js/academics-views.js` (including Quick Timetable Generator & Promote Students, cross-wired to `hr_staff` teachers and `Attendance`).
- **Step 12 (Done):** **Human Resource (HR) Full-Stack (All 10 Screens):**
  - Migrated & seeded `hr_lookups`, `hr_staff`, `hr_staff_attendances`, `hr_staff_leaves`, `hr_payrolls`, `hr_teacher_ratings`; built `HrController` (`/api/hr/*`) & `public/assets/js/hr-views.js` (Staff Directory, Disabled Staff, Staff Attendance, Payroll + Payslip, Approve Leave Request, Apply Leave, Leave Type, Teachers Rating with Admin Approve/Reject/Delete, Department, Designation).
- **Step 13 (Done):** **Examinations Full-Stack (All 9 Screens) + UI/Dark-Mode/Sidebar Polish:**
  - Migrated & seeded `exam_groups`, `exams`, `exam_connections`, `exam_subjects`, `exam_students`, `exam_marks`, `exam_grades`, `exam_divisions`, `exam_admit_cards`, `exam_marksheets`; built `ExaminationController` (`/api/examinations/*`) & `public/assets/js/examinations-views.js` (Exam Group + Exam List, New/Edit Exam, Link Exams, Assign Students, Exam Subjects, Exam Marks, Teacher Remark, Generate Rank, Exam Schedule, Exam Result, Design/Print Admit Card & Marksheet, Marks Grade, Marks Division).
  - Wired `Front Office`, `Attendance`, `Academics`, and `Human Resource` sidebar links in `app.js`; fixed `.input` dark-mode styling & `color-scheme: dark`, `.icon-btn` sizing/centering, `.split-grid`, `csApi` JSON body serialization in `api.js`, plus upload/IDOR/ranking/grade-boundary fixes in `ExaminationController.php`.
  - Passed live Chrome QA (`http://127.0.0.1:8090`, 0 console errors, 35/35 HTTP 200s, `+ New Exam` create & delete verified).
- **Step 14 (Done):** **Live Dashboard, Notification Setting, Addon Permissions, Communicate Module & WhatsApp Automation:**
  - **Notification Setting (`system-settings-views.js`):** Expanded to all **36 CodeSchool events** with per-event `displayDest`/`displayRec`, search bar, compact SVG `.icon-btn` Edit/View modals, and Laravel persistence via `PUT /api/settings/notifications`; also persisted `Session Setting` (with topbar sync), `Whatsapp Messaging`, and added `Payment Methods` UI.
  - **Addon Permissions (`permissions-data.js`):** Added all **11 CodeSchool Addon permission groups** (`Behaviour Records`, `CBSE Examination`, `Gmeet Live Classes`, `Zoom Live Classes`, `Online Course`, `Multi Branch`, `QR Code Attendance`, `Quick Fees Create`, `Thermal Print`, `Two Factor Authenticator`, `Whatsapp Messaging`).
  - **Live Dashboard (`DashboardController.php`, `/api/dashboard`):** Wired KPIs, Ratio Strip, Attendance breakdown, Monthly Bars & Session Fee Trend charts, Income/Expense Donuts, and Fee Ledger to live DB tables with auto-refresh.
  - **Communicate Module (`2026_12_09_000011_create_communicate_tables.php`, `CommunicateController.php`, `communicate-views.js`):** Built all 8 screens full-stack (`Notice Board`, `Send Email`, `Send SMS`, `Email / SMS Log`, `Schedule Email SMS Log`, `Login Credentials Send`, `Email Template`, `SMS Template`).
  - **Automated Dispatch (`NotificationDispatcher.php`):** Hooked `student_admission`, `fee_submission`, and `student_present/absent_attendance` to log auto-dispatches and send WhatsApp templates via **Meta Graph API `v27.0`** or **Twilio**.
  - **UI Polish (`app.css`):** Brand-colored `.icon-btn` background with bolder SVG stroke (`2.35`).

- **Step 15 (Done):** **Email Setting & SMS Setting + Transport Wiring:**
  - Built `Email Setting` (`SendMail`, `SMTP`, `AWS SES`) and 12-gateway `SMS Setting` (`Clickatell`, `Twilio`, `MSG91`, `Text Local`, `SMS Country`, `Bulk SMS`, `Mobi Reach`, `Nexmo`, `AfricasTalking`, `SMS Egypt`, `SMS Gateway Hub`, `Custom SMS Gateway`) in `system-settings-views.js`.
  - Added `emailSetting` & `smsSetting` to `SettingController::ALLOWED_GROUPS` and hid private gateway/SMTP credentials from unauthenticated `GET /api/settings` responses.
  - Wired real Email (Laravel Mailer) and SMS (`Http`) dispatch into `NotificationDispatcher` & `CommunicateController` (`EmailSmsSettingTest` passing).
- **Step 16 (Done):** **Lesson Plan Full-Stack (All 5 Screens) + Global Brand Icon Buttons:**
  - Migrated `lessons`, `lesson_topics`, `lesson_syllabi`; built `LessonPlanController` (`/api/lesson-plan/*`) and `public/assets/js/lesson-plan-views.js` (`Copy Old Lessons`, `Manage Lesson Plan` weekly grid + view/comments/edit modals, `Manage Syllabus Status` with `.switch` toggle bar, `Lesson`, `Topic`) (`LessonPlanApiTest` passing).
  - Added `window.csActionBtn()` in `app.js` and updated `front-office-views.js`, `academics-views.js`, `finance-views.js`, `hr-views.js`, and `fees-views.js` to use brand-colored `.icon-btn` SVG action buttons.
- **Step 16.5 (Done):** **LCP Optimization & Self-Hosted Font:**
  - Added `defer` to all 16 `<script>` tags in `app.blade.php` (reducing render-blocking requests from 18 to 1) and prioritized `hydrateDashboard()` first in `api.js`.
  - Self-hosted `Plus Jakarta Sans` (`400–800` variable `.woff2`, ~27 KB) in `public/assets/fonts/plus-jakarta-sans.woff2` with `@font-face` (`font-display: swap`) in `app.css` and removed Google Fonts `<link>` tags.

- **Step 17 (Done):** **Examinations Parity & Per-Role RBAC:**
  - **Linked-Exam Weightages (`ExaminationController::resultsIndex`, `examinations-views.js`):** Combined connected-exam results using CodeSchool's weighted percentage formula (`sum(exam_pct * weightage / 100)`) and CGPA for GPA groups, rendered in a **Consolidated Linked-Exam Result** table below `Exam Result`.
  - **GPA `credit_hours` (`ExaminationController`, `examinations-views.js`):** Exposed `Credit Hours` in `Exam Subjects` for `GPA Grading System` exams and computed per-subject `grade_point × credit_hours = quality_point` plus overall `GPA`.
  - **Per-Role RBAC (`CheckPermission` middleware, `User::hasAnyPermission`, `routes/web.php`):** Enforced CodeSchool `roles.perms` keys (`<feature>.<action>`) across all authenticated module API routes (`Super Admin` bypasses; roleless/unauthorized users get `403`).

- **Step 18 (Done):** **Dashboard Charts/Calendar Polish + Calendar & To Do List, Annual Calendar, Homework & Download Center (Full-Stack):**
  - **Dashboard Graphs & Live Mini-Calendar (`app.js`, `api.js`, `DashboardController.php`):** Added instant `#csChartTip` hover tooltips on Monthly Bars, Session Fee Trend points, and Income/Expense Donuts + dynamic Y-axis scaling + live Dashboard mini-calendar & topbar Calendar/To-Do icons with pending count badge.
  - **Calendar & To Do List (`CalendarTodoController`, `calendar-views.js`):** Month/Week/Day calendar (overlaying `annual_holidays` + `calendar_events` with 7-color picker & visibility types) + paginated To Do List with completion toggle.
  - **Annual Calendar (`AnnualCalendarController`, `calendar-views.js`):** `Annual Calendar` (`Add/Edit Holiday` with type pills & `Front Site` toggle) + `Holiday Type` (system types protected from deletion).
  - **Homework (`HomeworkController`, `homework-views.js`):** `Add Homework` (`Upcoming` / `Closed` tabs, file upload, `Max Marks`, `Evaluate Homework` modal) + `Daily Assignment` list & evaluation.
  - **Download Center (`DownloadCenterController`, `download-center-views.js`):** `Upload/Share Content` (Grid/List toggle, file/YouTube upload, storage summary, Share modal), `Content Share List`, `Video Tutorial` card grid, and `Content Type` CRUD.
  - **UI & White-Label Polish:** Shared `.modal-backdrop` / `.modal-card` modal helper (`window.csOpenModal`), isolated `data-chart-tip` hover tooltips, and scrubbed all third-party template references.
  - **Tests:** All 16 PHPUnit tests (`228 assertions`) + `node --check` pass.

## Doing Next (Step 19+)
1. **Next Admin Modules & Oman Pay:** Build **Library**, **Inventory**, **Transport**, **Hostel**, **Certificate**, etc., and wire **Oman Pay** into `Collect Fees` once user provides the Oman Pay GitHub code.
3. **User & Parent Panels** (Student Panel, Teacher Panel, Parent Panel) after Admin modules.
4. **Final `/frontend-design` Polish Pass** after modules are complete.
5. **Release Packaging & `/install` Web Wizard (Final Pre-Release Step):** Extract-and-visit `domain.com/install` wizard checking PHP version & required extensions, DB host/name/user/pass setup (`.env` + migrations/seed), Admin account creation, purchase-code verification, and a package/update step (plus bundling `vendor/` / `aws/aws-sdk-php` for shared-hosting ZIP).

## Notes to Remember in Next Chat
- **At the start of every session, explicitly tell the user: "Using Ponytail (ultra)."**
- Keep **Ponytail (ultra)** active: smallest complete change, ask before big decisions, explain why and what could break.
- Never make fonts/spacing cramped; match the clean, readable EduDash + CodeSchool visual craft.
- Demo every step at `http://127.0.0.1:8090` and push ONLY `codeschool version 1 from codemeonline` after user approval.
