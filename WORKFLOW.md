# CodeSchool v1 — Workflow & Handoff Notes

- **Target Folder:** `codeschool version 1 from codemeonline` (ONLY this folder is tracked and pushed)
- **GitHub Repo:** `https://github.com/Aarif-creator/codeschoolv1.git` (`main`)
- **Product Goal:** White-label School Management System (CodeCanyon / Codester / client-ready), running on both **shared hosting** and **VPS** (Redis/Node optional, never required).
- **Build Strategy:** Frontend & Dashboards first (mock/temp data), one module at a time, then User & Parent panels, then backend + DB.
- **Local Demo Server:** `php -S 127.0.0.1:8090 -t "c:\Users\serve\OneDrive\Desktop\codeschool v1\codeschool version 1 from codemeonline"`

## Keys / Env Needed
- None yet (Phase 1 is static frontend + mock data).

## Done So Far
- **Step 0:** Initialized git repo with `origin` = `https://github.com/Aarif-creator/codeschoolv1.git`, added `.gitignore` and `WORKFLOW.md`.
- **Step 1 (Pushed `867635e`):** Built standalone **Main Admin Dashboard** (`index.html`, `assets/css/app.css`, `assets/js/app.js`) with:
  - Plus Jakarta Sans typography, readable font scale (`15.5px` base), Light/Dark toggle, and `24px` spacious grid layout.
  - Full **33-group Smart School sidebar menu** with smooth `grid-template-rows` accordion + tree-line dots, plus **Quick Links** mega-menu.
  - 6 tinted KPI cards, segmented Student Attendance + Live Online Users/Staff card, 4-card Ratio Strip, SVG Monthly Fees vs Expenses bar chart, SVG Income & Expense donuts, Session Fee Trend area chart, Admissions & Fee Ledger, and Annual Calendar.
- **Step 2 (Pushed):** Built **Roles & Permissions** + **Modules Settings** (`assets/js/settings-views.js`) + sidebar/theme upgrades:
  - **Roles & Permissions:** Add/Edit Role form, searchable Role List with compact icon action buttons (`Assign Permission`, `Edit`, `Delete`), and full 32-category **View / Add / Edit / Delete** permission matrix.
  - **Modules:** **System** (35), **Student** (25), and **Parent** (24) tabs with live toggles (disabling a System module hides it from the sidebar & Quick Links).
  - **UI Upgrades:** Purple (`--brand: #7c3aed`) active theme, distinct `18px` icons for all 33 sidebar categories, collapsible **Mini Sidebar** mode, and immediate active highlight on clicked categories/sub-items.

- **Step 3 (Pushed):** Built full **Student Information** module (`assets/js/student-views.js`) in EduDash visual style + Smart School features:
  - **Student Details:** Class/Section/Keyword filter, List View & Details View toggle, CSV export, instant CSS tooltips, and full **8-tab Student Profile** (`Profile`, `Fees`, `Exam`, `CBSE Exam`, `Attendance`, `Documents`, `Timeline`, `Behaviour`) + `Login Details` & `Suspend` modals.
  - **Student Admission (Add & Edit):** 4-section form with Father/Mother/Other guardian auto-fill and Fee Group/Discount checkboxes.
  - **Disabled Students, Online Admission, Multi Class Student, Bulk Delete, Student Categories, Student House, Disable Reason:** All 9 screens wired and interactive with mock state.
- **Step 4:** Built full **Fees Collection** module (`assets/js/fees-views.js`) + Smart School **Role Permissions** upgrade (`assets/js/permissions-data.js`):
  - **Collect Fees:** Student list filter, Student Fees detail ledger, single/multi-select **Collect Fee** modal, and **Receipt** print preview modal (`Print`, `Print Selected`, `$ Collect & Print`).
  - **Offline Bank Payments:** Searchable requests list + **Payment Details** approve/reject modal.
  - **Search Fees Payment & Search Due Fees:** Payment ID lookup (with Receipt/View) and Due Fees filter jumping straight to Collect Fees.
  - **Fees Master + Assign Fees Group, Quick Fees, Fees Group, Fees Type, Fees Discount, Fees Carry Forward (with Delete Carry Forward), Fees Reminder:** All 11 Fees Collection screens wired and interactive.
  - **Role Permissions Matrix:** Upgraded to Smart School v7.3's exact **30 modules / 244 features / 528 action slots** (`View / Add / Edit / Delete` per-feature).

## Doing Next (Step 5+)
1. **Income & Expenses (Recommended Next):** Add/Search Income, Income Head, Add/Search Expense, Expense Head (completes the finance loop right after Fees Collection).
2. **Remaining Admin Modules (One by One, Frontend Only):** Attendance, Examinations, Front Office, Human Resource, Communicate, White-Label Settings, etc.
3. **User & Parent Panels (After Admin):** Student Panel, Teacher Panel, Parent Panel.
4. **Backend & Database:** Clean PHP/MySQL (shared-hosting + VPS compatible).

## Notes to Remember in Next Chat
- Keep **Ponytail (ultra)** active: smallest complete change, ask before big decisions, explain why and what could break.
- Never make fonts/spacing cramped; match the clean, readable EduDash + Smart School visual craft.
- Demo every step at `http://127.0.0.1:8090` and push ONLY `codeschool version 1 from codemeonline` after user approval.
