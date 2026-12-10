const SCHOOL_CONFIG = {
  name: "CodeSchool",
  shortCode: "CS",
  adminName: "Aarif Khan",
  adminRole: "Super Admin",
};

// Full Admin Sidebar Menu (all modules)
const ADMIN_MENU = [
  {
    title: "Dashboard",
    icon: "home",
    open: true,
    active: true,
    items: [
      { label: "School (Admin)", view: "dashboard", active: true },
      { label: "Student Panel", soon: "Student Panel (Built after Admin)" },
      { label: "Teacher Panel", soon: "Teacher Panel (Built after Admin)" },
      { label: "Parent Panel", soon: "Parent Panel (Built after Admin)" },
    ],
  },
  {
    title: "Front Office",
    icon: "desk",
    items: [
      { label: "Admission Enquiry", view: "admission-enquiry" },
      { label: "Visitor Book", view: "visitor-book" },
      { label: "Phone Call Log", view: "phone-call-log" },
      { label: "Postal Dispatch", view: "postal-dispatch" },
      { label: "Postal Receive", view: "postal-receive" },
      { label: "Complain", view: "complain" },
      { label: "Setup Front Office", view: "setup-front-office" },
    ],
  },
  {
    title: "Student Information",
    icon: "grad",
    items: [
      { label: "Student Details", view: "student-details" },
      { label: "Student Admission", view: "student-admission" },
      { label: "Online Admission", view: "online-admission" },
      { label: "Disabled Students", view: "disabled-students" },
      { label: "Multi Class Student", view: "multi-class" },
      { label: "Bulk Delete", view: "bulk-delete" },
      { label: "Student Categories", view: "student-categories" },
      { label: "Student House", view: "student-house" },
      { label: "Disable Reason", view: "disable-reason" },
    ],
  },
  {
    title: "Fees Collection",
    icon: "card",
    items: [
      { label: "Collect Fees", view: "collect-fees" },
      { label: "Offline Bank Payments", view: "offline-payments" },
      { label: "Search Fees Payment", view: "search-fees-payment" },
      { label: "Search Due Fees", view: "search-due-fees" },
      { label: "Fees Master", view: "fees-master" },
      { label: "Quick Fees", view: "quick-fees" },
      { label: "Fees Group", view: "fees-group" },
      { label: "Fees Type", view: "fees-type" },
      { label: "Fees Discount", view: "fees-discount" },
      { label: "Fees Carry Forward", view: "fees-carry-forward" },
      { label: "Fees Reminder", view: "fees-reminder" },
    ],
  },
  { title: "Online Course", icon: "play", items: ["Online Course", "Question Bank", "Offline Payment", "Course Category", "Online Course Report", "Setting"] },
  { title: "Behaviour Records", icon: "flag", items: ["Assign Incident", "Incidents", "Reports", "Setting"] },
  { title: "Multi Branch", icon: "branch", items: ["Overview", "Report", "Setting"] },
  { title: "Gmeet Live Classes", icon: "video", items: ["Live Classes", "Live Meeting", "Live Classes Report", "Setting"] },
  { title: "Zoom Live Classes", icon: "video", items: ["Live Meeting", "Live Classes", "Live Classes Report", "Setting"] },
  {
    title: "Income",
    icon: "dollar",
    items: [
      { label: "Add Income", view: "add-income" },
      { label: "Search Income", view: "search-income" },
      { label: "Income Head", view: "income-head" },
    ],
  },
  {
    title: "Expenses",
    icon: "receipt",
    items: [
      { label: "Add Expense", view: "add-expense" },
      { label: "Search Expense", view: "search-expense" },
      { label: "Expense Head", view: "expense-head" },
    ],
  },
  { title: "QR Code Attendance", icon: "qr", items: ["Attendance", "Setting"] },
  { title: "CBSE Examination", icon: "file", items: ["Exam", "Exam Schedule", "Print Marksheet", "Assign Observation", "Template"] },
  {
    title: "Examinations",
    icon: "file",
    items: [
      { label: "Exam Group", view: "exam-group" },
      { label: "Exam Schedule", view: "exam-schedule" },
      { label: "Exam Result", view: "exam-result" },
      { label: "Design Admit Card", view: "design-admit-card" },
      { label: "Print Admit Card", view: "print-admit-card" },
      { label: "Design Marksheet", view: "design-marksheet" },
      { label: "Print Marksheet", view: "print-marksheet" },
      { label: "Marks Grade", view: "marks-grade" },
      { label: "Marks Division", view: "marks-division" },
    ],
  },
  {
    title: "Attendance",
    icon: "check",
    items: [
      { label: "Student Attendance", view: "student-attendance" },
      { label: "Approve Leave", view: "approve-leave" },
      { label: "Attendance By Date", view: "attendance-by-date" },
    ],
  },
  { title: "Online Examinations", icon: "rss", items: ["Online Exam", "Question Bank"] },
  {
    title: "Academics",
    icon: "book",
    items: [
      { label: "Class Timetable", view: "class-timetable" },
      { label: "Teachers Timetable", view: "teachers-timetable" },
      { label: "Assign Class Teacher", view: "assign-class-teacher" },
      { label: "Promote Students", view: "promote-students" },
      { label: "Subject Group", view: "subject-group" },
      { label: "Subjects", view: "subjects" },
      { label: "Class", view: "class" },
      { label: "Sections", view: "sections" },
    ],
  },
  {
    title: "Annual Calendar",
    icon: "cal",
    items: [
      { label: "Annual Calendar", view: "annual-calendar" },
      { label: "Holiday Type", view: "holiday-type" },
      { label: "Calendar & To Do List", view: "calendar-todo" },
    ],
  },
  {
    title: "Lesson Plan",
    icon: "list",
    items: [
      { label: "Copy Old Lessons", view: "copy-old-lessons" },
      { label: "Manage Lesson Plan", view: "manage-lesson-plan" },
      { label: "Manage Syllabus Status", view: "manage-syllabus-status" },
      { label: "Lesson", view: "lesson" },
      { label: "Topic", view: "topic" },
    ],
  },
  {
    title: "Human Resource",
    icon: "users",
    items: [
      { label: "Staff Directory", view: "staff-directory" },
      { label: "Staff Attendance", view: "staff-attendance" },
      { label: "Payroll", view: "payroll" },
      { label: "Approve Leave Request", view: "approve-leave-request" },
      { label: "Apply Leave", view: "apply-leave" },
      { label: "Leave Type", view: "leave-type" },
      { label: "Teachers Rating", view: "teachers-rating" },
      { label: "Department", view: "department" },
      { label: "Designation", view: "designation" },
      { label: "Disabled Staff", view: "disabled-staff" },
    ],
  },
  {
    title: "Communicate",
    icon: "msg",
    items: [
      { label: "Notice Board", view: "notice-board" },
      { label: "Send Email", view: "send-email" },
      { label: "Send SMS", view: "send-sms" },
      { label: "Email / SMS Log", view: "email-sms-log" },
      { label: "Schedule Email SMS Log", view: "schedule-email-sms-log" },
      { label: "Login Credentials Send", view: "login-credentials-send" },
      { label: "Email Template", view: "email-template" },
      { label: "SMS Template", view: "sms-template" },
    ],
  },
  {
    title: "Download Center",
    icon: "dl",
    items: [
      { label: "Upload/Share Content", view: "upload-content" },
      { label: "Content Share List", view: "content-share-list" },
      { label: "Video Tutorial", view: "video-tutorial" },
      { label: "Content Type", view: "content-type" },
    ],
  },
  {
    title: "Homework",
    icon: "edit",
    items: [
      { label: "Add Homework", view: "add-homework" },
      { label: "Daily Assignment", view: "daily-assignment" },
    ],
  },
  {
    title: "Library",
    icon: "book",
    items: [
      { label: "Book List", view: "book-list" },
      { label: "Issue - Return", view: "issue-return" },
      { label: "Add Student", view: "add-student" },
      { label: "Add Staff Member", view: "add-staff-member" },
    ],
  },
  {
    title: "Inventory",
    icon: "box",
    items: [
      { label: "Issue Item", view: "issue-item" },
      { label: "Add Item Stock", view: "add-item-stock" },
      { label: "Add Item", view: "add-item" },
      { label: "Item Category", view: "item-category" },
      { label: "Item Store", view: "item-store" },
      { label: "Item Supplier", view: "item-supplier" },
    ],
  },
  { title: "Student CV", icon: "id", items: ["Build CV", "Download CV"] },
  { title: "Transport", icon: "bus", items: ["Fees Master", "Pickup Point", "Routes", "Vehicles", "Assign Vehicle", "Student Transport Fees"] },
  {
    title: "Hostel",
    icon: "bed",
    items: [
      { label: "Hostel Rooms", view: "hostel-rooms" },
      { label: "Room Type", view: "room-type" },
      { label: "Hostel", view: "hostel" },
    ],
  },
  { title: "Certificate", icon: "award", items: ["Transfer Certificate", "Student Certificate", "Generate Certificate", "Student ID Card", "Staff ID Card"] },
  { title: "Front CMS", icon: "globe", items: ["Event", "Gallery", "News", "Media Manager", "Pages", "Menus", "Banner Images"] },
  { title: "Alumni", icon: "users", items: ["Manage Alumni", "Events"] },
  { title: "Reports", icon: "chart", items: ["Student Information", "Finance", "Attendance", "Examinations", "Human Resource", "User Log", "Audit Trail Report"] },
  {
    title: "System Setting",
    icon: "shield",
    items: [
      { label: "General Setting", view: "general-setting" },
      { label: "Session Setting", view: "session-setting" },
      { label: "Notification Setting", view: "notification-setting" },
      { label: "Whatsapp Messaging", view: "whatsapp-messaging" },
      { label: "SMS Setting", view: "sms-setting" },
      { label: "Email Setting", view: "email-setting" },
      "Payment Methods",
      "Print Header Footer",
      "Thermal Print",
      "Front CMS Setting",
      { label: "Roles Permissions", view: "roles" },
      "Backup Restore",
      "Languages",
      "Currency",
      "Addons",
      "Users",
      { label: "Modules", view: "modules" },
      "Custom Fields",
      "Captcha Setting",
      "System Fields",
      "Student Profile Update",
      "Online Admission",
      "File Types",
      "Sidebar Menu",
      "System Update",
    ],
  },
];

