// System Setting Views (Session Setting, Notification Setting, Whatsapp Messaging)

const SS_NOTIF_EVENTS = [
  {
    id: 1,
    event: "Online Admission Fees Submission",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_admission_fees_submission",
    template: "Dear {{firstname}} {{lastname}} your online admission form is Submitted successfully and the payment of {{paid_amount}} has received successfully on date {{date}}. Your Reference number is {{reference_no}}. Please remember your reference number for further process.",
    vars: "{{firstname}} {{lastname}} {{date}} {{paid_amount}} {{reference_no}}",
  },
  {
    id: 2,
    event: "Behaviour Incident Assigned",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "behaviour_incident_assigned",
    template: "A new {{incident_title}} behaviour incident with {{incident_point}} point is assigned on you {{student_name}} ({{class}} {{section}} {{admission_no}}).",
    vars: "{{incident_title}} {{incident_point}} {{student_name}} {{class}} {{section}} {{admission_no}} {{mobileno}} {{email}} {{guardian_phone}} {{guardian_email}}",
  },
  {
    id: 3,
    event: "CBSE Exam Result",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "cbse_exam_result",
    template: "Dear {{student_name}} ({{roll_no}}), your {{exam}} result has been published.",
    vars: "{{student_name}} {{roll_no}} {{exam}}",
  },
  {
    id: 4,
    event: "CBSE Exam Marksheet Pdf",
    displayDest: { email: true, sms: false, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "cbse_exam_marksheet_pdf",
    template: "Dear {{student_name}} ({{admission_no}}) {{class}} Section {{section}}. We have mailed you the marksheet with Roll no ({{roll_no}}).",
    vars: "{{student_name}} {{admission_no}} {{class}} {{section}} {{roll_no}}",
  },
  {
    id: 5,
    event: "Online Course Guest User Sign Up",
    displayDest: { email: true, sms: false, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: false, staff: false },
    rec: { student: true, guardian: false, staff: false },
    smsId: "",
    waId: "",
    subject: "online_course_guest_user_sign_up",
    template: "Dear {{guest_user_name}} you have successfully sign up with Email: {{email}} Url: {{url}}.",
    vars: "{{guest_user_name}} {{email}} {{url}}",
  },
  {
    id: 6,
    event: "Online Course Purchase For Guest User",
    displayDest: { email: true, sms: true, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: false, staff: false },
    rec: { student: true, guardian: false, staff: false },
    smsId: "",
    waId: "",
    subject: "online_course_purchase_for_guest_user",
    template: "Thanks for purchasing course {{title}} discount {{discount}} amount {{price}} purchase date {{purchase_date}}.",
    vars: "{{title}} {{discount}} {{price}} {{purchase_date}}",
  },
  {
    id: 7,
    event: "Email PDF Exam Marksheet",
    displayDest: { email: true, sms: false, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "email_pdf_exam_marksheet",
    template: "Dear {{student_name}} ({{admission_no}}) {{class}} Section {{section}}. We have mailed you the marksheet of Exam {{exam}} Roll no ({{roll_no}}).",
    vars: "{{student_name}} {{admission_no}} {{class}} {{section}} {{exam}} {{roll_no}}",
  },
  {
    id: 8,
    event: "Student Apply Leave",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: true, staff: true },
    rec: { student: false, guardian: true, staff: true },
    smsId: "",
    waId: "",
    subject: "student_apply_leave",
    template: "My Name is {{student_name}} Class {{class}} section {{section}}. I have to apply leave on {{apply_date}} and from {{from_date}} to {{to_date}}. {{message}} please provide.",
    vars: "{{student_name}} {{class}} {{section}} {{apply_date}} {{from_date}} {{to_date}} {{message}}",
  },
  {
    id: 9,
    event: "Online Admission Fees Processing",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_admission_fees_processing",
    template: "Dear {{firstname}} {{lastname}} your online admission form is Submitted successfully and the payment of {{paid_amount}} has processing on date {{date}}. Your Reference number is {{reference_no}} and your transaction id {{transaction_id}}. Please remember your reference number for further process.",
    vars: "{{firstname}} {{lastname}} {{paid_amount}} {{date}} {{reference_no}} {{transaction_id}}",
  },
  {
    id: 10,
    event: "Fee Processing",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "fee_processing",
    template: "Dear parents, we have received Fees Amount {{fee_amount}} for {{student_name}} by Your School Name ({{class}} {{section}}) {{email}} {{contact_no}} {{fee_amount}}.",
    vars: "{{fee_amount}} {{student_name}} {{class}} {{section}} {{email}} {{contact_no}} {{transaction_id}}",
  },
  {
    id: 11,
    event: "Staff Login Credential",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "staff_login_credential",
    template: "Hello {{first_name}} {{last_name}} your login details for Url: {{url}} Username: {{username}} Password: {{password}} Employee ID: {{employee_id}}.",
    vars: "{{first_name}} {{last_name}} {{url}} {{username}} {{password}} {{employee_id}}",
  },
  {
    id: 12,
    event: "Student Login Credential",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "student_login_credential",
    template: "Hello {{display_name}} your login details for Url: {{url}} Username: {{username}} Password: {{password}} Admission No: {{admission_no}}.",
    vars: "{{display_name}} {{url}} {{username}} {{password}} {{admission_no}}",
  },
  {
    id: 13,
    event: "Online Course Purchase",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_course_purchase",
    template: "Thanks for purchasing course {{title}} amount {{price}} purchase date {{purchase_date}} class {{class}} section {{section}} and assign for {{assign_teacher}}.",
    vars: "{{title}} {{price}} {{purchase_date}} {{class}} {{section}} {{assign_teacher}}",
  },
  {
    id: 14,
    event: "Online Course Publish",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_course_publish",
    template: "Dear student, a new online course {{title}} and price {{price}} with discount {{discount}} for {{class}} ({{section}}) vs {{paid_free}} now available and assign to {{assign_teacher}}.",
    vars: "{{title}} {{price}} {{discount}} {{class}} {{section}} {{paid_free}} {{assign_teacher}}",
  },
  {
    id: 15,
    event: "Student Admission",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "student_admission",
    template: "Dear {{student_name}} your admission is confirm in Class: {{class}} Section: {{section}} for Session: {{current_session_name}}.",
    vars: "{{student_name}} {{class}} {{section}} {{admission_no}} {{roll_no}} {{admission_date}} {{mobileno}} {{email}} {{dob}} {{guardian_name}} {{guardian_phone}} {{father_name}} {{mother_name}} {{current_session_name}}",
  },
  {
    id: 16,
    event: "Online Admission Form Submission",
    displayDest: { email: true, sms: true, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_admission_form_submission",
    template: "Dear {{firstname}} {{lastname}} your online admission form is Submitted successfully on date {{date}}. Your Reference number is {{reference_no}}. Please remember your reference number for further process.",
    vars: "{{firstname}} {{lastname}} {{date}} {{reference_no}}",
  },
  {
    id: 17,
    event: "Forgot Password",
    displayDest: { email: true, sms: false, app: false, whatsapp: false },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: true },
    rec: { student: true, guardian: true, staff: true },
    smsId: "",
    waId: "",
    subject: "forgot_password",
    template: "Dear {{name}}, Recently a request was submitted to reset password for your account. If you didn't make the request, just ignore this email. Otherwise you can reset your password using this link {{resetPassLink}}.",
    vars: "{{name}} {{resetPassLink}} {{username}} {{school_name}}",
  },
  {
    id: 18,
    event: "Exam Result",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "exam_result",
    template: "Dear {{student_name}} - {{exam_roll_no}}, your {{exam}} result has been published. {{exam_marksheet_url}}",
    vars: "{{student_name}} {{exam_roll_no}} {{exam}} {{exam_marksheet_url}}",
  },
  {
    id: 19,
    event: "Fee Submission",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "fee_submission",
    template: "Dear parents, we have received Fees Amount {{fee_amount}} for {{student_name}} by Your School Name {{class}} {{section}} {{fee_group_name}} {{type}} {{invoice_id}}.",
    vars: "{{student_name}} {{class}} {{section}} {{fine_amount}} {{fee_group_name}} {{type}} {{code}} {{invoice_id}} {{sub_invoice_id}} {{due_date}} {{amount}} {{fee_amount}} {{fee_receipt_url}}",
  },
  {
    id: 20,
    event: "Student Absent Attendance",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "student_absent_attendance",
    template: "Absent Notice: {{student_name}} was absent on date {{date}} in period {{subject_name}} {{subject_code}} {{subject_type}} from Your School Name.",
    vars: "{{student_name}} {{mobileno}} {{email}} {{father_name}} {{guardian_name}} {{guardian_phone}} {{date}} {{current_session_name}} {{subject_name}} {{subject_code}} {{subject_type}}",
  },
  {
    id: 21,
    event: "Homework",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "homework",
    template: "New Homework has been created for {{student_name}} at {{homework_date}} for the class {{class}} {{section}} {{subject}}. Kindly submit your homework before {{submit_date}}. Thank you.",
    vars: "{{homework_date}} {{submit_date}} {{class}} {{section}} {{subject}} {{student_name}} {{admission_no}}",
  },
  {
    id: 22,
    event: "Fees Reminder",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "fees_reminder",
    template: "Dear parents, please pay fee amount {{due_amount}} of {{fee_type}} before {{due_date}} for {{student_name}} from {{school_name}} (ignore if you already paid).",
    vars: "{{fee_type}} {{fee_code}} {{due_date}} {{student_name}} {{school_name}} {{fee_amount}} {{due_amount}} {{deposit_amount}}",
  },
  {
    id: 23,
    event: "Zoom Live Meetings Start",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "zoom_live_meetings_start",
    template: "Dear {{name}}, your live meeting {{title}} has been started for the duration of {{duration}} minute.",
    vars: "{{name}} {{title}} {{duration}}",
  },
  {
    id: 24,
    event: "Online Examination Publish Exam",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_examination_publish_exam",
    template: "A new exam {{exam_title}} has been created for duration {{time_duration}} min, which will be available from {{exam_from}} to {{exam_to}}.",
    vars: "{{exam_title}} {{time_duration}} {{exam_from}} {{exam_to}}",
  },
  {
    id: 25,
    event: "Online Examination Publish Result",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "online_examination_publish_result",
    template: "Exam {{exam_title}} result has been declared which was conducted between {{exam_from}} to {{exam_to}}. For more details, please check your student portal.",
    vars: "{{exam_title}} {{exam_from}} {{exam_to}}",
  },
  {
    id: 26,
    event: "Zoom Live Classes",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "zoom_live_classes",
    template: "Dear student, your live class {{title}} has been scheduled on {{date}} for the duration of {{duration}} minute, please do not share the link to any body.",
    vars: "{{title}} {{date}} {{duration}}",
  },
  {
    id: 27,
    event: "Zoom Live Meetings",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "zoom_live_meetings",
    template: "Dear staff, your live meeting {{title}} has been scheduled on {{date}} for the duration of {{duration}} minute, please do not share the link to any body.",
    vars: "{{title}} {{date}} {{duration}}",
  },
  {
    id: 28,
    event: "Gmeet Live Meeting",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "gmeet_live_meeting",
    template: "Dear staff, your live meeting {{title}} has been scheduled on {{date}} for the duration of {{duration}} minute, please do not share the link to any body.",
    vars: "{{title}} {{date}} {{duration}}",
  },
  {
    id: 29,
    event: "Gmeet Live Classes",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "gmeet_live_classes",
    template: "Dear student, your live class {{title}} has been scheduled on {{date}} for the duration of {{duration}} minute, please do not share the link to any body.",
    vars: "{{title}} {{date}} {{duration}}",
  },
  {
    id: 30,
    event: "Gmeet Live Meeting Start",
    displayDest: { email: true, sms: true, app: false, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "gmeet_live_meeting_start",
    template: "Dear {{name}}, your live meeting {{title}} has been started for the duration of {{duration}} minute.",
    vars: "{{name}} {{title}} {{duration}}",
  },
  {
    id: 31,
    event: "Gmeet Live Classes Start",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "gmeet_live_classes_start",
    template: "Dear student, your live class {{title}} has been started for the duration of {{duration}} minute.",
    vars: "{{title}} {{duration}}",
  },
  {
    id: 32,
    event: "Zoom Live Classes Start",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "zoom_live_classes_start",
    template: "Dear student, your live class {{title}} has been started for the duration of {{duration}} minute.",
    vars: "{{title}} {{duration}}",
  },
  {
    id: 33,
    event: "Student Present Attendance",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "student_present_attendance",
    template: "Present Notice: {{student_name}} ({{admission_no}}) was present on date {{date}} at {{in_time}} in period {{subject_name}}.",
    vars: "{{student_name}} {{admission_no}} {{date}} {{in_time}} {{subject_name}} {{subject_code}} {{subject_type}} {{mobileno}} {{email}} {{guardian_name}} {{guardian_phone}}",
  },
  {
    id: 34,
    event: "Homework Evaluation",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: true, guardian: true, staff: false },
    rec: { student: true, guardian: true, staff: false },
    smsId: "",
    waId: "",
    subject: "homework_evaluation",
    template: "Homework Evaluation: Assign Date {{homework_date}}, Last Submit Date {{submit_date}}, Student {{student_name}} ({{admission_no}}) Class {{class}} Section {{section}} Subject {{subject}} Marks {{marks}}/{{max_marks}} Date {{evaluation_date}}. Thank you.",
    vars: "{{homework_date}} {{submit_date}} {{class}} {{section}} {{subject}} {{student_name}} {{admission_no}} {{max_marks}} {{marks}} {{evaluation_date}}",
  },
  {
    id: 35,
    event: "Staff Present Attendance",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "staff_present_attendance",
    template: "Present Notice: Staff Name {{staff_name}} ({{employee_id}}) is Present on Date: {{date}} at Time: {{in_time}}. Contact: {{contact_no}}, Email: {{email}}.",
    vars: "{{date}} {{in_time}} {{staff_name}} {{employee_id}} {{contact_no}} {{email}}",
  },
  {
    id: 36,
    event: "Staff Absent Attendance",
    displayDest: { email: true, sms: true, app: true, whatsapp: true },
    dest: { email: true, sms: false, app: false, whatsapp: false },
    displayRec: { student: false, guardian: false, staff: true },
    rec: { student: false, guardian: false, staff: true },
    smsId: "",
    waId: "",
    subject: "staff_absent_attendance",
    template: "Absent Notice: Staff Name {{staff_name}} ({{employee_id}}) is Absent on Date: {{date}}. Contact: {{contact_no}}, Email: {{email}}.",
    vars: "{{date}} {{staff_name}} {{employee_id}} {{contact_no}} {{email}}",
  },
];

const systemSettingsState = {
  sessions: [
    "2016-17", "2017-18", "2018-19", "2019-20", "2020-21", "2021-22", "2022-23",
    "2023-24", "2024-25", "2025-26", "2026-27", "2027-28", "2028-29", "2029-30",
  ].map((name, idx) => ({ id: idx + 1, name, active: name === "2026-27" })),

  notifications: SS_NOTIF_EVENTS.map((e) => ({
    ...e,
    dest: { ...e.dest },
    displayDest: { ...e.displayDest },
    rec: { ...e.rec },
    displayRec: { ...e.displayRec },
  })),

  whatsappTab: "meta",
  whatsappConfig: {
    meta: { accessToken: "", phone: "", language: "en", status: "Enabled" },
    twilio: { sid: "", token: "", phone: "", status: "Disabled" },
  },

  emailConfig: {
    email_type: "smtp",
    smtp_email: "",
    smtp_username: "",
    smtp_password: "",
    smtp_server: "",
    smtp_port: "587",
    ssl_tls: "tls",
    smtp_auth: "true",
    aws_email: "",
    access_key: "",
    secret_access_key: "",
    region: "",
  },

  smsTab: "clickatell",
  smsConfig: {
    clickatell: { username: "", password: "", api_key: "", status: "Disabled" },
    twilio: { account_sid: "", auth_token: "", phone: "", status: "Disabled" },
    msg_nineone: { authkey: "", senderid: "", status: "Disabled" },
    text_local: { username: "", password: "", senderid: "", status: "Disabled" },
    smscountry: { username: "", password: "", senderid: "", authkey: "", authtoken: "", status: "Disabled" },
    bulk_sms: { username: "", password: "", status: "Disabled" },
    mobireach: { authkey: "", senderid: "", route_id: "", status: "Disabled" },
    nexmo: { api_key: "", api_secret: "", from: "", status: "Disabled" },
    africastalking: { username: "", api_key: "", short_code: "", status: "Disabled" },
    smseg: { username: "", password: "", senderid: "", sms_type: "sms", status: "Disabled" },
    smsgatewayhub: { authkey: "", senderid: "", entity_id: "", status: "Disabled" },
    custom: { name: "", url: "", status: "Disabled" },
  },
};

function ssEsc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function ssPersistGroup(group, payload) {
  if (typeof csApi !== "function") return;
  try {
    await csApi(`/api/settings/${group}`, {
      method: "PUT",
      body: { payload },
    });
  } catch (err) {
    showToast(err?.message || "Failed to save settings");
  }
}

function ssSyncSessionTopbar() {
  const list = systemSettingsState.sessions;
  const active = list.find((s) => s.active);
  if (active) {
    const cur = document.querySelector(".sidebar-session strong");
    if (cur) cur.textContent = active.name;
  }
  const sel = document.getElementById("sessionSelect");
  if (sel) {
    sel.innerHTML = list
      .map((s) => `<option value="${ssEsc(s.name)}" ${s.active ? "selected" : ""}>Session ${ssEsc(s.name)}</option>`)
      .join("");
  }
}

const SS_EDIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const SS_VIEW_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`;
const SS_DEL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

function renderSessionSettingView() {
  const root = document.getElementById("view-session-setting");
  if (!root) return;
  let editId = null;
  let kw = "";

  const draw = () => {
    const list = systemSettingsState.sessions;
    const editing = editId ? list.find((s) => s.id === editId) : null;
    const rows = list.filter((s) => !kw || s.name.toLowerCase().includes(kw.toLowerCase()));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Session Setting</h1>
          <p class="page-sub">System Setting &rarr; Manage academic sessions and set the active year.</p>
        </div>
      </div>
      <div class="split-grid">
        <div class="panel">
          <div class="panel-head"><div class="panel-title">${editing ? "Edit Session" : "Add Session"}</div></div>
          <div class="panel-body">
            <div style="margin-bottom:16px;">
              <label class="field-label" for="ssName">Session <span class="req">*</span></label>
              <input class="field-input" id="ssName" value="${ssEsc(editing ? editing.name : "")}" placeholder="2030-31" />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              ${editing ? `<button class="btn" id="ssCancel" type="button">Cancel</button>` : ""}
              <button class="btn btn-primary" id="ssSave" type="button">Save</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
            <div class="panel-title">Session List</div>
            <input class="field-input" id="ssSearch" type="search" value="${ssEsc(kw)}" placeholder="Search..." style="width:210px;" />
          </div>
          <div class="panel-body" style="padding-bottom:0;">
            <div style="padding:10px 14px;border-radius:10px;background:rgba(14,165,233,0.1);color:#0369a1;font-size:13.5px;">
              Note: Changing the session name format may cause issues on some pages or features, so it is recommended not to change the session name format.
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Session</th>
                  <th>Status</th>
                  <th style="text-align:right">Action</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length
        ? rows
          .map(
            (s) => `
                  <tr>
                    <td><strong>${ssEsc(s.name)}</strong></td>
                    <td>
                      ${s.active
                ? `<span class="badge b-paid">Active</span>`
                : `<button class="btn btn-sm" type="button" data-ss-activate="${s.id}">Set Active</button>`
              }
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button class="icon-btn" type="button" data-ss-edit="${s.id}" title="Edit">${SS_EDIT_SVG}</button>
                      <button class="icon-btn" type="button" data-ss-del="${s.id}" title="Delete">${SS_DEL_SVG}</button>
                    </td>
                  </tr>`
          )
          .join("")
        : `<tr><td colspan="3" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching sessions</td></tr>`
      }
              </tbody>
            </table>
          </div>
          <div class="panel-body" style="padding:12px 24px;border-top:1px solid var(--border);font-size:13px;color:var(--ink-muted);">
            Showing ${rows.length ? 1 : 0} to ${rows.length} of ${list.length} entries
          </div>
        </div>
      </div>
    `;

    document.getElementById("ssSave").addEventListener("click", async () => {
      const name = document.getElementById("ssName").value.trim();
      if (!name) {
        showToast("Session is required");
        return;
      }
      if (editing) {
        editing.name = name;
        editId = null;
        showToast(`Session "${name}" updated`);
      } else {
        const nextId = Math.max(0, ...list.map((s) => s.id)) + 1;
        list.push({ id: nextId, name, active: false });
        showToast(`Session "${name}" added`);
      }
      ssSyncSessionTopbar();
      await ssPersistGroup("sessions", systemSettingsState.sessions);
      draw();
    });

    document.getElementById("ssCancel")?.addEventListener("click", () => {
      editId = null;
      draw();
    });

    document.getElementById("ssSearch").addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("ssSearch");
      inp.focus();
      inp.setSelectionRange(kw.length, kw.length);
    });

    root.querySelectorAll("[data-ss-activate]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.ssActivate);
        list.forEach((s) => {
          s.active = s.id === id;
        });
        const active = list.find((s) => s.id === id);
        if (active) {
          ssSyncSessionTopbar();
          await ssPersistGroup("sessions", systemSettingsState.sessions);
          showToast(`Active session switched to ${active.name}`);
        }
        draw();
      })
    );

    root.querySelectorAll("[data-ss-edit]").forEach((b) =>
      b.addEventListener("click", () => {
        editId = Number(b.dataset.ssEdit);
        draw();
      })
    );

    root.querySelectorAll("[data-ss-del]").forEach((b) =>
      b.addEventListener("click", async () => {
        const id = Number(b.dataset.ssDel);
        const target = list.find((s) => s.id === id);
        if (target?.active) {
          showToast("Cannot delete the active session");
          return;
        }
        systemSettingsState.sessions = list.filter((s) => s.id !== id);
        if (editId === id) editId = null;
        ssSyncSessionTopbar();
        await ssPersistGroup("sessions", systemSettingsState.sessions);
        showToast("Session deleted");
        draw();
      })
    );
  };

  draw();
}

