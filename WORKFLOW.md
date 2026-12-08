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

## Doing Next (Step 2+)
1. **Roles & Permissions (Next):** Super Admin matrix with **4 permissions per module/role: View, Add, Edit, Delete** (controls what each role sees and can do).
2. **Remaining Admin Modules (One by One, Frontend Only):** Student Information, Fees Collection, Attendance, Income & Expenses, Examinations, Human Resource, Communicate, White-Label Settings, etc.
3. **User & Parent Panels (After Admin):** Student Panel, Teacher Panel, Parent Panel.
4. **Backend & Database:** Clean PHP/MySQL (shared-hosting + VPS compatible).

## Notes to Remember in Next Chat
- Keep **Ponytail (ultra)** active: smallest complete change, ask before big decisions, explain why and what could break.
- Never make fonts/spacing cramped; match the clean, readable EduDash + Smart School visual craft.
- Demo every step at `http://127.0.0.1:8090` and push ONLY `codeschool version 1 from codemeonline` after user approval.