const BRANCH_DATA = {
  main: {
    label: "Main Campus",
    kpis: [
      { title: "Total Students", value: "1,248", delta: "+38 new admissions", tone: "meta-up", tint: "tint-orange", ic: "ic-orange", icon: "users" },
      { title: "Active Staff", value: "86", delta: "82 present today", tone: "meta-up", tint: "tint-blue", ic: "ic-blue", icon: "briefcase" },
      { title: "Online Now", value: "60", delta: "42 users • 18 staff", tone: "meta-up", tint: "tint-purple", ic: "ic-purple", icon: "wifi" },
      { title: "Fee Collected (Dec)", value: "$48,920", delta: "91% of $53.6k target", tone: "meta-up", tint: "tint-teal", ic: "ic-teal", icon: "card" },
      { title: "Expenses (Dec)", value: "$14,310", delta: "Payroll, utilities, lab", tone: "meta-warn", tint: "tint-green", ic: "ic-green", icon: "receipt" },
      { title: "Net Balance", value: "$34,610", delta: "+12.4% vs November", tone: "meta-up", tint: "tint-sky", ic: "ic-sky", icon: "wallet" },
    ],
    ratios: [
      { label: "Fees Awaiting Payment", val: "24 / 180", pct: 13, color: "var(--sky)" },
      { label: "Converted Leads", val: "18 / 45", pct: 40, color: "var(--orange)" },
      { label: "Staff Approved Leave", val: "4 / 86", pct: 5, color: "var(--purple)" },
      { label: "Student Approved Leave", val: "18 / 1,248", pct: 2, color: "var(--emerald)" },
    ],
    attendance: { present: 87, absent: 6, late: 4, half: 3, presentCount: "1,086 / 1,248", staffOnline: "18 / 86", usersOnline: "42" },
    monthlyBars: [
      { m: "Jun", fee: 34, exp: 14 }, { m: "Jul", fee: 39, exp: 15 }, { m: "Aug", fee: 44, exp: 16 },
      { m: "Sep", fee: 41, exp: 14 }, { m: "Oct", fee: 46, exp: 15 }, { m: "Nov", fee: 43, exp: 17 },
      { m: "Dec", fee: 49, exp: 14 },
    ],
    incomeSlices: [
      { label: "Tuition Fees", val: 32400, color: "#0d9488" },
      { label: "Admissions", val: 8900, color: "#f59e0b" },
      { label: "Transport", val: 4620, color: "#6366f1" },
      { label: "Donations & Misc", val: 3000, color: "#10b981" },
    ],
    expenseSlices: [
      { label: "Staff Payroll", val: 9400, color: "#6366f1" },
      { label: "Utilities & Rent", val: 2350, color: "#0ea5e9" },
      { label: "Lab & Stationery", val: 1560, color: "#f97316" },
      { label: "Maintenance", val: 1000, color: "#a855f7" },
    ],
  },
  north: {
    label: "North Wing",
    kpis: [
      { title: "Total Students", value: "740", delta: "+21 new admissions", tone: "meta-up", tint: "tint-orange", ic: "ic-orange", icon: "users" },
      { title: "Active Staff", value: "52", delta: "49 present today", tone: "meta-up", tint: "tint-blue", ic: "ic-blue", icon: "briefcase" },
      { title: "Online Now", value: "35", delta: "24 users • 11 staff", tone: "meta-up", tint: "tint-purple", ic: "ic-purple", icon: "wifi" },
      { title: "Fee Collected (Dec)", value: "$29,400", delta: "86% of $34k target", tone: "meta-up", tint: "tint-teal", ic: "ic-teal", icon: "card" },
      { title: "Expenses (Dec)", value: "$9,850", delta: "Transport & payroll", tone: "meta-warn", tint: "tint-green", ic: "ic-green", icon: "receipt" },
      { title: "Net Balance", value: "$19,550", delta: "+8.1% vs November", tone: "meta-up", tint: "tint-sky", ic: "ic-sky", icon: "wallet" },
    ],
    ratios: [
      { label: "Fees Awaiting Payment", val: "16 / 110", pct: 15, color: "var(--sky)" },
      { label: "Converted Leads", val: "11 / 28", pct: 39, color: "var(--orange)" },
      { label: "Staff Approved Leave", val: "3 / 52", pct: 6, color: "var(--purple)" },
      { label: "Student Approved Leave", val: "12 / 740", pct: 2, color: "var(--emerald)" },
    ],
    attendance: { present: 84, absent: 8, late: 5, half: 3, presentCount: "622 / 740", staffOnline: "11 / 52", usersOnline: "24" },
    monthlyBars: [
      { m: "Jun", fee: 21, exp: 9 }, { m: "Jul", fee: 24, exp: 10 }, { m: "Aug", fee: 27, exp: 11 },
      { m: "Sep", fee: 25, exp: 9 }, { m: "Oct", fee: 28, exp: 10 }, { m: "Nov", fee: 26, exp: 10 },
      { m: "Dec", fee: 29, exp: 10 },
    ],
    incomeSlices: [
      { label: "Tuition Fees", val: 20100, color: "#0d9488" },
      { label: "Admissions", val: 4800, color: "#f59e0b" },
      { label: "Transport", val: 3100, color: "#6366f1" },
      { label: "Misc", val: 1400, color: "#10b981" },
    ],
    expenseSlices: [
      { label: "Staff Payroll", val: 6200, color: "#6366f1" },
      { label: "Transport Fuel", val: 1850, color: "#0ea5e9" },
      { label: "Supplies", val: 1100, color: "#f97316" },
      { label: "Maintenance", val: 700, color: "#a855f7" },
    ],
  },
};