function renderNotificationSettingView() {
  const root = document.getElementById("view-notification-setting");
  if (!root) return;
  let editTplId = null;
  let viewTplId = null;
  let kw = "";

  const draw = () => {
    const allRows = systemSettingsState.notifications;
    const rows = allRows.filter((r) => !kw || r.event.toLowerCase().includes(kw.toLowerCase()) || r.template.toLowerCase().includes(kw.toLowerCase()));
    const modalRow = editTplId ? allRows.find((r) => r.id === editTplId) : null;
    const previewRow = viewTplId ? allRows.find((r) => r.id === viewTplId) : null;

    const cb = (attr, val, checked, label) =>
      `<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;"><input type="checkbox" ${attr}="${val}" ${checked ? "checked" : ""} /><span>${label}</span></label>`;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Notification Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure event destinations, recipients, and message templates.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:10px;">
          <div class="panel-title">Notification Events <span class="badge b-paid" style="margin-left:6px;">${allRows.length}</span></div>
          <input class="field-input" id="nsSearch" type="search" value="${ssEsc(kw)}" placeholder="Search event or message..." style="width:240px;" />
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="min-width:175px;">Event</th>
                <th style="min-width:125px;">Destination</th>
                <th style="min-width:110px;">Recipient</th>
                <th>SMS Template ID</th>
                <th>WhatsApp Template ID</th>
                <th style="min-width:300px;">Sample Message</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length
        ? rows
          .map((r) => {
            const dd = r.displayDest || { email: true, sms: true, app: true, whatsapp: true };
            const dr = r.displayRec || { student: true, guardian: true, staff: true };
            return `
                <tr>
                  <td><strong>${ssEsc(r.event)}</strong></td>
                  <td style="white-space:nowrap;">
                    <div style="display:grid;gap:4px;">
                      ${dd.email ? cb("data-ns-dest", `${r.id}.email`, r.dest.email, "Email") : ""}
                      ${dd.sms ? cb("data-ns-dest", `${r.id}.sms`, r.dest.sms, "SMS") : ""}
                      ${dd.app ? cb("data-ns-dest", `${r.id}.app`, r.dest.app, "Mobile App") : ""}
                      ${dd.whatsapp ? cb("data-ns-dest", `${r.id}.whatsapp`, r.dest.whatsapp, "WhatsApp") : ""}
                    </div>
                  </td>
                  <td style="white-space:nowrap;">
                    <div style="display:grid;gap:4px;">
                      ${dr.student ? cb("data-ns-rec", `${r.id}.student`, r.rec.student, "Student") : ""}
                      ${dr.guardian ? cb("data-ns-rec", `${r.id}.guardian`, r.rec.guardian, "Guardian") : ""}
                      ${dr.staff ? cb("data-ns-rec", `${r.id}.staff`, r.rec.staff, "Staff") : ""}
                    </div>
                  </td>
                  <td class="num">${ssEsc(r.smsId) || "—"}</td>
                  <td class="num">${ssEsc(r.waId) || "—"}</td>
                  <td style="max-width:380px;">
                    <div style="font-size:13px;line-height:1.45;margin-bottom:6px;color:var(--ink);">${ssEsc(r.template)}</div>
                    <div style="display:inline-flex;gap:6px;">
                      <button class="icon-btn" type="button" data-ns-tpl="${r.id}" title="Edit Template">${SS_EDIT_SVG}</button>
                      <button class="icon-btn" type="button" data-ns-view="${r.id}" title="View Template">${SS_VIEW_SVG}</button>
                    </div>
                  </td>
                </tr>`;
          })
          .join("")
        : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching events</td></tr>`
      }
            </tbody>
          </table>
        </div>
        <div class="panel-body" style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);">
          <span style="font-size:13px;color:var(--ink-muted);">Showing ${rows.length} of ${allRows.length} events</span>
          <button class="btn btn-primary" id="nsSaveAll" type="button">Save</button>
        </div>
      </div>

      ${modalRow
        ? `<div class="mega-overlay open" id="nsTplModal" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:620px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>Template</strong>
                  <button type="button" id="nsCloseModal" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:14px;">
                  <div style="font-weight:700;font-size:15px;">${ssEsc(modalRow.event)}</div>
                  <div>
                    <label class="field-label" for="nsSubj">Subject <span class="req">*</span></label>
                    <input class="field-input" id="nsSubj" value="${ssEsc(modalRow.subject)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsSmsId">SMS Template ID (This field is required Only For Indian SMS Gateway)</label>
                    <input class="field-input" id="nsSmsId" value="${ssEsc(modalRow.smsId)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsWaId">WhatsApp Template ID (This field is required only for WhatsApp gateway)</label>
                    <input class="field-input" id="nsWaId" value="${ssEsc(modalRow.waId)}" />
                  </div>
                  <div>
                    <label class="field-label" for="nsBody">Template <span class="req">*</span></label>
                    <textarea class="field-input" id="nsBody" rows="4">${ssEsc(modalRow.template)}</textarea>
                  </div>
                  <div style="font-size:12.5px;color:var(--ink-muted);line-height:1.5;">
                    <strong>You Can Use Variables:</strong> ${ssEsc(modalRow.vars)}
                  </div>
                  <div style="display:flex;justify-content:flex-end;gap:8px;">
                    <button class="btn" id="nsCancelModal" type="button">Cancel</button>
                    <button class="btn btn-primary" id="nsSaveModal" type="button">Save</button>
                  </div>
                </div>
              </div>
            </div>`
        : ""
      }

      ${previewRow
        ? `<div class="mega-overlay open" id="nsViewModal" role="dialog" aria-modal="true">
              <div class="mega-card" style="max-width:560px;padding:0;overflow:hidden;">
                <div style="background:var(--brand);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">
                  <strong>Template Details</strong>
                  <button type="button" id="nsCloseView" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button>
                </div>
                <div style="padding:20px;display:grid;gap:12px;font-size:13.5px;">
                  <div><strong>Event:</strong> ${ssEsc(previewRow.event)}</div>
                  <div><strong>Subject:</strong> <code>${ssEsc(previewRow.subject)}</code></div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div><strong>SMS Template ID:</strong> ${ssEsc(previewRow.smsId) || "—"}</div>
                    <div><strong>WhatsApp Template ID:</strong> ${ssEsc(previewRow.waId) || "—"}</div>
                  </div>
                  <div>
                    <strong>Template:</strong>
                    <div style="margin-top:6px;padding:12px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);line-height:1.5;">${ssEsc(previewRow.template)}</div>
                  </div>
                  <div style="font-size:12.5px;color:var(--ink-muted);">
                    <strong>Variables:</strong> ${ssEsc(previewRow.vars)}
                  </div>
                </div>
              </div>
            </div>`
        : ""
      }
    `;

    document.getElementById("nsSearch")?.addEventListener("input", (e) => {
      kw = e.target.value;
      draw();
      const inp = document.getElementById("nsSearch");
      inp?.focus();
      inp?.setSelectionRange(kw.length, kw.length);
    });

    root.querySelectorAll("[data-ns-dest]").forEach((el) =>
      el.addEventListener("change", () => {
        const [id, key] = el.dataset.nsDest.split(".");
        const row = allRows.find((r) => r.id === Number(id));
        if (row) row.dest[key] = el.checked;
      })
    );

    root.querySelectorAll("[data-ns-rec]").forEach((el) =>
      el.addEventListener("change", () => {
        const [id, key] = el.dataset.nsRec.split(".");
        const row = allRows.find((r) => r.id === Number(id));
        if (row) row.rec[key] = el.checked;
      })
    );

    root.querySelectorAll("[data-ns-tpl]").forEach((b) =>
      b.addEventListener("click", () => {
        editTplId = Number(b.dataset.nsTpl);
        draw();
      })
    );

    root.querySelectorAll("[data-ns-view]").forEach((b) =>
      b.addEventListener("click", () => {
        viewTplId = Number(b.dataset.nsView);
        draw();
      })
    );

    document.getElementById("nsCloseModal")?.addEventListener("click", () => {
      editTplId = null;
      draw();
    });
    document.getElementById("nsCancelModal")?.addEventListener("click", () => {
      editTplId = null;
      draw();
    });
    document.getElementById("nsCloseView")?.addEventListener("click", () => {
      viewTplId = null;
      draw();
    });

    document.getElementById("nsSaveModal")?.addEventListener("click", async () => {
      const subj = document.getElementById("nsSubj")?.value?.trim() || "";
      const body = document.getElementById("nsBody")?.value?.trim() || "";
      if (!subj || !body) {
        showToast("Subject and Template are required");
        return;
      }
      modalRow.subject = subj;
      modalRow.smsId = document.getElementById("nsSmsId")?.value?.trim() || "";
      modalRow.waId = document.getElementById("nsWaId")?.value?.trim() || "";
      modalRow.template = body;
      editTplId = null;
      await ssPersistGroup("notifications", systemSettingsState.notifications);
      showToast("Notification template saved");
      draw();
    });

    document.getElementById("nsSaveAll")?.addEventListener("click", async () => {
      await ssPersistGroup("notifications", systemSettingsState.notifications);
      showToast("Notification settings saved");
    });
  };

  draw();
}

