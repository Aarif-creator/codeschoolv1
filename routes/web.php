<?php

use App\Http\Controllers\Api\AcademicsController;
use App\Http\Controllers\Api\AnnualCalendarController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CalendarTodoController;
use App\Http\Controllers\Api\CommunicateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DownloadCenterController;
use App\Http\Controllers\Api\ExaminationController;
use App\Http\Controllers\Api\FeeController;
use App\Http\Controllers\Api\FinanceController;
use App\Http\Controllers\Api\FrontOfficeController;
use App\Http\Controllers\Api\HomeworkController;
use App\Http\Controllers\Api\HostelController;
use App\Http\Controllers\Api\HrController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\LessonPlanController;
use App\Http\Controllers\Api\LibraryController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\SiteAuthController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/', fn () => view('app'));
});

Route::prefix('site')->group(function () {
    Route::get('/stafflogin', [SiteAuthController::class, 'showStaffLogin'])->name('login');
    Route::post('/stafflogin', [SiteAuthController::class, 'loginStaff']);
    Route::get('/userlogin', [SiteAuthController::class, 'showUserLogin'])->name('user.login');
    Route::post('/userlogin', [SiteAuthController::class, 'loginUser']);
});

Route::post('/logout', [SiteAuthController::class, 'logout'])->middleware('auth')->name('logout');