const LEDGER_ROWS = [
  { id: "ADM-1042", student: "Aarav Sharma", grade: "Grade 8 - A", type: "Tuition Fee", amount: "$320", status: "Paid" },
  { id: "ADM-1043", student: "Maya Patel", grade: "Grade 6 - B", type: "New Admission", amount: "$480", status: "Pending" },
  { id: "ADM-1044", student: "Liam Brooks", grade: "Grade 10 - A", type: "Exam + Tuition", amount: "$410", status: "Paid" },
  { id: "ADM-1045", student: "Zoya Khan", grade: "Grade 4 - C", type: "Transport + Fee", amount: "$250", status: "Overdue" },
  { id: "ADM-1046", student: "Noah Chen", grade: "Grade 9 - B", type: "Tuition Fee", amount: "$380", status: "Paid" },
];

const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
  card: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
  receipt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/></svg>`,
  wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  default: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  grad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  desk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="1"/><path d="M5 10v10"/><path d="M19 10v10"/><path d="M9 14h6"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 16 12 10 15 10 9"/></svg>`,
  flag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  branch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
  dollar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM17 17h4v4h-4z"/></svg>`,
  rss: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>`,
  msg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  dl: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  id: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/></svg>`,
  bus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><circle cx="15" cy="18" r="2"/></svg>`,
  bed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/></svg>`,
  award: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
};