function renderWhatsappMessagingView() {
  const root = document.getElementById("view-whatsapp-messaging");
  if (!root) return;

  const draw = () => {
    const tab = systemSettingsState.whatsappTab;
    const cfg = systemSettingsState.whatsappConfig;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Whatsapp Messaging Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure Meta WhatsApp Official or Twilio gateway.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="justify-content:flex-start;gap:12px;">
          <button class="btn ${tab === "meta" ? "btn-primary" : ""}" type="button" data-wa-tab="meta">Meta WhatsApp Official</button>
          <button class="btn ${tab === "twilio" ? "btn-primary" : ""}" type="button" data-wa-tab="twilio">Twilio</button>
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 240px;gap:28px;align-items:start;">
            ${tab === "meta"
        ? `<div style="display:grid;gap:14px;">
                    <div>
                      <label class="field-label" for="waMetaToken">Access Token <span class="req">*</span></label>
                      <input class="field-input" id="waMetaToken" type="password" value="${ssEsc(cfg.meta.accessToken)}" placeholder="Enter Meta Access Token" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaPhone">Registered Phone Number <span class="req">*</span></label>
                      <input class="field-input" id="waMetaPhone" value="${ssEsc(cfg.meta.phone)}" placeholder="+15550192834" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaLang">Language <span class="req">*</span></label>
                      <input class="field-input" id="waMetaLang" value="${ssEsc(cfg.meta.language)}" placeholder="en" />
                    </div>
                    <div>
                      <label class="field-label" for="waMetaStatus">Status <span class="req">*</span></label>
                      <select class="field-input" id="waMetaStatus">
                        <option value="Enabled" ${cfg.meta.status === "Enabled" ? "selected" : ""}>Enabled</option>
                        <option value="Disabled" ${cfg.meta.status === "Disabled" ? "selected" : ""}>Disabled</option>
                      </select>
                    </div>
                    <div><button class="btn btn-primary" id="waSaveBtn" type="button">Save</button></div>
                  </div>
                  <div style="border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;background:var(--surface-2);">
                    <div style="font-size:26px;font-weight:800;color:#0866ff;margin-bottom:8px;">Meta</div>
                    <a href="https://business.facebook.com/" target="_blank" rel="noopener" style="font-size:13px;color:var(--brand);">https://business.facebook.com/</a>
                  </div>`
        : `<div style="display:grid;gap:14px;">
                    <div>
                      <label class="field-label" for="waTwSid">Twilio Account SID <span class="req">*</span></label>
                      <input class="field-input" id="waTwSid" value="${ssEsc(cfg.twilio.sid)}" placeholder="Enter Twilio Account SID" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwToken">Authentication Token <span class="req">*</span></label>
                      <input class="field-input" id="waTwToken" type="password" value="${ssEsc(cfg.twilio.token)}" placeholder="Enter Auth Token" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwPhone">Registered Phone Number <span class="req">*</span></label>
                      <input class="field-input" id="waTwPhone" value="${ssEsc(cfg.twilio.phone)}" placeholder="+14155238886" />
                    </div>
                    <div>
                      <label class="field-label" for="waTwStatus">Status <span class="req">*</span></label>
                      <select class="field-input" id="waTwStatus">
                        <option value="Enabled" ${cfg.twilio.status === "Enabled" ? "selected" : ""}>Enabled</option>
                        <option value="Disabled" ${cfg.twilio.status === "Disabled" ? "selected" : ""}>Disabled</option>
                      </select>
                    </div>
                    <div><button class="btn btn-primary" id="waSaveBtn" type="button">Save</button></div>
                  </div>
                  <div style="border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;background:var(--surface-2);">
                    <div style="font-size:26px;font-weight:800;color:#f22f46;margin-bottom:8px;">twilio</div>
                    <a href="https://console.twilio.com/" target="_blank" rel="noopener" style="font-size:13px;color:var(--brand);">https://console.twilio.com/</a>
                  </div>`
      }
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-wa-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        systemSettingsState.whatsappTab = b.dataset.waTab;
        draw();
      })
    );

    document.getElementById("waSaveBtn").addEventListener("click", async () => {
      if (tab === "meta") {
        cfg.meta.accessToken = document.getElementById("waMetaToken").value.trim();
        cfg.meta.phone = document.getElementById("waMetaPhone").value.trim();
        cfg.meta.language = document.getElementById("waMetaLang").value.trim() || "en";
        cfg.meta.status = document.getElementById("waMetaStatus").value;
        await ssPersistGroup("whatsappMessaging", cfg);
        showToast("Meta WhatsApp settings saved");
      } else {
        cfg.twilio.sid = document.getElementById("waTwSid").value.trim();
        cfg.twilio.token = document.getElementById("waTwToken").value.trim();
        cfg.twilio.phone = document.getElementById("waTwPhone").value.trim();
        cfg.twilio.status = document.getElementById("waTwStatus").value;
        await ssPersistGroup("whatsappMessaging", cfg);
        showToast("Twilio WhatsApp settings saved");
      }
    });
  };

  draw();
}

