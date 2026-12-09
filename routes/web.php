<?php

use App\Http\Controllers\Api\AcademicsController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommunicateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExaminationController;
use App\Http\Controllers\Api\FeeController;
use App\Http\Controllers\Api\FinanceController;
use App\Http\Controllers\Api\FrontOfficeController;
use App\Http\Controllers\Api\HrController;
use App\Http\Controllers\Api\LessonPlanController;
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
            Route::get('/bootstrap', [CommunicateController::class, 'bootstrap']);
            Route::post('/upload', [CommunicateController::class, 'upload']);
            Route::post('/notices', [CommunicateController::class, 'storeNotice']);
            Route::put('/notices/{notice}', [CommunicateController::class, 'updateNotice']);
            Route::delete('/notices/{notice}', [CommunicateController::class, 'destroyNotice']);
            Route::post('/notices/bulk-delete', [CommunicateController::class, 'bulkDeleteNotices']);
            Route::post('/templates/{channel}', [CommunicateController::class, 'storeTemplate']);
            Route::put('/templates/{template}', [CommunicateController::class, 'updateTemplate']);
            Route::delete('/templates/{template}', [CommunicateController::class, 'destroyTemplate']);
            Route::post('/send', [CommunicateController::class, 'sendMessage']);
            Route::post('/logs/{log}/trigger', [CommunicateController::class, 'triggerScheduled']);
            Route::delete('/logs/{log}', [CommunicateController::class, 'destroyLog']);
            Route::post('/logs/bulk-delete', [CommunicateController::class, 'bulkDeleteLogs']);
            Route::post('/credentials', [CommunicateController::class, 'sendCredentials']);
        });

        Route::prefix('lesson-plan')->group(function () {
            Route::get('/bootstrap', [LessonPlanController::class, 'bootstrap']);
            Route::post('/upload', [LessonPlanController::class, 'upload']);
            Route::post('/lessons', [LessonPlanController::class, 'storeLessons']);
            Route::put('/lessons/{lesson}', [LessonPlanController::class, 'updateLesson']);
            Route::delete('/lessons/{lesson}', [LessonPlanController::class, 'destroyLesson']);
            Route::post('/topics', [LessonPlanController::class, 'storeTopics']);
            Route::put('/topics/{topic}', [LessonPlanController::class, 'updateTopic']);
            Route::post('/topics/{topic}/status', [LessonPlanController::class, 'toggleTopicStatus']);
            Route::delete('/topics/{topic}', [LessonPlanController::class, 'destroyTopic']);
            Route::post('/copy', [LessonPlanController::class, 'copyLessons']);
            Route::post('/syllabi', [LessonPlanController::class, 'storeSyllabus']);
            Route::put('/syllabi/{syllabus}', [LessonPlanController::class, 'updateSyllabus']);
            Route::delete('/syllabi/{syllabus}', [LessonPlanController::class, 'destroySyllabus']);
            Route::post('/syllabi/{syllabus}/comments', [LessonPlanController::class, 'addComment']);
        });
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::put('/auth/password', [AuthController::class, 'updatePassword']);
        Route::get('/roles', [RoleController::class, 'index']);
        Route::post('/roles', [RoleController::class, 'store']);
        Route::put('/roles/{role}', [RoleController::class, 'update']);
        Route::delete('/roles/{role}', [RoleController::class, 'destroy']);

        Route::put('/settings/{group}', [SettingController::class, 'update']);
        Route::post('/settings/upload', [SettingController::class, 'upload']);

        Route::get('/students/bootstrap', [StudentController::class, 'bootstrap']);
        Route::post('/students', [StudentController::class, 'store']);
        Route::put('/students/{student}', [StudentController::class, 'update']);
        Route::post('/students/bulk-delete', [StudentController::class, 'bulkDelete']);
        Route::get('/students/import/sample', [StudentController::class, 'importSample']);
        Route::post('/students/import', [StudentController::class, 'importCsv']);
        Route::post('/students/online/{onlineAdmission}/enroll', [StudentController::class, 'enrollOnline']);
        Route::delete('/students/online/{onlineAdmission}', [StudentController::class, 'destroyOnline']);
        Route::post('/students/meta/{type}', [StudentController::class, 'storeMeta']);
        Route::put('/students/meta/{type}/{id}', [StudentController::class, 'updateMeta']);
        Route::delete('/students/meta/{type}/{id}', [StudentController::class, 'destroyMeta']);

        Route::get('/fees/bootstrap', [FeeController::class, 'bootstrap']);
        Route::put('/fees/ledgers/{studentId}', [FeeController::class, 'syncLedger']);
        Route::put('/fees/offline/{offlinePayment}', [FeeController::class, 'updateOffline']);
        Route::post('/fees/catalog/{type}', [FeeController::class, 'storeCatalog']);
        Route::put('/fees/catalog/{type}/{id}', [FeeController::class, 'updateCatalog']);
        Route::delete('/fees/catalog/{type}/{id}', [FeeController::class, 'destroyCatalog']);
        Route::put('/fees/state/{key}', [FeeController::class, 'saveState']);

        Route::get('/front-office/bootstrap', [FrontOfficeController::class, 'bootstrap']);
        Route::post('/front-office/upload', [FrontOfficeController::class, 'upload']);
        Route::post('/front-office/lookups/{type}', [FrontOfficeController::class, 'storeLookup']);
        Route::put('/front-office/lookups/{lookup}', [FrontOfficeController::class, 'updateLookup']);
        Route::delete('/front-office/lookups/{lookup}', [FrontOfficeController::class, 'destroyLookup']);
        Route::post('/front-office/enquiries', [FrontOfficeController::class, 'storeEnquiry']);
        Route::put('/front-office/enquiries/{enquiry}', [FrontOfficeController::class, 'updateEnquiry']);
        Route::post('/front-office/enquiries/{enquiry}/follow-up', [FrontOfficeController::class, 'addFollowUp']);
        Route::delete('/front-office/enquiries/{enquiry}', [FrontOfficeController::class, 'destroyEnquiry']);
        Route::post('/front-office/visitors', [FrontOfficeController::class, 'storeVisitor']);
        Route::put('/front-office/visitors/{visitor}', [FrontOfficeController::class, 'updateVisitor']);
        Route::delete('/front-office/visitors/{visitor}', [FrontOfficeController::class, 'destroyVisitor']);
        Route::post('/front-office/calls', [FrontOfficeController::class, 'storeCall']);
        Route::put('/front-office/calls/{call}', [FrontOfficeController::class, 'updateCall']);
        Route::delete('/front-office/calls/{call}', [FrontOfficeController::class, 'destroyCall']);
        Route::post('/front-office/postal/{direction}', [FrontOfficeController::class, 'storePostal']);
        Route::put('/front-office/postal/{postal}', [FrontOfficeController::class, 'updatePostal']);
        Route::delete('/front-office/postal/{postal}', [FrontOfficeController::class, 'destroyPostal']);
        Route::post('/front-office/complaints', [FrontOfficeController::class, 'storeComplaint']);
        Route::put('/front-office/complaints/{complaint}', [FrontOfficeController::class, 'updateComplaint']);
        Route::delete('/front-office/complaints/{complaint}', [FrontOfficeController::class, 'destroyComplaint']);

        Route::get('/finance/bootstrap', [FinanceController::class, 'bootstrap']);
        Route::post('/finance/heads/{kind}', [FinanceController::class, 'storeHead']);
        Route::put('/finance/heads/{head}', [FinanceController::class, 'updateHead']);
        Route::delete('/finance/heads/{head}', [FinanceController::class, 'destroyHead']);
        Route::post('/finance/entries/{kind}', [FinanceController::class, 'storeEntry']);
        Route::put('/finance/entries/{entry}', [FinanceController::class, 'updateEntry']);
        Route::delete('/finance/entries/{entry}', [FinanceController::class, 'destroyEntry']);

        Route::get('/attendance/bootstrap', [AttendanceController::class, 'bootstrap']);
        Route::get('/attendance/records', [AttendanceController::class, 'index']);
        Route::post('/attendance/records', [AttendanceController::class, 'saveBulk']);
        Route::post('/attendance/upload', [AttendanceController::class, 'upload']);
        Route::post('/attendance/leaves', [AttendanceController::class, 'storeLeave']);
        Route::put('/attendance/leaves/{leave}', [AttendanceController::class, 'updateLeave']);
        Route::delete('/attendance/leaves/{leave}', [AttendanceController::class, 'destroyLeave']);

        Route::get('/academics/bootstrap', [AcademicsController::class, 'bootstrap']);
        Route::post('/academics/sections', [AcademicsController::class, 'storeSection']);
        Route::put('/academics/sections/{section}', [AcademicsController::class, 'updateSection']);
        Route::delete('/academics/sections/{section}', [AcademicsController::class, 'destroySection']);
        Route::post('/academics/classes', [AcademicsController::class, 'storeClass']);
        Route::put('/academics/classes/{academicClass}', [AcademicsController::class, 'updateClass']);
        Route::delete('/academics/classes/{academicClass}', [AcademicsController::class, 'destroyClass']);
        Route::post('/academics/subjects', [AcademicsController::class, 'storeSubject']);
        Route::put('/academics/subjects/{subject}', [AcademicsController::class, 'updateSubject']);
        Route::delete('/academics/subjects/{subject}', [AcademicsController::class, 'destroySubject']);
        Route::post('/academics/subject-groups', [AcademicsController::class, 'storeSubjectGroup']);
        Route::put('/academics/subject-groups/{subjectGroup}', [AcademicsController::class, 'updateSubjectGroup']);
        Route::delete('/academics/subject-groups/{subjectGroup}', [AcademicsController::class, 'destroySubjectGroup']);
        Route::post('/academics/class-teachers', [AcademicsController::class, 'storeClassTeacher']);
        Route::delete('/academics/class-teachers/{classTeacher}', [AcademicsController::class, 'destroyClassTeacher']);
        Route::post('/academics/timetables', [AcademicsController::class, 'saveTimetable']);
        Route::post('/academics/promote', [AcademicsController::class, 'promoteStudents']);

        Route::get('/hr/bootstrap', [HrController::class, 'bootstrap']);
        Route::post('/hr/upload', [HrController::class, 'upload']);
        Route::post('/hr/lookups/{type}', [HrController::class, 'storeLookup']);
        Route::put('/hr/lookups/{lookup}', [HrController::class, 'updateLookup']);
        Route::delete('/hr/lookups/{lookup}', [HrController::class, 'destroyLookup']);
        Route::post('/hr/staff', [HrController::class, 'storeStaff']);
        Route::put('/hr/staff/{staff}', [HrController::class, 'updateStaff']);
        Route::put('/hr/staff/{staff}/status', [HrController::class, 'toggleStaffStatus']);
        Route::delete('/hr/staff/{staff}', [HrController::class, 'destroyStaff']);
        Route::get('/hr/attendance', [HrController::class, 'attendanceIndex']);
        Route::post('/hr/attendance', [HrController::class, 'saveAttendance']);
        Route::get('/hr/payroll', [HrController::class, 'payrollIndex']);
        Route::post('/hr/payroll/generate', [HrController::class, 'generatePayroll']);
        Route::post('/hr/payroll/{payroll}/pay', [HrController::class, 'payPayroll']);
        Route::delete('/hr/payroll/{payroll}', [HrController::class, 'revertPayroll']);
        Route::post('/hr/leaves', [HrController::class, 'storeLeave']);
        Route::put('/hr/leaves/{leave}', [HrController::class, 'updateLeave']);
        Route::delete('/hr/leaves/{leave}', [HrController::class, 'destroyLeave']);
        Route::put('/hr/ratings/{rating}', [HrController::class, 'updateRatingStatus']);
        Route::delete('/hr/ratings/{rating}', [HrController::class, 'destroyRating']);

        Route::get('/examinations/bootstrap', [ExaminationController::class, 'bootstrap']);
        Route::post('/examinations/upload', [ExaminationController::class, 'upload']);
        Route::post('/examinations/groups', [ExaminationController::class, 'storeGroup']);
        Route::put('/examinations/groups/{group}', [ExaminationController::class, 'updateGroup']);
        Route::delete('/examinations/groups/{group}', [ExaminationController::class, 'destroyGroup']);
        Route::post('/examinations/groups/{group}/connections', [ExaminationController::class, 'saveConnections']);
        Route::post('/examinations/exams', [ExaminationController::class, 'storeExam']);
        Route::put('/examinations/exams/{exam}', [ExaminationController::class, 'updateExam']);
        Route::delete('/examinations/exams/{exam}', [ExaminationController::class, 'destroyExam']);
        Route::get('/examinations/exams/{exam}/subjects', [ExaminationController::class, 'subjectsIndex']);
        Route::post('/examinations/exams/{exam}/subjects', [ExaminationController::class, 'saveSubjects']);
        Route::get('/examinations/exams/{exam}/students', [ExaminationController::class, 'studentsIndex']);
        Route::post('/examinations/exams/{exam}/students', [ExaminationController::class, 'saveStudents']);
        Route::get('/examinations/exams/{exam}/marks', [ExaminationController::class, 'marksIndex']);
        Route::post('/examinations/exams/{exam}/marks', [ExaminationController::class, 'saveMarks']);
        Route::post('/examinations/exams/{exam}/remarks', [ExaminationController::class, 'saveRemarks']);
        Route::post('/examinations/exams/{exam}/rank', [ExaminationController::class, 'generateRank']);
        Route::get('/examinations/results', [ExaminationController::class, 'resultsIndex']);
        Route::post('/examinations/grades', [ExaminationController::class, 'storeGrade']);
        Route::put('/examinations/grades/{grade}', [ExaminationController::class, 'updateGrade']);
        Route::delete('/examinations/grades/{grade}', [ExaminationController::class, 'destroyGrade']);
        Route::post('/examinations/divisions', [ExaminationController::class, 'storeDivision']);
        Route::put('/examinations/divisions/{division}', [ExaminationController::class, 'updateDivision']);
        Route::delete('/examinations/divisions/{division}', [ExaminationController::class, 'destroyDivision']);
        Route::post('/examinations/admit-cards', [ExaminationController::class, 'storeAdmitCard']);
        Route::put('/examinations/admit-cards/{admitCard}', [ExaminationController::class, 'updateAdmitCard']);
        Route::post('/examinations/admit-cards/{admitCard}/activate', [ExaminationController::class, 'activateAdmitCard']);
        Route::delete('/examinations/admit-cards/{admitCard}', [ExaminationController::class, 'destroyAdmitCard']);
        Route::post('/examinations/marksheets', [ExaminationController::class, 'storeMarksheet']);
        Route::put('/examinations/marksheets/{marksheet}', [ExaminationController::class, 'updateMarksheet']);
        Route::delete('/examinations/marksheets/{marksheet}', [ExaminationController::class, 'destroyMarksheet']);
    });
});