Route::prefix('api')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::get('/settings', [SettingController::class, 'index']);

    Route::middleware('auth')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'summary']);

        Route::prefix('communicate')->group(function () {
            Route::get('/bootstrap', [CommunicateController::class, 'bootstrap'])->middleware('perm:notice_board.view,email.view,sms.view,email_sms_log.view,schedule_email_sms_log.view,login_credentials_send.view,email_template.view,sms_template.view');
            Route::post('/upload', [CommunicateController::class, 'upload'])->middleware('perm:notice_board.add,email.view,sms.view');
            Route::post('/notices', [CommunicateController::class, 'storeNotice'])->middleware('perm:notice_board.add');
            Route::put('/notices/{notice}', [CommunicateController::class, 'updateNotice'])->middleware('perm:notice_board.edit');
            Route::delete('/notices/{notice}', [CommunicateController::class, 'destroyNotice'])->middleware('perm:notice_board.delete');
            Route::post('/notices/bulk-delete', [CommunicateController::class, 'bulkDeleteNotices'])->middleware('perm:notice_board.delete');
            Route::post('/templates/{channel}', [CommunicateController::class, 'storeTemplate'])->middleware('perm:email_template.add,sms_template.add');
            Route::put('/templates/{template}', [CommunicateController::class, 'updateTemplate'])->middleware('perm:email_template.edit,sms_template.edit');
            Route::delete('/templates/{template}', [CommunicateController::class, 'destroyTemplate'])->middleware('perm:email_template.delete,sms_template.delete');
            Route::post('/send', [CommunicateController::class, 'sendMessage'])->middleware('perm:email.view,sms.view');
            Route::post('/logs/{log}/trigger', [CommunicateController::class, 'triggerScheduled'])->middleware('perm:schedule_email_sms_log.view');
            Route::delete('/logs/{log}', [CommunicateController::class, 'destroyLog'])->middleware('perm:email_sms_log.view,schedule_email_sms_log.view');
            Route::post('/logs/bulk-delete', [CommunicateController::class, 'bulkDeleteLogs'])->middleware('perm:email_sms_log.view,schedule_email_sms_log.view');
            Route::post('/credentials', [CommunicateController::class, 'sendCredentials'])->middleware('perm:login_credentials_send.view');
        });

        Route::prefix('lesson-plan')->group(function () {
            Route::get('/bootstrap', [LessonPlanController::class, 'bootstrap'])->middleware('perm:manage_lesson_plan.view,manage_syllabus_status.view,lesson.view,copy_old_lesson.view');
            Route::post('/upload', [LessonPlanController::class, 'upload'])->middleware('perm:manage_lesson_plan.add,manage_lesson_plan.edit');
            Route::post('/lessons', [LessonPlanController::class, 'storeLessons'])->middleware('perm:lesson.add');
            Route::put('/lessons/{lesson}', [LessonPlanController::class, 'updateLesson'])->middleware('perm:lesson.edit');
            Route::delete('/lessons/{lesson}', [LessonPlanController::class, 'destroyLesson'])->middleware('perm:lesson.delete');
            Route::post('/topics', [LessonPlanController::class, 'storeTopics'])->middleware('perm:lesson.add');
            Route::put('/topics/{topic}', [LessonPlanController::class, 'updateTopic'])->middleware('perm:lesson.edit');
            Route::post('/topics/{topic}/status', [LessonPlanController::class, 'toggleTopicStatus'])->middleware('perm:manage_syllabus_status.view');
            Route::delete('/topics/{topic}', [LessonPlanController::class, 'destroyTopic'])->middleware('perm:lesson.delete');
            Route::post('/copy', [LessonPlanController::class, 'copyLessons'])->middleware('perm:copy_old_lesson.view');
            Route::post('/syllabi', [LessonPlanController::class, 'storeSyllabus'])->middleware('perm:manage_lesson_plan.add');
            Route::put('/syllabi/{syllabus}', [LessonPlanController::class, 'updateSyllabus'])->middleware('perm:manage_lesson_plan.edit');
            Route::delete('/syllabi/{syllabus}', [LessonPlanController::class, 'destroySyllabus'])->middleware('perm:manage_lesson_plan.delete');
            Route::post('/syllabi/{syllabus}/comments', [LessonPlanController::class, 'addComment'])->middleware('perm:lesson_plan_comments.add');
        });
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::put('/auth/password', [AuthController::class, 'updatePassword']);
        Route::get('/roles', [RoleController::class, 'index'])->middleware('perm:general_setting.view');
        Route::post('/roles', [RoleController::class, 'store'])->middleware('perm:general_setting.edit');
        Route::put('/roles/{role}', [RoleController::class, 'update'])->middleware('perm:general_setting.edit');
        Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->middleware('perm:general_setting.edit');

        Route::put('/settings/{group}', [SettingController::class, 'update'])->middleware('perm:general_setting.edit,session_setting.edit,notification_setting.edit,sms_setting.edit,email_setting.edit,payment_methods.edit,sidebar_menu.edit');
        Route::post('/settings/upload', [SettingController::class, 'upload'])->middleware('perm:general_setting.edit');

        Route::get('/students/bootstrap', [StudentController::class, 'bootstrap'])->middleware('perm:student.view,disable_student.view,student_categories.view,student_houses.view,disable_reason.view');
        Route::post('/students', [StudentController::class, 'store'])->middleware('perm:student.add');
        Route::put('/students/{student}', [StudentController::class, 'update'])->middleware('perm:student.edit');
        Route::post('/students/bulk-delete', [StudentController::class, 'bulkDelete'])->middleware('perm:student.delete');
        Route::get('/students/import/sample', [StudentController::class, 'importSample'])->middleware('perm:import_student.view');
        Route::post('/students/import', [StudentController::class, 'importCsv'])->middleware('perm:import_student.view');
        Route::post('/students/online/{onlineAdmission}/enroll', [StudentController::class, 'enrollOnline'])->middleware('perm:student.add');
        Route::delete('/students/online/{onlineAdmission}', [StudentController::class, 'destroyOnline'])->middleware('perm:student.delete');
        Route::post('/students/meta/{type}', [StudentController::class, 'storeMeta'])->middleware('perm:student_categories.add,student_houses.add,disable_reason.add');
        Route::put('/students/meta/{type}/{id}', [StudentController::class, 'updateMeta'])->middleware('perm:student_categories.edit,student_houses.edit,disable_reason.edit');
        Route::delete('/students/meta/{type}/{id}', [StudentController::class, 'destroyMeta'])->middleware('perm:student_categories.delete,student_houses.delete,disable_reason.delete');

        Route::get('/fees/bootstrap', [FeeController::class, 'bootstrap'])->middleware('perm:collect_fees.view,fees_master.view,fees_group.view,fees_type.view,fees_discount.view,offline_bank_payments.view,search_fees_payment.view,search_due_fees.view');
        Route::put('/fees/ledgers/{studentId}', [FeeController::class, 'syncLedger'])->middleware('perm:collect_fees.add,fees_group_assign.view,fees_discount_assign.view');
        Route::put('/fees/offline/{offlinePayment}', [FeeController::class, 'updateOffline'])->middleware('perm:offline_bank_payments.edit');
        Route::post('/fees/catalog/{type}', [FeeController::class, 'storeCatalog'])->middleware('perm:fees_group.add,fees_type.add,fees_discount.add,fees_master.add');
        Route::put('/fees/catalog/{type}/{id}', [FeeController::class, 'updateCatalog'])->middleware('perm:fees_group.edit,fees_type.edit,fees_discount.edit,fees_master.edit');
        Route::delete('/fees/catalog/{type}/{id}', [FeeController::class, 'destroyCatalog'])->middleware('perm:fees_group.delete,fees_type.delete,fees_discount.delete,fees_master.delete');
        Route::put('/fees/state/{key}', [FeeController::class, 'saveState'])->middleware('perm:fees_carry_forward.view,fees_reminder.view,fees_reminder.edit');

        Route::get('/front-office/bootstrap', [FrontOfficeController::class, 'bootstrap'])->middleware('perm:admission_enquiry.view,visitor_book.view,phone_call_log.view,postal_dispatch.view,postal_receive.view,complaint.view,setup_font_office.view');
        Route::post('/front-office/upload', [FrontOfficeController::class, 'upload'])->middleware('perm:visitor_book.add,phone_call_log.add,postal_dispatch.add,postal_receive.add,complaint.add');
        Route::post('/front-office/lookups/{type}', [FrontOfficeController::class, 'storeLookup'])->middleware('perm:setup_font_office.add');
        Route::put('/front-office/lookups/{lookup}', [FrontOfficeController::class, 'updateLookup'])->middleware('perm:setup_font_office.edit');
        Route::delete('/front-office/lookups/{lookup}', [FrontOfficeController::class, 'destroyLookup'])->middleware('perm:setup_font_office.delete');
        Route::post('/front-office/enquiries', [FrontOfficeController::class, 'storeEnquiry'])->middleware('perm:admission_enquiry.add');
        Route::put('/front-office/enquiries/{enquiry}', [FrontOfficeController::class, 'updateEnquiry'])->middleware('perm:admission_enquiry.edit');
        Route::post('/front-office/enquiries/{enquiry}/follow-up', [FrontOfficeController::class, 'addFollowUp'])->middleware('perm:follow_up_admission_enquiry.add');
        Route::delete('/front-office/enquiries/{enquiry}', [FrontOfficeController::class, 'destroyEnquiry'])->middleware('perm:admission_enquiry.delete');
        Route::post('/front-office/visitors', [FrontOfficeController::class, 'storeVisitor'])->middleware('perm:visitor_book.add');
        Route::put('/front-office/visitors/{visitor}', [FrontOfficeController::class, 'updateVisitor'])->middleware('perm:visitor_book.edit');
        Route::delete('/front-office/visitors/{visitor}', [FrontOfficeController::class, 'destroyVisitor'])->middleware('perm:visitor_book.delete');
        Route::post('/front-office/calls', [FrontOfficeController::class, 'storeCall'])->middleware('perm:phone_call_log.add');
        Route::put('/front-office/calls/{call}', [FrontOfficeController::class, 'updateCall'])->middleware('perm:phone_call_log.edit');
        Route::delete('/front-office/calls/{call}', [FrontOfficeController::class, 'destroyCall'])->middleware('perm:phone_call_log.delete');
        Route::post('/front-office/postal/{direction}', [FrontOfficeController::class, 'storePostal'])->middleware('perm:postal_dispatch.add,postal_receive.add');
        Route::put('/front-office/postal/{postal}', [FrontOfficeController::class, 'updatePostal'])->middleware('perm:postal_dispatch.edit,postal_receive.edit');
        Route::delete('/front-office/postal/{postal}', [FrontOfficeController::class, 'destroyPostal'])->middleware('perm:postal_dispatch.delete,postal_receive.delete');
        Route::post('/front-office/complaints', [FrontOfficeController::class, 'storeComplaint'])->middleware('perm:complaint.add');
        Route::put('/front-office/complaints/{complaint}', [FrontOfficeController::class, 'updateComplaint'])->middleware('perm:complaint.edit');
        Route::delete('/front-office/complaints/{complaint}', [FrontOfficeController::class, 'destroyComplaint'])->middleware('perm:complaint.delete');

        Route::get('/finance/bootstrap', [FinanceController::class, 'bootstrap'])->middleware('perm:income.view,income_head.view,search_income.view,expense.view,expense_head.view,search_expense.view');
        Route::post('/finance/heads/{kind}', [FinanceController::class, 'storeHead'])->middleware('perm:income_head.add,expense_head.add');
        Route::put('/finance/heads/{head}', [FinanceController::class, 'updateHead'])->middleware('perm:income_head.edit,expense_head.edit');
        Route::delete('/finance/heads/{head}', [FinanceController::class, 'destroyHead'])->middleware('perm:income_head.delete,expense_head.delete');
        Route::post('/finance/entries/{kind}', [FinanceController::class, 'storeEntry'])->middleware('perm:income.add,expense.add');
        Route::put('/finance/entries/{entry}', [FinanceController::class, 'updateEntry'])->middleware('perm:income.edit,expense.edit');
        Route::delete('/finance/entries/{entry}', [FinanceController::class, 'destroyEntry'])->middleware('perm:income.delete,expense.delete');

        Route::get('/attendance/bootstrap', [AttendanceController::class, 'bootstrap'])->middleware('perm:student_attendance.view,attendance_by_date.view,approve_leave.view');
        Route::get('/attendance/records', [AttendanceController::class, 'index'])->middleware('perm:student_attendance.view,attendance_by_date.view');
        Route::post('/attendance/records', [AttendanceController::class, 'saveBulk'])->middleware('perm:student_attendance.add,student_attendance.edit');
        Route::post('/attendance/upload', [AttendanceController::class, 'upload'])->middleware('perm:approve_leave.add,approve_leave.edit');
        Route::post('/attendance/leaves', [AttendanceController::class, 'storeLeave'])->middleware('perm:approve_leave.add');
        Route::put('/attendance/leaves/{leave}', [AttendanceController::class, 'updateLeave'])->middleware('perm:approve_leave.edit');
        Route::delete('/attendance/leaves/{leave}', [AttendanceController::class, 'destroyLeave'])->middleware('perm:approve_leave.delete');

        Route::get('/academics/bootstrap', [AcademicsController::class, 'bootstrap'])->middleware('perm:class_timetable.view,subject.view,class.view,section.view,promote_student.view,assign_class_teacher.view,teachers_time_table.view,subject_group.view');
        Route::post('/academics/sections', [AcademicsController::class, 'storeSection'])->middleware('perm:section.add');
        Route::put('/academics/sections/{section}', [AcademicsController::class, 'updateSection'])->middleware('perm:section.edit');
        Route::delete('/academics/sections/{section}', [AcademicsController::class, 'destroySection'])->middleware('perm:section.delete');
        Route::post('/academics/classes', [AcademicsController::class, 'storeClass'])->middleware('perm:class.add');
        Route::put('/academics/classes/{academicClass}', [AcademicsController::class, 'updateClass'])->middleware('perm:class.edit');
        Route::delete('/academics/classes/{academicClass}', [AcademicsController::class, 'destroyClass'])->middleware('perm:class.delete');
        Route::post('/academics/subjects', [AcademicsController::class, 'storeSubject'])->middleware('perm:subject.add');
        Route::put('/academics/subjects/{subject}', [AcademicsController::class, 'updateSubject'])->middleware('perm:subject.edit');
        Route::delete('/academics/subjects/{subject}', [AcademicsController::class, 'destroySubject'])->middleware('perm:subject.delete');
        Route::post('/academics/subject-groups', [AcademicsController::class, 'storeSubjectGroup'])->middleware('perm:subject_group.add');
        Route::put('/academics/subject-groups/{subjectGroup}', [AcademicsController::class, 'updateSubjectGroup'])->middleware('perm:subject_group.edit');
        Route::delete('/academics/subject-groups/{subjectGroup}', [AcademicsController::class, 'destroySubjectGroup'])->middleware('perm:subject_group.delete');
        Route::post('/academics/class-teachers', [AcademicsController::class, 'storeClassTeacher'])->middleware('perm:assign_class_teacher.add');
        Route::delete('/academics/class-teachers/{classTeacher}', [AcademicsController::class, 'destroyClassTeacher'])->middleware('perm:assign_class_teacher.delete');
        Route::post('/academics/timetables', [AcademicsController::class, 'saveTimetable'])->middleware('perm:class_timetable.add,class_timetable.edit');
        Route::post('/academics/promote', [AcademicsController::class, 'promoteStudents'])->middleware('perm:promote_student.view');

        Route::get('/hr/bootstrap', [HrController::class, 'bootstrap'])->middleware('perm:staff.view,disable_staff.view,staff_attendance.view,staff_payroll.view,approve_leave_request.view,apply_leave.view,leave_types.view,department.view,designation.view,teachers_rating.view');
        Route::post('/hr/upload', [HrController::class, 'upload'])->middleware('perm:staff.add,staff.edit,apply_leave.add');
        Route::post('/hr/lookups/{type}', [HrController::class, 'storeLookup'])->middleware('perm:leave_types.add,department.add,designation.add');
        Route::put('/hr/lookups/{lookup}', [HrController::class, 'updateLookup'])->middleware('perm:leave_types.edit,department.edit,designation.edit');
        Route::delete('/hr/lookups/{lookup}', [HrController::class, 'destroyLookup'])->middleware('perm:leave_types.delete,department.delete,designation.delete');
        Route::post('/hr/staff', [HrController::class, 'storeStaff'])->middleware('perm:staff.add');
        Route::put('/hr/staff/{staff}', [HrController::class, 'updateStaff'])->middleware('perm:staff.edit');
        Route::put('/hr/staff/{staff}/status', [HrController::class, 'toggleStaffStatus'])->middleware('perm:staff.edit,disable_staff.view');
        Route::delete('/hr/staff/{staff}', [HrController::class, 'destroyStaff'])->middleware('perm:staff.delete');
        Route::get('/hr/attendance', [HrController::class, 'attendanceIndex'])->middleware('perm:staff_attendance.view');
        Route::post('/hr/attendance', [HrController::class, 'saveAttendance'])->middleware('perm:staff_attendance.add,staff_attendance.edit');
        Route::get('/hr/payroll', [HrController::class, 'payrollIndex'])->middleware('perm:staff_payroll.view');
        Route::post('/hr/payroll/generate', [HrController::class, 'generatePayroll'])->middleware('perm:staff_payroll.add');
        Route::post('/hr/payroll/{payroll}/pay', [HrController::class, 'payPayroll'])->middleware('perm:staff_payroll.edit');
        Route::delete('/hr/payroll/{payroll}', [HrController::class, 'revertPayroll'])->middleware('perm:staff_payroll.delete');
        Route::post('/hr/leaves', [HrController::class, 'storeLeave'])->middleware('perm:apply_leave.add,approve_leave_request.add');
        Route::put('/hr/leaves/{leave}', [HrController::class, 'updateLeave'])->middleware('perm:approve_leave_request.edit');
        Route::delete('/hr/leaves/{leave}', [HrController::class, 'destroyLeave'])->middleware('perm:apply_leave.delete,approve_leave_request.delete');
        Route::put('/hr/ratings/{rating}', [HrController::class, 'updateRatingStatus'])->middleware('perm:teachers_rating.view');
        Route::delete('/hr/ratings/{rating}', [HrController::class, 'destroyRating'])->middleware('perm:teachers_rating.delete');

        Route::get('/examinations/bootstrap', [ExaminationController::class, 'bootstrap'])->middleware('perm:exam_group.view,exam.view,exam_schedule.view,exam_result.view,design_admit_card.view,print_admit_card.view,design_marksheet.view,print_marksheet.view,marks_grade.view,marks_division.view');
        Route::post('/examinations/upload', [ExaminationController::class, 'upload'])->middleware('perm:design_admit_card.add,design_admit_card.edit,design_marksheet.add,design_marksheet.edit');
        Route::post('/examinations/groups', [ExaminationController::class, 'storeGroup'])->middleware('perm:exam_group.add');
        Route::put('/examinations/groups/{group}', [ExaminationController::class, 'updateGroup'])->middleware('perm:exam_group.edit');
        Route::delete('/examinations/groups/{group}', [ExaminationController::class, 'destroyGroup'])->middleware('perm:exam_group.delete');
        Route::post('/examinations/groups/{group}/connections', [ExaminationController::class, 'saveConnections'])->middleware('perm:link_exam.view');
        Route::post('/examinations/exams', [ExaminationController::class, 'storeExam'])->middleware('perm:exam.add');
        Route::put('/examinations/exams/{exam}', [ExaminationController::class, 'updateExam'])->middleware('perm:exam.edit');
        Route::delete('/examinations/exams/{exam}', [ExaminationController::class, 'destroyExam'])->middleware('perm:exam.delete');
        Route::get('/examinations/exams/{exam}/subjects', [ExaminationController::class, 'subjectsIndex'])->middleware('perm:exam_subject.view,exam_schedule.view');
        Route::post('/examinations/exams/{exam}/subjects', [ExaminationController::class, 'saveSubjects'])->middleware('perm:exam_subject.view');
        Route::get('/examinations/exams/{exam}/students', [ExaminationController::class, 'studentsIndex'])->middleware('perm:exam_assign_view_student.view');
        Route::post('/examinations/exams/{exam}/students', [ExaminationController::class, 'saveStudents'])->middleware('perm:exam_assign_view_student.view');
        Route::get('/examinations/exams/{exam}/marks', [ExaminationController::class, 'marksIndex'])->middleware('perm:exam_marks.view');
        Route::post('/examinations/exams/{exam}/marks', [ExaminationController::class, 'saveMarks'])->middleware('perm:exam_marks.view');
        Route::post('/examinations/exams/{exam}/remarks', [ExaminationController::class, 'saveRemarks'])->middleware('perm:exam_marks.view');
        Route::post('/examinations/exams/{exam}/rank', [ExaminationController::class, 'generateRank'])->middleware('perm:generate_rank.view');
        Route::get('/examinations/results', [ExaminationController::class, 'resultsIndex'])->middleware('perm:exam_result.view,print_marksheet.view');
        Route::post('/examinations/grades', [ExaminationController::class, 'storeGrade'])->middleware('perm:marks_grade.add');
        Route::put('/examinations/grades/{grade}', [ExaminationController::class, 'updateGrade'])->middleware('perm:marks_grade.edit');
        Route::delete('/examinations/grades/{grade}', [ExaminationController::class, 'destroyGrade'])->middleware('perm:marks_grade.delete');
        Route::post('/examinations/divisions', [ExaminationController::class, 'storeDivision'])->middleware('perm:marks_division.add');
        Route::put('/examinations/divisions/{division}', [ExaminationController::class, 'updateDivision'])->middleware('perm:marks_division.edit');
        Route::delete('/examinations/divisions/{division}', [ExaminationController::class, 'destroyDivision'])->middleware('perm:marks_division.delete');
        Route::post('/examinations/admit-cards', [ExaminationController::class, 'storeAdmitCard'])->middleware('perm:design_admit_card.add');
        Route::put('/examinations/admit-cards/{admitCard}', [ExaminationController::class, 'updateAdmitCard'])->middleware('perm:design_admit_card.edit');
        Route::post('/examinations/admit-cards/{admitCard}/activate', [ExaminationController::class, 'activateAdmitCard'])->middleware('perm:design_admit_card.edit');
        Route::delete('/examinations/admit-cards/{admitCard}', [ExaminationController::class, 'destroyAdmitCard'])->middleware('perm:design_admit_card.delete');
        Route::post('/examinations/marksheets', [ExaminationController::class, 'storeMarksheet'])->middleware('perm:design_marksheet.add');
        Route::put('/examinations/marksheets/{marksheet}', [ExaminationController::class, 'updateMarksheet'])->middleware('perm:design_marksheet.edit');
        Route::delete('/examinations/marksheets/{marksheet}', [ExaminationController::class, 'destroyMarksheet'])->middleware('perm:design_marksheet.delete');

        Route::prefix('calendar')->group(function () {
            Route::get('/bootstrap', [CalendarTodoController::class, 'bootstrap'])->middleware('perm:calendar_to_do_list.view');
            Route::post('/events', [CalendarTodoController::class, 'storeEvent'])->middleware('perm:calendar_to_do_list.add');
            Route::put('/events/{event}', [CalendarTodoController::class, 'updateEvent'])->middleware('perm:calendar_to_do_list.edit');
            Route::delete('/events/{event}', [CalendarTodoController::class, 'destroyEvent'])->middleware('perm:calendar_to_do_list.delete');
            Route::post('/todos', [CalendarTodoController::class, 'storeTodo'])->middleware('perm:calendar_to_do_list.add');
            Route::put('/todos/{todo}', [CalendarTodoController::class, 'updateTodo'])->middleware('perm:calendar_to_do_list.edit');
            Route::delete('/todos/{todo}', [CalendarTodoController::class, 'destroyTodo'])->middleware('perm:calendar_to_do_list.delete');
        });

        Route::prefix('annual-calendar')->group(function () {
            Route::get('/bootstrap', [AnnualCalendarController::class, 'bootstrap'])->middleware('perm:annual_calendar.view,holiday_type.view');
            Route::post('/types', [AnnualCalendarController::class, 'storeType'])->middleware('perm:holiday_type.add');
            Route::put('/types/{holidayType}', [AnnualCalendarController::class, 'updateType'])->middleware('perm:holiday_type.edit');
            Route::delete('/types/{holidayType}', [AnnualCalendarController::class, 'destroyType'])->middleware('perm:holiday_type.delete');
            Route::post('/holidays', [AnnualCalendarController::class, 'storeHoliday'])->middleware('perm:annual_calendar.add');
            Route::put('/holidays/{holiday}', [AnnualCalendarController::class, 'updateHoliday'])->middleware('perm:annual_calendar.edit');
            Route::delete('/holidays/{holiday}', [AnnualCalendarController::class, 'destroyHoliday'])->middleware('perm:annual_calendar.delete');
        });

        Route::prefix('homework')->group(function () {
            Route::get('/bootstrap', [HomeworkController::class, 'bootstrap'])->middleware('perm:homework.view,daily_assignment.view,homework_evaluation.view');
            Route::post('/upload', [HomeworkController::class, 'upload'])->middleware('perm:homework.add,homework.edit');
            Route::post('/items', [HomeworkController::class, 'storeHomework'])->middleware('perm:homework.add');
            Route::put('/items/{homework}', [HomeworkController::class, 'updateHomework'])->middleware('perm:homework.edit');
            Route::post('/items/{homework}/evaluate', [HomeworkController::class, 'evaluateHomework'])->middleware('perm:homework_evaluation.view');
            Route::delete('/items/{homework}', [HomeworkController::class, 'destroyHomework'])->middleware('perm:homework.delete');
            Route::post('/assignments', [HomeworkController::class, 'storeAssignment'])->middleware('perm:daily_assignment.view');
            Route::put('/assignments/{assignment}', [HomeworkController::class, 'updateAssignment'])->middleware('perm:daily_assignment.view');
            Route::delete('/assignments/{assignment}', [HomeworkController::class, 'destroyAssignment'])->middleware('perm:daily_assignment.view');
        });

        Route::prefix('download-center')->group(function () {
            Route::get('/bootstrap', [DownloadCenterController::class, 'bootstrap'])->middleware('perm:upload_content.view,content_share_list.view,video_tutorial.view,content_type.view');
            Route::post('/types', [DownloadCenterController::class, 'storeType'])->middleware('perm:content_type.add');
            Route::put('/types/{contentType}', [DownloadCenterController::class, 'updateType'])->middleware('perm:content_type.edit');
            Route::delete('/types/{contentType}', [DownloadCenterController::class, 'destroyType'])->middleware('perm:content_type.delete');
            Route::post('/contents', [DownloadCenterController::class, 'uploadContent'])->middleware('perm:upload_content.add');
            Route::delete('/contents/{content}', [DownloadCenterController::class, 'destroyContent'])->middleware('perm:upload_content.delete');
            Route::post('/shares', [DownloadCenterController::class, 'storeShare'])->middleware('perm:content_share_list.view,upload_content.view');
            Route::delete('/shares/{share}', [DownloadCenterController::class, 'destroyShare'])->middleware('perm:content_share_list.delete');
            Route::post('/videos', [DownloadCenterController::class, 'storeVideo'])->middleware('perm:video_tutorial.add');
            Route::put('/videos/{video}', [DownloadCenterController::class, 'updateVideo'])->middleware('perm:video_tutorial.edit');
            Route::delete('/videos/{video}', [DownloadCenterController::class, 'destroyVideo'])->middleware('perm:video_tutorial.delete');
        });

        Route::prefix('library')->group(function () {
            Route::get('/bootstrap', [LibraryController::class, 'bootstrap'])->middleware('perm:books.view,issue_return.view,add_student.view,add_staff_member.view');
            Route::post('/books', [LibraryController::class, 'storeBook'])->middleware('perm:books.add');
            Route::put('/books/{book}', [LibraryController::class, 'updateBook'])->middleware('perm:books.edit');
            Route::delete('/books/{book}', [LibraryController::class, 'destroyBook'])->middleware('perm:books.delete');
            Route::get('/books/sample-csv', [LibraryController::class, 'sampleCsv'])->middleware('perm:books.add,import_book.view');
            Route::post('/books/import', [LibraryController::class, 'importBooks'])->middleware('perm:books.add,import_book.view');
            Route::post('/members', [LibraryController::class, 'addMember'])->middleware('perm:add_student.view,add_staff_member.view');
            Route::delete('/members/{member}', [LibraryController::class, 'surrenderMember'])->middleware('perm:add_student.view,add_staff_member.view');
            Route::get('/members/{member}/issues', [LibraryController::class, 'memberIssues'])->middleware('perm:issue_return.view');
            Route::post('/members/{member}/issue', [LibraryController::class, 'issueBook'])->middleware('perm:issue_return.view');
            Route::post('/issues/{issue}/return', [LibraryController::class, 'returnBook'])->middleware('perm:issue_return.view');
        });

        Route::prefix('inventory')->group(function () {
            Route::get('/bootstrap', [InventoryController::class, 'bootstrap'])->middleware('perm:issue_item.view,item_stock.view,item.view,item_category.view,store.view,supplier.view');
            Route::post('/upload', [InventoryController::class, 'uploadAttachment'])->middleware('perm:item_stock.add,item_stock.edit');
            Route::post('/categories', [InventoryController::class, 'storeCategory'])->middleware('perm:item_category.add');
            Route::put('/categories/{category}', [InventoryController::class, 'updateCategory'])->middleware('perm:item_category.edit');
            Route::delete('/categories/{category}', [InventoryController::class, 'destroyCategory'])->middleware('perm:item_category.delete');
            Route::post('/stores', [InventoryController::class, 'storeStore'])->middleware('perm:store.add');
            Route::put('/stores/{store}', [InventoryController::class, 'updateStore'])->middleware('perm:store.edit');
            Route::delete('/stores/{store}', [InventoryController::class, 'destroyStore'])->middleware('perm:store.delete');
            Route::post('/suppliers', [InventoryController::class, 'storeSupplier'])->middleware('perm:supplier.add');
            Route::put('/suppliers/{supplier}', [InventoryController::class, 'updateSupplier'])->middleware('perm:supplier.edit');
            Route::delete('/suppliers/{supplier}', [InventoryController::class, 'destroySupplier'])->middleware('perm:supplier.delete');
            Route::post('/items', [InventoryController::class, 'storeItem'])->middleware('perm:item.add');
            Route::put('/items/{item}', [InventoryController::class, 'updateItem'])->middleware('perm:item.edit');
            Route::delete('/items/{item}', [InventoryController::class, 'destroyItem'])->middleware('perm:item.delete');
            Route::post('/stocks', [InventoryController::class, 'storeStock'])->middleware('perm:item_stock.add');
            Route::put('/stocks/{stock}', [InventoryController::class, 'updateStock'])->middleware('perm:item_stock.edit');
            Route::delete('/stocks/{stock}', [InventoryController::class, 'destroyStock'])->middleware('perm:item_stock.delete');
            Route::post('/issues', [InventoryController::class, 'storeIssue'])->middleware('perm:issue_item.add');
            Route::post('/issues/{issue}/return', [InventoryController::class, 'returnIssue'])->middleware('perm:issue_item.view,issue_item.edit');
            Route::delete('/issues/{issue}', [InventoryController::class, 'destroyIssue'])->middleware('perm:issue_item.delete');
        });

        Route::prefix('hostel')->group(function () {
            Route::get('/bootstrap', [HostelController::class, 'bootstrap'])->middleware('perm:hostel.view,room_type.view,hostel_rooms.view');
            Route::post('/hostels', [HostelController::class, 'storeHostel'])->middleware('perm:hostel.add');
            Route::put('/hostels/{hostel}', [HostelController::class, 'updateHostel'])->middleware('perm:hostel.edit');
            Route::delete('/hostels/{hostel}', [HostelController::class, 'destroyHostel'])->middleware('perm:hostel.delete');
            Route::post('/room-types', [HostelController::class, 'storeRoomType'])->middleware('perm:room_type.add');
            Route::put('/room-types/{roomType}', [HostelController::class, 'updateRoomType'])->middleware('perm:room_type.edit');
            Route::delete('/room-types/{roomType}', [HostelController::class, 'destroyRoomType'])->middleware('perm:room_type.delete');
            Route::post('/rooms', [HostelController::class, 'storeRoom'])->middleware('perm:hostel_rooms.add');
            Route::put('/rooms/{room}', [HostelController::class, 'updateRoom'])->middleware('perm:hostel_rooms.edit');
            Route::delete('/rooms/{room}', [HostelController::class, 'destroyRoom'])->middleware('perm:hostel_rooms.delete');
        });
    });
});