let branch = "main";
let ledgerFilter = "All";
let query = "";
let currentView = "dashboard";
let activeMenuGroup = "Dashboard";
let activeSubLabel = "School (Admin)";

function renderSidebar() {
  const nav = document.getElementById("sidebarNav");
  const enabled = (title) => (window.isSystemModuleEnabled ? window.isSystemModuleEnabled(title) : true);
  nav.innerHTML = ADMIN_MENU.filter((g) => enabled(g.title)).map((g) => {
    const ic = ICONS[g.icon] || ICONS.default;
    const isGroupActive = g.title === activeMenuGroup;
    const links = g.items
      .map((item) => {
        const label = typeof item === "string" ? item : item.label;
        const isSubActive = isGroupActive && label === activeSubLabel;
        if (typeof item === "string") return `<a href="#" class="${isSubActive ? "sub-active" : ""}" data-soon="${g.title} → ${item}">${item}</a>`;
        const attr = item.view ? `data-view-link="${item.view}"` : item.soon ? `data-soon="${item.soon}"` : "";
        return `<a href="#" class="${isSubActive ? "sub-active" : ""}" ${attr}>${item.label}</a>`;
      })
      .join("");
    return `
      <div class="nav-group ${g.open || isGroupActive ? "open" : ""}" data-group="${g.title}">
        <button class="nav-btn ${isGroupActive ? "active" : ""}" type="button" data-toggle title="${g.title}">
          <span class="nav-btn-left">${ic}<span>${g.title}</span></span>
          <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <div class="nav-sub"><div class="nav-sub-inner">${links}</div></div>
      </div>`;
  }).join("");
}

function ensureChartTooltip() {
  let tip = document.getElementById("csChartTip");
  if (!tip) {
    tip = document.createElement("div");
    tip.id = "csChartTip";
    tip.style.cssText = "position:fixed;z-index:9999;pointer-events:none;display:none;padding:7px 11px;border-radius:8px;background:#0f172a;color:#f8fafc;font-size:12.5px;font-weight:600;box-shadow:0 8px 24px rgba(15,23,42,.25);white-space:nowrap;border:1px solid rgba(255,255,255,.12);";
    document.body.appendChild(tip);
    document.addEventListener("mousemove", (e) => {
      const el = e.target?.closest?.("[data-chart-tip]");
      if (!el) { tip.style.display = "none"; return; }
      tip.textContent = el.dataset.chartTip;
      tip.style.display = "block";
      tip.style.left = `${Math.min(window.innerWidth - tip.offsetWidth - 12, e.clientX + 12)}px`;
      tip.style.top = `${Math.max(12, e.clientY - tip.offsetHeight - 10)}px`;
    });
  }
}

function renderBarSvg(points) {
  ensureChartTooltip();
  const w = 640, h = 210, padL = 46, padB = 28, padT = 14;
  const plotH = h - padB - padT;
  const rawMax = Math.max(10, ...points.flatMap((p) => [Number(p.fee || 0), Number(p.exp || 0)]));
  const maxV = Math.ceil(rawMax / 10) * 10;
  const step = (w - padL - 20) / Math.max(1, points.length);

  let grid = "";
  [0, 0.25, 0.5, 0.75, 1].forEach((ratio) => {
    const val = Math.round(maxV * ratio);
    const y = padT + plotH - ratio * plotH;
    grid += `<line x1="${padL}" y1="${y}" x2="${w - 10}" y2="${y}" stroke="var(--border)" stroke-dasharray="4 4"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="13" font-weight="600" fill="var(--ink-muted)">$${val}k</text>`;
  });

  let bars = "";
  points.forEach((p, i) => {
    const fee = Number(p.fee || 0);
    const exp = Number(p.exp || 0);
    const x = padL + i * step + step * 0.22;
    const fh = Math.max(2, (fee / maxV) * plotH);
    const eh = Math.max(2, (exp / maxV) * plotH);
    bars += `<rect x="${x}" y="${padT + plotH - fh}" width="18" height="${fh}" rx="4" fill="var(--brand)" style="cursor:pointer" data-chart-tip="${p.m} • Fees Collected: $${fee.toFixed(1)}k"/>`;
    bars += `<rect x="${x + 22}" y="${padT + plotH - eh}" width="18" height="${eh}" rx="4" fill="var(--orange)" style="cursor:pointer" data-chart-tip="${p.m} • Expense: $${exp.toFixed(1)}k"/>`;
    bars += `<text x="${x + 20}" y="${h - 6}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink-muted)">${p.m}</text>`;
  });

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="210">${grid}${bars}</svg>`;
}

function renderAreaSvg(points) {
  ensureChartTooltip();
  const w = 640, h = 195, padL = 46, padB = 26, padT = 14;
  const plotW = w - padL - 20, plotH = h - padB - padT;
  const rawMax = Math.max(10, ...points.map((p) => Number(p.fee || 0)));
  const maxV = Math.ceil(rawMax / 10) * 10;
  const step = plotW / Math.max(1, points.length - 1);

  let grid = "";
  [0, 0.33, 0.66, 1].forEach((ratio) => {
    const val = Math.round(maxV * ratio);
    const y = padT + plotH - ratio * plotH;
    grid += `<line x1="${padL}" y1="${y}" x2="${w - 10}" y2="${y}" stroke="var(--border)" stroke-dasharray="4 4"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="13" font-weight="600" fill="var(--ink-muted)">$${val}k</text>`;
  });

  const coords = points.map((p, i) => ({
    x: padL + i * step,
    y: padT + plotH - (Number(p.fee || 0) / maxV) * plotH,
    m: p.m,
    fee: Number(p.fee || 0),
  }));

  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const area = `${line} L ${coords[coords.length - 1].x} ${padT + plotH} L ${coords[0].x} ${padT + plotH} Z`;
  const dots = coords.map((c) => `
    <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="var(--brand)" stroke="var(--surface)" stroke-width="2"/>
    <circle cx="${c.x}" cy="${c.y}" r="14" fill="transparent" style="cursor:pointer" data-chart-tip="${c.m} • Session Fee Trend: $${c.fee.toFixed(1)}k"/>
    <text x="${c.x}" y="${h - 6}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink-muted)">${c.m}</text>`).join("");

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="195">
    <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0d9488" stop-opacity="0.28"/><stop offset="100%" stop-color="#0d9488" stop-opacity="0.01"/></linearGradient></defs>
    ${grid}<path d="${area}" fill="url(#areaGrad)"/><path d="${line}" fill="none" stroke="var(--brand)" stroke-width="2.5"/>${dots}
  </svg>`;
}

