<div align="center">

# 🎓 CodeSchool v1

### One workspace for the day-to-day work of running a school.

A Laravel-based school management application that brings student records, fees, attendance, academics, staff operations, examinations, and school administration together.

[Features](#-features-at-a-glance) · [Workflows](#-how-the-work-fits-together) · [Getting started](#-getting-started) · [Development](#-development)

</div>

---

## 👋 What is CodeSchool?

CodeSchool helps school teams keep common administrative work in one place instead of spreading it across disconnected records and processes. Staff can manage a student's journey from admission through attendance and examinations, while administrators handle the finance, people, and settings that support the school.

It is designed for:

- **School administrators** coordinating operations, access, and school settings
- **Office and finance teams** handling enquiries, fee collection, and financial records
- **Teachers and academic staff** organizing classes, timetables, attendance, and exams
- **HR teams** maintaining staff information, leave, and payroll records

> **At a glance:** student and staff records · fees and finance · attendance · academics · examinations · front office · access control

## 🌟 Features at a glance

| Area | What you can manage |
| --- | --- |
| 🎒 **Students** | Admissions, student profiles, categories, houses, online admissions, imports, and bulk actions |
| 💳 **Fees** | Fee collection, student ledgers, discounts, reminders, due searches, and offline payments |
| 📊 **Finance** | Income, expenses, finance heads, and financial reporting |
| 🏢 **Front office** | Enquiries, visitors, phone calls, postal records, and complaints |
| ✅ **Attendance** | Student and staff attendance, date-based records, and leave approval |
| 📚 **Academics** | Classes, sections, subjects, subject groups, timetables, class teachers, and student promotion |
| 👥 **Human resources** | Staff directory, departments, designations, payroll, leave management, and staff ratings |
| 📝 **Examinations** | Exam groups and schedules, grades, divisions, marks, rankings, admit cards, and marksheets |
| 🔐 **Roles and permissions** | Role-based access to the administration panel |
| ⚙️ **Settings** | User profile and password, school and session settings, notifications, and general configuration |

### See how the modules connect

The diagrams below show the kinds of work CodeSchool brings together. They are **process overviews**, not claims that every step is automated.

## 🔄 How the work fits together

### A student's school journey

```mermaid
flowchart LR
    A[Admission or enquiry] --> B[Student profile]
    B --> C[Class and section]
    C --> D[Attendance]
    C --> E[Fees and ledger]
    C --> F[Exams and marks]
    D --> G[School records]
    E --> G
    F --> G
```

### A staff team's day-to-day work

```mermaid
flowchart TD
    A[School administration] --> B[Manage users, roles, and settings]
    A --> C[Maintain classes and timetables]
    C --> D[Record student attendance]
    A --> E[Handle enquiries and front-office records]
    A --> F[Track fees, income, and expenses]
    A --> G[Manage staff, leave, and payroll]
    C --> H[Schedule exams and record results]
```

## 🧰 Technology

- **Backend:** PHP 8.3 and Laravel 13
- **Views and frontend:** Blade, JavaScript, and Tailwind CSS 4
- **Asset bundling:** Vite 8
- **Database:** SQLite by default; Laravel-compatible databases can also be configured
- **Tests:** PHPUnit 12
- **Formatting:** Laravel Pint

## 🚀 Getting started

### Requirements

- PHP 8.3 or later
- Composer
- Node.js and npm
- A database supported by Laravel

### Install

```bash
git clone https://github.com/Aarif-creator/codeschoolv1.git
cd codeschoolv1
composer run setup
```

The setup command installs PHP dependencies, prepares the `.env` file and application key, runs migrations, installs npm dependencies, and builds frontend assets.

> If your environment needs a database other than the default SQLite configuration, update the database values in `.env` before running migrations.

### Start the development environment

```bash
composer run dev
```

This starts the Laravel application and Vite development server together. To run them separately instead:

```bash
php artisan serve
npm run dev
```

After the server starts, open the local URL printed by Laravel. The admin interface is served from `/`; sign in with an account configured for your environment.

## 🧑‍💻 Development

### Run tests

```bash
composer test
```

To run one test file, for example:

```bash
php artisan test tests/Feature/StudentApiTest.php
```

### Build production assets

```bash
npm run build
```

Then configure your preferred web server and production environment for Laravel.

### Project structure

```text
app/
├── Http/Controllers/    # Web and API controllers
├── Models/              # Eloquent models
└── Providers/           # Application providers

resources/
├── js/                  # JavaScript entry point
├── css/                 # Application styles
└── views/               # Blade templates

routes/
└── web.php              # Page routes and authenticated API routes

database/
├── migrations/          # Database schema
├── factories/           # Model factories
└── seeders/             # Initial and demo data

public/assets/           # Public frontend assets
tests/                   # Feature and unit tests
```

## 🔐 Authentication

CodeSchool includes staff and user sign-in flows, profile management, password updates, logout handling, and role-based access control. The main administration interface is available at `/` after sign-in, and authenticated API routes are registered under `/api`.

## 🤝 Contributing

Contributions are welcome. A helpful contribution flow:

1. Create a focused feature branch.
2. Make and document your change.
3. Run the relevant tests (`composer test`).
4. Open a pull request describing the change and how you tested it.

## 📄 License

Laravel is distributed under the [MIT License](https://opensource.org/licenses/MIT). The Laravel framework's license does not by itself determine the license for this application's code; check the repository's license information before reusing or distributing it.
