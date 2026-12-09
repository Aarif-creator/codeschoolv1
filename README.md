# 🎓 CodeSchool v1

A modern, full-featured school management system built with **Laravel** and a lightweight JavaScript frontend.

CodeSchool brings everyday school operations into one clean admin workspace — from admissions and attendance to fees, payroll, academics, examinations, and more.

> ✨ Built for students, teachers, administrators, and everyone who keeps a school running.

## 🌟 What It Can Do

- **Student Management** — admissions, profiles, categories, houses, online admissions, imports, and bulk actions
- **Fee Management** — fee collection, ledgers, discounts, reminders, due searches, and offline payments
- **Finance** — income, expenses, finance heads, and reporting
- **Front Office** — enquiries, visitors, phone calls, postal records, and complaints
- **Attendance** — student and staff attendance, leave approval, and date-based records
- **Academics** — classes, sections, subjects, subject groups, timetables, class teachers, and promotion
- **Human Resources** — staff directory, departments, designations, payroll, leave management, and ratings
- **Examinations** — exam groups, schedules, grades, divisions, marks, rankings, admit cards, and marksheets
- **Roles & Permissions** — configurable role-based access for the admin panel
- **Settings** — profile, password, school, session, notification, and general configuration

## 🧰 Tech Stack

- **Backend:** PHP 8.3, Laravel 13
- **Frontend:** JavaScript, Blade, Tailwind CSS 4
- **Asset Bundling:** Vite 8
- **Database:** SQLite by default, with support for other Laravel-compatible databases
- **Testing:** PHPUnit 12
- **Code Quality:** Laravel Pint

## 🗂️ Project Structure

```text
app/
├── Http/Controllers/     # Web and API controllers
├── Models/               # Eloquent models
└── Providers/            # Laravel application providers

resources/
├── js/                   # Frontend entry point
├── css/                  # Stylesheets
└── views/                # Blade templates

routes/
└── web.php               # Page routes and authenticated API routes

database/
├── migrations/           # Database schemas
├── factories/            # Model factories
└── seeders/              # Initial and demo data

public/assets/            # Frontend assets
 tests/                    # Feature and unit tests
```

## 🚀 Getting Started

### Requirements

- PHP 8.3+
- Composer
- Node.js and npm
- A database supported by Laravel

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Aarif-creator/codeschoolv1.git
cd codeschoolv1
```

2. Install dependencies and prepare the application:

```bash
composer run setup
```

The setup script installs Composer packages, creates `.env`, generates an application key, runs migrations, installs npm packages, and builds frontend assets.

### Run Development Servers

```bash
composer run dev
```

This starts Laravel and the Vite development server together.

You can also run them separately:

```bash
php artisan serve
npm run dev
```

## 🧪 Testing

Run the Laravel test suite:

```bash
composer test
```

To run a specific test file:

```bash
php artisan test tests/Feature/StudentApiTest.php
```

## 🎨 Building for Production

Create optimized frontend assets:

```bash
npm run build
```

Then configure and serve the Laravel application using your preferred web server.

## 🔐 Authentication

CodeSchool includes staff and user login flows, profile management, password updates, logout handling, and role-based access control.

Authenticated API endpoints are registered under `/api`, while the main admin interface is available at `/` after login.

## 🤝 Contributing

Contributions are welcome.

1. Create a feature branch
2. Make focused changes
3. Run the test suite
4. Submit a clear pull request

Please keep code readable, consistent, and documented.

## 📄 License

This project is based on the Laravel framework, which is licensed under the [MIT License](https://opensource.org/licenses/MIT).