const SS_SMS_GATEWAYS = [
  {
    key: "clickatell",
    tab: "Clickatell Sms Gateway",
    brand: "Clickatell",
    color: "#0ea5e9",
    url: "https://www.clickatell.com",
    fields: [
      { key: "username", label: "Clickatell Username", req: true },
      { key: "password", label: "Clickatell Password", type: "password", req: true },
      { key: "api_key", label: "API Key", req: true },
    ],
  },
  {
    key: "twilio",
    tab: "Twilio SMS Gateway",
    brand: "twilio",
    color: "#f22f46",
    url: "https://www.twilio.com",
    fields: [
      { key: "account_sid", label: "Twilio Account SID", req: true },
      { key: "auth_token", label: "Authentication Token", type: "password", req: true },
      { key: "phone", label: "Registered Phone Number", req: true },
    ],
  },
  {
    key: "msg_nineone",
    tab: "MSG91",
    brand: "MSG91",
    color: "#16a34a",
    url: "https://msg91.com",
    fields: [
      { key: "authkey", label: "Auth Key", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
    ],
  },
  {
    key: "text_local",
    tab: "Text Local",
    brand: "TextLocal",
    color: "#2563eb",
    url: "https://www.textlocal.in",
    fields: [
      { key: "username", label: "Username", req: true },
      { key: "password", label: "Password / API Hash", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
    ],
  },
  {
    key: "smscountry",
    tab: "SMS Country",
    brand: "SMSCountry",
    color: "#ea580c",
    url: "https://www.smscountry.com",
    fields: [
      { key: "username", label: "Username", req: true },
      { key: "password", label: "Password", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
      { key: "authkey", label: "Auth Key", req: true },
      { key: "authtoken", label: "Authentication Token", type: "password", req: true },
    ],
  },
  {
    key: "bulk_sms",
    tab: "Bulk SMS",
    brand: "BulkSMS",
    color: "#0284c7",
    url: "https://www.bulksms.com",
    fields: [
      { key: "username", label: "Username", req: true },
      { key: "password", label: "Password", type: "password", req: true },
    ],
  },
  {
    key: "mobireach",
    tab: "Mobi Reach",
    brand: "MobiReach",
    color: "#7c3aed",
    url: "https://www.mobireach.com",
    fields: [
      { key: "authkey", label: "Auth Key", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
      { key: "route_id", label: "Route ID", req: true },
    ],
  },
  {
    key: "nexmo",
    tab: "Nexmo",
    brand: "Vonage / Nexmo",
    color: "#111827",
    url: "https://www.vonage.com",
    fields: [
      { key: "api_key", label: "Nexmo API Key", req: true },
      { key: "api_secret", label: "Nexmo API Secret", type: "password", req: true },
      { key: "from", label: "Registered From Number", req: true },
    ],
  },
  {
    key: "africastalking",
    tab: "AfricasTalking",
    brand: "Africa's Talking",
    color: "#f59e0b",
    url: "https://africastalking.com",
    fields: [
      { key: "username", label: "Username", req: true },
      { key: "api_key", label: "API Key", type: "password", req: true },
      { key: "short_code", label: "Short Code", req: false },
    ],
  },
  {
    key: "smseg",
    tab: "SMS Egypt",
    brand: "SMS Egypt",
    color: "#dc2626",
    url: "https://smssmartegypt.com",
    fields: [
      { key: "username", label: "Username", req: true },
      { key: "password", label: "Password", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
      { key: "sms_type", label: "Type", options: ["sms", "otp"], req: true },
    ],
  },
  {
    key: "smsgatewayhub",
    tab: "SMS Gateway Hub",
    brand: "SMSGatewayHub",
    color: "#059669",
    url: "https://www.smsgatewayhub.com",
    fields: [
      { key: "authkey", label: "Auth Key", type: "password", req: true },
      { key: "senderid", label: "Sender ID", req: true },
      { key: "entity_id", label: "Entity ID", req: true },
    ],
  },
  {
    key: "custom",
    tab: "Custom SMS Gateway",
    brand: "Custom HTTP",
    color: "#6366f1",
    url: "",
    fields: [
      { key: "name", label: "Gateway Name", req: true },
      { key: "url", label: "Webhook / API Endpoint URL", req: false },
    ],
  },
];

function renderSmsSettingView() {
  const root = document.getElementById("view-sms-setting");
  if (!root) return;

  const draw = () => {
    const tab = systemSettingsState.smsTab;
    const gw = SS_SMS_GATEWAYS.find((g) => g.key === tab) || SS_SMS_GATEWAYS[0];
    const row = systemSettingsState.smsConfig[gw.key];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">SMS Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure active SMS gateway (enabling one disables others).</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head" style="justify-content:flex-start;gap:8px;flex-wrap:wrap;">
          ${SS_SMS_GATEWAYS.map((g) => {
            const isOn = systemSettingsState.smsConfig[g.key]?.status === "Enabled";
            return `<button class="btn ${tab === g.key ? "btn-primary" : ""}" type="button" data-sms-tab="${g.key}">${ssEsc(g.tab)}${isOn ? " &#10003;" : ""}</button>`;
          }).join("")}
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:1fr 240px;gap:28px;align-items:start;">
            <div style="display:grid;gap:14px;">
              ${gw.fields.map((f) => {
                const val = row[f.key] ?? "";
                if (f.options) {
                  return `<div>
                    <label class="field-label" for="sms_${f.key}">${ssEsc(f.label)} ${f.req ? '<span class="req">*</span>' : ""}</label>
                    <select class="field-input" id="sms_${f.key}">
                      ${f.options.map((o) => `<option value="${ssEsc(o)}" ${val === o ? "selected" : ""}>${ssEsc(o)}</option>`).join("")}
                    </select>
                  </div>`;
                }
                return `<div>
                  <label class="field-label" for="sms_${f.key}">${ssEsc(f.label)} ${f.req ? '<span class="req">*</span>' : ""}</label>
                  <input class="field-input" id="sms_${f.key}" type="${f.type || "text"}" value="${ssEsc(val)}" />
                </div>`;
              }).join("")}
              <div>
                <label class="field-label" for="sms_status">Status <span class="req">*</span></label>
                <select class="field-input" id="sms_status">
                  <option value="Enabled" ${row.status === "Enabled" ? "selected" : ""}>Enabled</option>
                  <option value="Disabled" ${row.status !== "Enabled" ? "selected" : ""}>Disabled</option>
                </select>
              </div>
              <div><button class="btn btn-primary" id="smsSaveBtn" type="button">Save</button></div>
            </div>
            <div style="border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;background:var(--surface-2);">
              <div style="font-size:22px;font-weight:800;color:${gw.color};margin-bottom:8px;">${ssEsc(gw.brand)}</div>
              ${gw.url ? `<a href="${ssEsc(gw.url)}" target="_blank" rel="noopener" style="font-size:13px;color:var(--brand);">${ssEsc(gw.url)}</a>` : `<div style="font-size:12px;color:var(--muted);">POST JSON { to, message, gateway }</div>`}
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-sms-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        systemSettingsState.smsTab = b.dataset.smsTab;
        draw();
      })
    );

    document.getElementById("smsSaveBtn").addEventListener("click", async () => {
      for (const f of gw.fields) {
        const val = document.getElementById(`sms_${f.key}`).value.trim();
        if (f.req && !val) {
          showToast(`${f.label} is required`);
          return;
        }
        row[f.key] = val;
      }
      row.status = document.getElementById("sms_status").value;
      if (row.status === "Enabled") {
        Object.keys(systemSettingsState.smsConfig).forEach((k) => {
          if (k !== gw.key) systemSettingsState.smsConfig[k].status = "Disabled";
        });
      }
      await ssPersistGroup("smsSetting", { gateways: systemSettingsState.smsConfig });
      showToast(`${gw.tab} settings saved`);
      draw();
    });
  };

  draw();
}

function renderEmailSettingView() {
  const root = document.getElementById("view-email-setting");
  if (!root) return;

  const draw = () => {
    const cfg = systemSettingsState.emailConfig;
    const type = cfg.email_type || "smtp";

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title">Email Setting</h1>
          <p class="page-sub">System Setting &rarr; Configure SendMail, SMTP, or AWS SES for outbound emails.</p>
        </div>
      </div>

      <div class="panel">
        <div class="panel-body" style="max-width:760px;">
          <div style="display:grid;gap:14px;">
            <div>
              <label class="field-label" for="emType">Email Engine <span class="req">*</span></label>
              <select class="field-input" id="emType">
                <option value="sendmail" ${type === "sendmail" ? "selected" : ""}>SendMail</option>
                <option value="smtp" ${type === "smtp" ? "selected" : ""}>SMTP</option>
                <option value="aws_ses" ${type === "aws_ses" ? "selected" : ""}>AWS SES</option>
              </select>
            </div>

            ${type === "smtp" ? `
              <div>
                <label class="field-label" for="emSmtpEmail">Email</label>
                <input class="field-input" id="emSmtpEmail" type="email" value="${ssEsc(cfg.smtp_email)}" placeholder="noreply@school.edu" />
              </div>
              <div>
                <label class="field-label" for="emSmtpUser">SMTP Username</label>
                <input class="field-input" id="emSmtpUser" value="${ssEsc(cfg.smtp_username)}" />
              </div>
              <div>
                <label class="field-label" for="emSmtpPass">SMTP Password</label>
                <input class="field-input" id="emSmtpPass" type="password" value="${ssEsc(cfg.smtp_password)}" />
              </div>
              <div>
                <label class="field-label" for="emSmtpServer">SMTP Server <span class="req">*</span></label>
                <input class="field-input" id="emSmtpServer" value="${ssEsc(cfg.smtp_server)}" placeholder="smtp-relay.brevo.com" />
              </div>
              <div>
                <label class="field-label" for="emSmtpPort">SMTP Port</label>
                <input class="field-input" id="emSmtpPort" value="${ssEsc(cfg.smtp_port)}" placeholder="587" />
              </div>
              <div>
                <label class="field-label" for="emSmtpSec">SMTP Security</label>
                <select class="field-input" id="emSmtpSec">
                  <option value="" ${!cfg.ssl_tls ? "selected" : ""}>None</option>
                  <option value="ssl" ${cfg.ssl_tls === "ssl" ? "selected" : ""}>SSL</option>
                  <option value="tls" ${cfg.ssl_tls === "tls" ? "selected" : ""}>TLS</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="emSmtpAuth">SMTP Auth</label>
                <select class="field-input" id="emSmtpAuth">
                  <option value="true" ${cfg.smtp_auth !== "false" ? "selected" : ""}>ON</option>
                  <option value="false" ${cfg.smtp_auth === "false" ? "selected" : ""}>OFF</option>
                </select>
              </div>
            ` : ""}

            ${type === "aws_ses" ? `
              <div>
                <label class="field-label" for="emAwsEmail">Email <span class="req">*</span></label>
                <input class="field-input" id="emAwsEmail" type="email" value="${ssEsc(cfg.aws_email)}" />
              </div>
              <div>
                <label class="field-label" for="emAwsKey">Access Key ID <span class="req">*</span></label>
                <input class="field-input" id="emAwsKey" value="${ssEsc(cfg.access_key)}" />
              </div>
              <div>
                <label class="field-label" for="emAwsSecret">Secret Access Key <span class="req">*</span></label>
                <input class="field-input" id="emAwsSecret" type="password" value="${ssEsc(cfg.secret_access_key)}" />
              </div>
              <div>
                <label class="field-label" for="emAwsRegion">Region <span class="req">*</span></label>
                <input class="field-input" id="emAwsRegion" value="${ssEsc(cfg.region)}" placeholder="us-east-1" />
              </div>
            ` : ""}

            <div><button class="btn btn-primary" id="emSaveBtn" type="button">Save</button></div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("emType").addEventListener("change", (e) => {
      cfg.email_type = e.target.value;
      draw();
    });

    document.getElementById("emSaveBtn").addEventListener("click", async () => {
      cfg.email_type = document.getElementById("emType").value;
      if (cfg.email_type === "smtp") {
        cfg.smtp_email = document.getElementById("emSmtpEmail").value.trim();
        cfg.smtp_username = document.getElementById("emSmtpUser").value.trim();
        cfg.smtp_password = document.getElementById("emSmtpPass").value;
        cfg.smtp_server = document.getElementById("emSmtpServer").value.trim();
        cfg.smtp_port = document.getElementById("emSmtpPort").value.trim() || "587";
        cfg.ssl_tls = document.getElementById("emSmtpSec").value;
        cfg.smtp_auth = document.getElementById("emSmtpAuth").value;
        if (!cfg.smtp_server) {
          showToast("SMTP Server is required");
          return;
        }
      } else if (cfg.email_type === "aws_ses") {
        cfg.aws_email = document.getElementById("emAwsEmail").value.trim();
        cfg.access_key = document.getElementById("emAwsKey").value.trim();
        cfg.secret_access_key = document.getElementById("emAwsSecret").value;
        cfg.region = document.getElementById("emAwsRegion").value.trim();
        if (!cfg.aws_email || !cfg.access_key || !cfg.secret_access_key || !cfg.region) {
          showToast("All AWS SES fields are required");
          return;
        }
      }
      await ssPersistGroup("emailSetting", cfg);
      showToast("Email settings saved");
    });
  };

  draw();
}

window.renderSystemSettingsView = function (viewName) {
  if (viewName === "session-setting") return renderSessionSettingView();
  if (viewName === "notification-setting") return renderNotificationSettingView();
  if (viewName === "whatsapp-messaging") return renderWhatsappMessagingView();
  if (viewName === "sms-setting") return renderSmsSettingView();
  if (viewName === "email-setting") return renderEmailSettingView();
};