function renderDonut(containerId, legendId, slices, totalLabel) {
  ensureChartTooltip();
  const total = slices.reduce((s, x) => s + Number(x.val || 0), 0);
  const r = 54, cx = 70, cy = 70, circ = 2 * Math.PI * r;
  let offset = 0;

  const circles = total > 0
    ? slices
        .map((s) => {
          const val = Number(s.val || 0);
          const len = (val / total) * circ;
          const pct = ((val / total) * 100).toFixed(1);
          const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${len} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" style="cursor:pointer" data-chart-tip="${s.label}: $${val.toLocaleString()} (${pct}%)"/>`;
          offset += len;
          return el;
        })
        .join("")
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="18" data-chart-tip="No ${totalLabel.toLowerCase()} data yet"/>`;

  document.getElementById(containerId).innerHTML = `
    <svg width="140" height="140" viewBox="0 0 140 140" style="flex-shrink:0">
      ${circles}
      <text x="70" y="65" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--ink-muted)">${totalLabel}</text>
      <text x="70" y="85" text-anchor="middle" font-size="16" font-weight="800" fill="var(--ink)">$${(total / 1000).toFixed(1)}k</text>
    </svg>`;

  document.getElementById(legendId).innerHTML = slices
    .map(
      (s) => `
      <div class="donut-item">
        <span><span class="dot" style="background:${s.color}"></span>${s.label}</span>
        <strong class="num">$${s.val.toLocaleString()}</strong>
      </div>`
    )
    .join("");
}

function renderDashboard() {
  const d = BRANCH_DATA[branch];

  document.getElementById("kpiGrid6").innerHTML = d.kpis
    .map(
      (k) => `
      <div class="kpi-card ${k.tint}">
        <div class="kpi-top">
          <div class="kpi-icon ${k.ic}">${ICONS[k.icon]}</div>
          <div class="kpi-title">${k.title}</div>
        </div>
        <div class="kpi-number num">${k.value}</div>
        <div class="kpi-meta ${k.tone}">${k.delta}</div>
      </div>`
    )
    .join("");

  document.getElementById("ratioStrip").innerHTML = d.ratios
    .map(
      (r) => `
      <div class="ratio-card">
        <div class="ratio-head"><span>${r.label}</span><span class="num">${r.val}</span></div>
        <div class="ratio-track"><div class="ratio-fill" style="width:${r.pct}%;background:${r.color}"></div></div>
      </div>`
    )
    .join("");

  const a = d.attendance;
  document.getElementById("segPresent").style.width = `${a.present}%`;
  document.getElementById("segAbsent").style.width = `${a.absent}%`;
  document.getElementById("segLate").style.width = `${a.late}%`;
  document.getElementById("segHalf").style.width = `${a.half}%`;
  document.getElementById("valPresent").textContent = `${a.present}%`;
  document.getElementById("valAbsent").textContent = `${a.absent}%`;
  document.getElementById("valLate").textContent = `${a.late}%`;
  document.getElementById("valHalf").textContent = `${a.half}%`;
  document.getElementById("attSubtitle").textContent = `${a.presentCount} students present today`;
  document.getElementById("onlineTop").textContent = `${a.usersOnline} users • ${a.staffOnline.split("/")[0].trim()} staff online`;
  document.getElementById("onlineBottom").innerHTML = `<span>Users Online: <strong>${a.usersOnline}</strong></span><span>Staff Active: <strong>${a.staffOnline}</strong></span>`;

  document.getElementById("barChartBox").innerHTML = renderBarSvg(d.monthlyBars);
  document.getElementById("areaChartBox").innerHTML = renderAreaSvg(d.monthlyBars);
  renderDonut("incomeDonutSvg", "incomeDonutLegend", d.incomeSlices, "Income");
  renderDonut("expenseDonutSvg", "expenseDonutLegend", d.expenseSlices, "Expense");
}

function renderLedger() {
  const rows = LEDGER_ROWS.filter((r) => {
    const okTab = ledgerFilter === "All" || r.status === ledgerFilter;
    const q = query.toLowerCase();
    return okTab && (!q || r.id.toLowerCase().includes(q) || r.student.toLowerCase().includes(q) || r.grade.toLowerCase().includes(q));
  });
  const badge = { Paid: "b-paid", Pending: "b-pending", Overdue: "b-overdue" };
  document.getElementById("ledgerBody").innerHTML = rows.length
    ? rows
      .map(
        (r) => `
      <tr>
        <td class="num"><strong>${r.id}</strong></td>
        <td><strong>${r.student}</strong><div class="panel-sub">${r.grade}</div></td>
        <td>${r.type}</td>
        <td class="num"><strong>${r.amount}</strong></td>
        <td><span class="badge ${badge[r.status]}">${r.status}</span></td>
        <td style="text-align:right"><button class="btn btn-sm" type="button" data-ledger-collect="${r.studentId || ""}">${r.status === "Paid" ? "Receipt" : "Collect"}</button></td>
      </tr>`
      )
      .join("")
    : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted)">No matching records</td></tr>`;
  document.querySelectorAll("[data-ledger-collect]").forEach((btn) =>
    btn.addEventListener("click", () => {
      switchView("collect-fees");
    })
  );
}

