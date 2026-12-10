<div align="center">

# 🎓 CodeSchool v1

### Everything you need to run a school — in one simple place.

No more juggling 10 different Excel sheets, paper registers, and WhatsApp groups. CodeSchool puts admissions, fees, attendance, classes, exams, staff, library, hostel, and daily communication under one roof.

[What It Does](#-what-is-codeschool) · [All Built Features](#-everything-built-right-now) · [How It Fits Together](#-how-a-school-day-works-in-codeschool) · [Coming Soon](#-coming-soon-app--add-ons) · [How to Run It](#-how-to-run-it-step-by-step)

</div>

---

## 👋 What is CodeSchool?

Think of **CodeSchool** as the digital control room for a school.

Instead of keeping student forms in one folder, fee receipts in a notebook, and exam marks in spreadsheets, every team logs into one website and works from the same up-to-date records:

- **School owners & principals** — see the big picture, control who can access what, and manage school settings.
- **Front desk & office staff** — log enquiries, visitors, phone calls, mail, and complaints.
- **Accounts & fee desk** — collect fees, track pending dues, give discounts, and record school income/expenses.
- **Teachers** — mark attendance, plan lessons, assign homework, and enter exam marks.
- **HR & admin** — manage staff profiles, leave requests, and monthly payroll.
- **Librarians, storekeepers & hostel wardens** — track books, school supplies, and hostel rooms.

---

## 🌟 Everything Built Right Now

Here is every module already built and working in **CodeSchool v1**:

### 1. 🎒 Student Management
- **Admissions & Profiles:** Add students manually, view/edit full student profiles, and disable/archive students with custom reasons.
- **Online Admissions:** Review online admission applications and enroll or remove them in one click.
- **Groups & Organization:** Organize students by **Categories** and **Houses**.
- **Bulk Tools:** Download a sample CSV, bulk-import students from a spreadsheet, or bulk-delete records.

### 2. 💳 Fees & Student Ledgers
- **Fee Setup:** Create **Fee Groups**, **Fee Types**, **Fee Masters**, and **Fee Discounts**.
- **Fee Collection:** Collect fees per student, view each student's ledger, and carry forward unpaid balances to the next session.
- **Tracking & Reminders:** Search paid receipts, search students with due fees, and configure fee reminders.
- **Offline Bank Payments:** Review, approve, or update offline/bank-transfer fee submissions.

### 3. 📊 School Finance (Income & Expenses)
- **Income & Expense Categories:** Set up custom income heads and expense heads.
- **Daily Entries & Search:** Record school income and expenses and search through financial records anytime.

### 4. 🏢 Front Office (Reception Desk)
- **Admission Enquiries:** Log enquiries from parents and record follow-up notes.
- **Visitor Book & Call Log:** Track who visited the campus and log incoming/outgoing phone calls.
- **Postal Records:** Track outgoing (**Postal Dispatch**) and incoming (**Postal Receive**) parcels/letters.
- **Complaints & Attachments:** Log complaints, track status, and attach supporting files.

### 5. ✅ Attendance & Student Leave
- **Daily Attendance:** Mark and save student attendance in bulk by class/section and view records by date.
- **Leave Requests:** Create, approve/reject, and attach documents to student leave requests.

### 6. 📚 Academics & Timetables
- **Structure:** Manage **Classes**, **Sections**, **Subjects**, and **Subject Groups**.
- **Teachers & Schedules:** Assign **Class Teachers** and build **Class & Teacher Timetables**.
- **Student Promotion:** Promote students to the next class/session when the academic year ends.

### 7. 👥 Human Resources (Staff & Payroll)
- **Staff Directory:** Manage staff profiles, enable/disable staff, and organize **Departments**, **Designations**, and **Leave Types**.
- **Staff Attendance & Leave:** Record daily staff attendance, apply for leave, and approve/reject leave requests.
- **Payroll:** Generate monthly payroll, mark salaries as paid, or revert payroll runs.
- **Teacher Ratings:** Review and manage teacher rating entries.

### 8. 📝 Examinations & Report Cards
- **Exam Setup:** Create **Exam Groups**, link exams together, schedule **Exams** and exam subjects, and assign students.
- **Marks & Ranks:** Enter student marks and remarks, then auto-generate **Ranks** and view **Results**.
- **Grading Rules:** Define custom **Marks Grades** and **Marks Divisions**.
- **Admit Cards & Marksheets:** Design, activate, and print **Admit Cards** and **Marksheets** (with custom uploads/templates).

### 9. 📢 Communicate (Notices, Email & SMS)
- **Notice Board:** Post, edit, and bulk-delete school notices with file attachments.
- **Email & SMS:** Create reusable email/SMS templates, send messages, view delivery logs, and manually trigger scheduled messages.
- **Login Credentials:** Send login details directly to users.

### 10. 📖 Lesson Plans & Syllabus Tracking
- **Lessons & Topics:** Create lessons and topics, mark topics as completed, and copy lessons from previous terms.
- **Syllabus Plans:** Upload syllabus files, manage syllabus entries, and add review comments.

### 11. ✏️ Homework & Daily Assignments
- **Homework:** Post homework with file attachments and evaluate student submissions.
- **Daily Assignments:** Create, update, and manage daily class assignments.

### 12. 📥 Download Center
- **Study Material & Files:** Organize content by type, upload files, and share them with classes/users.
- **Video Tutorials:** Add and manage video tutorial links for students.

### 13. 📚 Library
- **Book Catalog:** Add, edit, and delete books, or bulk-import books using a sample CSV.
- **Memberships:** Add or surrender library memberships for both students and staff.
- **Issue & Return:** Issue books to members and track returns.

### 14. 📦 Inventory & Store Management
- **Setup:** Manage **Item Categories**, **Stores**, **Suppliers**, and **Items**.
- **Stock & Issuing:** Add stock (with invoice/file attachments), issue items to staff/departments, and record returns.

### 15. 🛏️ Hostel Management
- **Hostels & Rooms:** Manage **Hostels**, **Room Types**, and **Hostel Rooms** with capacity and details.

### 16. 🗓️ Calendars & To-Do Lists
- **Personal Calendar & To-Do:** Track school events and personal staff to-do tasks.
- **Annual Holiday Calendar:** Define holiday types and maintain the yearly school holiday list.

### 17. 🔐 Logins, Roles & Settings
- **Separate Logins:** Dedicated sign-in pages for staff (`/site/stafflogin`) and students/parents (`/site/userlogin`).
- **Role-Based Permissions:** Control exactly which modules each role (Admin, Teacher, Accountant, etc.) can view, add, edit, or delete.
- **School Settings:** Update school profile, active academic session, notifications, email/SMS settings, payment methods, and sidebar menu visibility.

---

## 🔄 How a School Day Works in CodeSchool

### A student's journey
```mermaid
flowchart LR
    A[Parent Enquiry] --> B[Admission & Profile]
    B --> C[Class & Timetable]
    C --> D[Daily Attendance & Homework]
    C --> E[Fees & Ledger]
    C --> F[Exams & Marksheets]
    D --> G[Complete Student Record]
    E --> G
    F --> G
```

### How school teams work together
```mermaid
flowchart TD
    A[Admin & Settings] --> B[Roles & Permissions]
    A --> C[Academics, Timetables & Lesson Plans]
    C --> D[Attendance, Homework & Exams]
    A --> E[Front Office, Notices & Download Center]
    A --> F[Fees, Finance & Inventory]
    A --> G[HR, Staff Payroll, Library & Hostel]
```

---

## 🚀 Coming Soon: App & Add-ons

CodeSchool is actively growing. Here is what we are building next:

### 📱 Mobile App *(Coming Soon)*
- **Dedicated Mobile App** for **Parents, Students, and Teachers** — check attendance, homework, fee dues, notices, timetables, and exam results right from a phone.

### 🧩 Official Add-on Modules *(Coming Soon)*
We are preparing plug-and-play add-ons to expand CodeSchool even further:
- **WhatsApp Messaging** — send fee reminders, attendance alerts, and notices via WhatsApp
- **QR Code Attendance** — fast scan-in attendance for students and staff
- **Google Meet & Zoom Live Classes** — schedule and join online classes directly inside CodeSchool
- **Online Courses** — sell or share structured video courses and lessons
- **CBSE Examination** — specialized CBSE exam patterns, grading, and report formats
- **Behaviour Records** — track student conduct, merits, and incidents
- **Multi-Branch** — manage multiple school campuses from one master panel
- **Quick Fees Create** — faster bulk fee generation workflows
- **Thermal Receipt Printing** — instant POS-style thermal fee receipts
- **Two-Factor Authentication (2FA)** — extra login security for staff and admins

---

## 💻 How to Run It (Step-by-Step)

> **Don't know coding?** No problem. You just need **PHP (8.3+)**, **Composer**, and **Node.js** installed on your computer, then copy-paste these commands into your terminal.

### 1. Download and set up the project
```bash
git clone https://github.com/Aarif-creator/codeschoolv1.git
cd codeschoolv1
composer run setup
```
*(This automatically installs everything the app needs, creates your config file, sets up the local SQLite database, and builds the pages.)*

### 2. Start the app
```bash
composer run dev
```
Open the local web address shown in your terminal (usually `http://127.0.0.1:8000`) in your browser.
- Staff login: `/site/stafflogin`
- Student/User login: `/site/userlogin`

---

## 🛠️ For Developers

- **Stack:** PHP 8.3 · Laravel 13 · Blade · JavaScript · Tailwind CSS 4 · Vite 8 · SQLite (default)
- **Run tests:** `composer test` (or `php artisan test tests/Feature/StudentApiTest.php`)
- **Build for production:** `npm run build`

<details>
<summary>📁 Folder structure (click to expand)</summary>

```text
app/Http/Controllers/   # Web & API controllers for all 19 modules
app/Models/             # Database models
resources/views/        # Page templates (Blade)
routes/web.php          # Web pages & authenticated /api endpoints
database/               # Migrations, factories, and seeders
tests/                  # Automated tests
```

</details>
