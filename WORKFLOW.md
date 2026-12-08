# CodeSchool v1 — Workflow & Changelog

- **Target Folder:** `codeschool version 1 from codemeonline` (ONLY this folder is tracked and pushed)
- **GitHub Repo:** `https://github.com/Aarif-creator/codeschoolv1.git` (`main`)
- **Product Goal:** White-label School Management System (CodeCanyon / Codester / client-ready), running on both **shared hosting** and **VPS** (Redis/Node optional, never required).
- **Build Strategy:** Frontend & Dashboards first (Filament-inspired clean UI, mock/temp data for testing login & flows), then backend + DB.

## Keys / Env Needed
- None yet (Phase 1 is static frontend + mock data).

## Change Log
- **Step 0:** Initialized git repo with `origin` = `https://github.com/Aarif-creator/codeschoolv1.git`, added `.gitignore` and `WORKFLOW.md`.
- **Step 1:** Built standalone **Main Admin Dashboard** (`index.html`, `assets/css/app.css`, `assets/js/app.js`) with Filament-inspired UI, white-label config (`SCHOOL_CONFIG`), light/dark theme toggle, live search filter, KPI stats, recent admissions/fees table, and notices panel.