function renderCalendar(holidays = [], events = []) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const lbl = document.getElementById("miniCalMonthLabel");
  if (lbl) lbl.textContent = now.toLocaleString("en-US", { month: "long", year: "numeric" });

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const pad = (n) => String(n).padStart(2, "0");

  const eventDays = new Set();
  const upcoming = [];
  holidays.forEach((h) => {
    const f = String(h.from_date || "").slice(0, 10);
    const t = String(h.to_date || "").slice(0, 10);
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${pad(month + 1)}-${pad(d)}`;
      if (ds >= f && ds <= t) eventDays.add(d);
    }
    upcoming.push({ date: f, title: h.description });
  });
  events.forEach((ev) => {
    const s = String(ev.start_at || "").slice(0, 10);
    const e = String(ev.end_at || "").slice(0, 10);
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${pad(month + 1)}-${pad(d)}`;
      if (ds >= s && ds <= e) eventDays.add(d);
    }
    upcoming.push({ date: s, title: ev.title });
  });

  const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  let html = days.map((d) => `<div class="cal-dow">${d}</div>`).join("");
  for (let i = firstDow - 1; i >= 0; i--) {
    html += `<div class="cal-day muted">${prevMonthDays - i}</div>`;
  }
  for (let i = 1; i <= daysInMonth; i++) {
    const cls = i === today ? "today" : eventDays.has(i) ? "event" : "";
    html += `<div class="cal-day ${cls}" style="cursor:pointer;" data-view-link="calendar-todo">${i}</div>`;
  }
  document.getElementById("miniCal").innerHTML = html;

  const evBox = document.getElementById("miniCalEvents");
  if (evBox) {
    upcoming.sort((a, b) => a.date.localeCompare(b.date));
    evBox.innerHTML = upcoming.length
      ? upcoming.slice(0, 3).map((u) => `<div><strong>${u.date}:</strong> ${u.title}</div>`).join("")
      : `<div style="color:var(--ink-muted);">No upcoming events this month.</div>`;
  }
}

function renderQuickLinks() {
  const enabled = (title) => (window.isSystemModuleEnabled ? window.isSystemModuleEnabled(title) : true);
  document.getElementById("megaGrid").innerHTML = ADMIN_MENU.filter((g) => g.title !== "Dashboard" && enabled(g.title))
    .map(
      (g) => `
    <div class="mega-col">
      <h4>${g.title}</h4>
      ${g.items
          .map((item) =>
            typeof item === "string"
              ? `<a href="#" data-soon="${g.title} → ${item}">${item}</a>`
              : `<a href="#" ${item.view ? `data-view-link="${item.view}"` : `data-soon="${item.soon}"`}>${item.label}</a>`
          )
          .join("")}
    </div>`
    )
    .join("");
}

function switchView(viewName) {
  currentView = viewName;
  const titles = {
    dashboard: "Admin Dashboard",
    roles: "Roles & Permissions",
    modules: "Modules",
    "student-details": "Student Details",
    "student-admission": "Student Admission",
    "disabled-students": "Disabled Students",
    "student-categories": "Student Categories",
    "student-house": "Student House",
    "online-admission": "Online Admission",
    "multi-class": "Multi Class Student",
    "bulk-delete": "Bulk Delete",
    "disable-reason": "Disable Reason",
    "add-income": "Add Income",
    "search-income": "Search Income",
    "income-head": "Income Head",
    "add-expense": "Add Expense",
    "search-expense": "Search Expense",
    "expense-head": "Expense Head",
    "general-setting": "General Setting",
    "session-setting": "Session Setting",
    "notification-setting": "Notification Setting",
    "whatsapp-messaging": "Whatsapp Messaging",
    "admin-profile": "Staff Profile",
    "change-password": "Change Password",
  };
  document.title = `${titles[viewName] || "Admin Dashboard"} — ${SCHOOL_CONFIG.name}`;
  const owner = ADMIN_MENU.find((g) => g.items.some((i) => typeof i === "object" && i.view === viewName));
  if (owner) {
    activeMenuGroup = owner.title;
    const item = owner.items.find((i) => typeof i === "object" && i.view === viewName);
    activeSubLabel = item ? item.label : "";
  }
  [
    "dashboard",
    "roles",
    "modules",
    "student-details",
    "student-admission",
    "disabled-students",
    "student-categories",
    "student-house",
    "online-admission",
    "multi-class",
    "bulk-delete",
    "disable-reason",
    "collect-fees",
    "offline-payments",
    "search-fees-payment",
    "search-due-fees",
    "fees-master",
    "quick-fees",
    "fees-group",
    "fees-type",
    "fees-discount",
    "fees-carry-forward",
    "fees-reminder",
    "add-income",
    "search-income",
    "income-head",
    "add-expense",
    "search-expense",
    "expense-head",
    "general-setting",
    "session-setting",
    "notification-setting",
    "whatsapp-messaging",
    "admin-profile",
    "change-password",
    "admission-enquiry",
    "visitor-book",
    "phone-call-log",
    "postal-dispatch",
    "postal-receive",
    "complain",
    "setup-front-office",
    "student-attendance",
    "approve-leave",
    "attendance-by-date",
    "class-timetable",
    "teachers-timetable",
    "assign-class-teacher",
    "promote-students",
    "subject-group",
    "subjects",
    "class",
    "sections",
    "staff-directory",
    "staff-attendance",
    "payroll",
    "approve-leave-request",
    "apply-leave",
    "leave-type",
    "teachers-rating",
    "department",
    "designation",
    "disabled-staff",
    "exam-group",
    "exam-schedule",
    "exam-result",
    "design-admit-card",
    "print-admit-card",
    "design-marksheet",
    "print-marksheet",
    "marks-grade",
    "marks-division",
    "notice-board",
    "send-email",
    "send-sms",
    "email-sms-log",
    "schedule-email-sms-log",
    "login-credentials-send",
    "email-template",
    "sms-template",
    "sms-setting",
    "email-setting",
    "copy-old-lessons",
    "manage-lesson-plan",
    "manage-syllabus-status",
    "lesson",
    "topic",
    "calendar-todo",
    "annual-calendar",
    "holiday-type",
    "add-homework",
    "daily-assignment",
    "upload-content",
    "content-share-list",
    "video-tutorial",
    "content-type",
    "book-list",
    "issue-return",
    "add-student",
    "add-staff-member",
    "issue-item",
    "add-item-stock",
    "add-item",
    "item-category",
    "item-store",
    "item-supplier",
    "hostel-rooms",
    "room-type",
    "hostel",
  ].forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.hidden = v !== viewName;
  });
  renderSidebar();
  if (["roles", "modules"].includes(viewName) && window.renderSettingsView) {
    window.renderSettingsView(viewName);
  } else if (viewName === "general-setting" && window.renderGeneralSettingView) {
    window.renderGeneralSettingView();
  } else if (["session-setting", "notification-setting", "whatsapp-messaging", "sms-setting", "email-setting"].includes(viewName) && window.renderSystemSettingsView) {
    window.renderSystemSettingsView(viewName);
  } else if (["collect-fees", "offline-payments", "search-fees-payment", "search-due-fees", "fees-master", "quick-fees", "fees-group", "fees-type", "fees-discount", "fees-carry-forward", "fees-reminder"].includes(viewName) && window.renderFeesView) {
    window.renderFeesView(viewName);
  } else if (["add-income", "search-income", "income-head", "add-expense", "search-expense", "expense-head"].includes(viewName) && window.renderFinanceView) {
    window.renderFinanceView(viewName);
  } else if (viewName === "admin-profile" && window.renderAdminProfileView) {
    window.renderAdminProfileView();
  } else if (viewName === "change-password" && window.renderChangePasswordView) {
    window.renderChangePasswordView();
  } else if (["admission-enquiry", "visitor-book", "phone-call-log", "postal-dispatch", "postal-receive", "complain", "setup-front-office"].includes(viewName) && window.renderFrontOfficeView) {
    window.renderFrontOfficeView(viewName);
  } else if (["student-attendance", "approve-leave", "attendance-by-date"].includes(viewName) && window.renderAttendanceView) {
    window.renderAttendanceView(viewName);
  } else if (["class-timetable", "teachers-timetable", "assign-class-teacher", "promote-students", "subject-group", "subjects", "class", "sections"].includes(viewName) && window.renderAcademicsView) {
    window.renderAcademicsView(viewName);
  } else if (["staff-directory", "staff-attendance", "payroll", "approve-leave-request", "apply-leave", "leave-type", "teachers-rating", "department", "designation", "disabled-staff"].includes(viewName) && window.renderHrView) {
    window.renderHrView(viewName);
  } else if (["exam-group", "exam-schedule", "exam-result", "design-admit-card", "print-admit-card", "design-marksheet", "print-marksheet", "marks-grade", "marks-division"].includes(viewName) && window.renderExaminationsView) {
    window.renderExaminationsView(viewName);
  } else if (["notice-board", "send-email", "send-sms", "email-sms-log", "schedule-email-sms-log", "login-credentials-send", "email-template", "sms-template"].includes(viewName) && window.renderCommunicateView) {
    window.renderCommunicateView(viewName);
  } else if (["copy-old-lessons", "manage-lesson-plan", "manage-syllabus-status", "lesson", "topic"].includes(viewName) && window.renderLessonPlanView) {
    window.renderLessonPlanView(viewName);
  } else if (["calendar-todo", "annual-calendar", "holiday-type"].includes(viewName) && window.renderCalendarModuleView) {
    window.renderCalendarModuleView(viewName);
  } else if (["add-homework", "daily-assignment"].includes(viewName) && window.renderHomeworkView) {
    window.renderHomeworkView(viewName);
  } else if (["upload-content", "content-share-list", "video-tutorial", "content-type"].includes(viewName) && window.renderDownloadCenterView) {
    window.renderDownloadCenterView(viewName);
  } else if (["book-list", "issue-return", "add-student", "add-staff-member"].includes(viewName) && window.renderLibraryView) {
    window.renderLibraryView(viewName);
  } else if (["issue-item", "add-item-stock", "add-item", "item-category", "item-store", "item-supplier"].includes(viewName) && window.renderInventoryView) {
    window.renderInventoryView(viewName);
  } else if (["hostel-rooms", "room-type", "hostel"].includes(viewName) && window.renderHostelView) {
    window.renderHostelView(viewName);
  } else if (viewName === "dashboard") {
    if (window.refreshDashboard) window.refreshDashboard();
  } else if (viewName !== "dashboard" && window.renderStudentView) {
    window.renderStudentView(viewName);
  }
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const CS_ICONS = {
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  del: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>`,
  view: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
};

window.csActionBtn = function (type, tip, attrs = "") {
  const cls = type === "del" ? "icon-btn danger" : "icon-btn";
  return `<button class="${cls}" type="button" data-tip="${tip}" ${attrs}>${CS_ICONS[type] || ""}</button>`;
};

window.csCloseModal = function () {
  document.getElementById("csSharedModalBackdrop")?.remove();
};

window.csOpenModal = function (title, bodyHtml, wide = false) {
  window.csCloseModal();
  const wrap = document.createElement("div");
  wrap.className = "modal-backdrop";
  wrap.id = "csSharedModalBackdrop";
  wrap.innerHTML = `
    <div class="modal-card" style="max-width:${wide ? "820px" : "580px"};width:95vw;max-height:88vh;display:flex;flex-direction:column;">
      <div class="panel-head" style="border-bottom:1px solid var(--border);flex-shrink:0;">
        <div class="panel-title">${String(title ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
        <button class="btn btn-sm" type="button" id="csCloseModalBtn">Close</button>
      </div>
      <div class="panel-body" style="overflow-y:auto;">${bodyHtml}</div>
    </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("#csCloseModalBtn").onclick = window.csCloseModal;
  wrap.onclick = (e) => { if (e.target === wrap) window.csCloseModal(); };
  return wrap;
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__t);
  window.__t = setTimeout(() => el.classList.remove("show"), 2200);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("brandName").textContent = SCHOOL_CONFIG.name;
  document.getElementById("brandLogo").textContent = SCHOOL_CONFIG.shortCode;
  document.getElementById("adminName").textContent = SCHOOL_CONFIG.adminName;
  document.getElementById("adminRole").textContent = SCHOOL_CONFIG.adminRole;

  renderSidebar();
  renderDashboard();
  renderLedger();
  renderCalendar();
  renderQuickLinks();

  document.getElementById("sidebarNav").addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-toggle]");
    if (toggle) {
      const group = toggle.closest(".nav-group");
      activeMenuGroup = group.dataset.group;
      activeSubLabel = "";
      document.querySelectorAll("#sidebarNav .nav-btn.active").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll("#sidebarNav .nav-sub a.sub-active").forEach((a) => a.classList.remove("sub-active"));
      toggle.classList.add("active");
      if (document.body.classList.contains("sidebar-mini")) {
        document.body.classList.remove("sidebar-mini");
        group.classList.add("open");
      } else {
        group.classList.toggle("open");
      }
      return;
    }
    const subLink = e.target.closest(".nav-sub a");
    if (subLink) {
      const group = subLink.closest(".nav-group");
      activeMenuGroup = group.dataset.group;
      activeSubLabel = subLink.textContent.trim();
      document.querySelectorAll("#sidebarNav .nav-btn.active").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll("#sidebarNav .nav-sub a.sub-active").forEach((a) => a.classList.remove("sub-active"));
      subLink.classList.add("sub-active");
      group.querySelector(".nav-btn")?.classList.add("active");
    }
  });

  document.getElementById("sidebarCollapseBtn").addEventListener("click", () => {
    document.body.classList.toggle("sidebar-mini");
  });

  const mega = document.getElementById("megaModal");
  document.getElementById("openQuickLinks").addEventListener("click", () => mega.classList.add("open"));
  document.getElementById("closeQuickLinks").addEventListener("click", () => mega.classList.remove("open"));
  mega.addEventListener("click", (e) => {
    if (e.target === mega) mega.classList.remove("open");
  });

  document.getElementById("branchSelect").addEventListener("change", (e) => {
    branch = e.target.value;
    renderDashboard();
    showToast(`Switched to ${BRANCH_DATA[branch].label}`);
  });

  document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("themeBtn").addEventListener("click", () => {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute("data-theme", dark ? "light" : "dark");
    document.getElementById("themeBtn").textContent = dark ? "Dark" : "Light";
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    query = e.target.value.trim();
    renderLedger();
  });

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      ledgerFilter = b.dataset.filter;
      renderLedger();
    });
  });

  document.body.addEventListener("click", (e) => {
    const viewLink = e.target.closest("[data-view-link]");
    if (viewLink) {
      e.preventDefault();
      mega.classList.remove("open");
      switchView(viewLink.dataset.viewLink);
      return;
    }
    const soon = e.target.closest("[data-soon]");
    if (soon) {
      e.preventDefault();
      mega.classList.remove("open");
      showToast(`${soon.dataset.soon} — next module to build`);
    }
  });
});
