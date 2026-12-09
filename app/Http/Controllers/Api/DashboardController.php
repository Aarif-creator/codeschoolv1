<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdmissionEnquiry;
use App\Models\AnnualHoliday;
use App\Models\CalendarEvent;
use App\Models\FinanceEntry;
use App\Models\FinanceHead;
use App\Models\HrPayroll;
use App\Models\HrStaff;
use App\Models\HrStaffAttendance;
use App\Models\HrStaffLeave;
use App\Models\OnlineAdmission;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentFee;
use App\Models\StudentLeave;
use App\Models\TodoItem;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function summary(): JsonResponse
    {
        $activeStudents = Student::where('status', 'Active')->count();
        $disabledStudents = Student::where('status', '!=', 'Active')->count();
        $onlinePending = OnlineAdmission::where('enrolled', false)->count();

        $activeStaff = HrStaff::where('status', 'active')->count();
        $staffAttDate = HrStaffAttendance::max('date') ?: date('Y-m-d');
        $staffPresent = HrStaffAttendance::where('date', $staffAttDate)->where('status', 'Present')->count();

        $usersCount = User::count();
        $onlineTotal = $usersCount + $staffPresent;

        $feesPaidTotal = (float) StudentFee::sum('paid');
        $feesAssignedTotal = (float) StudentFee::sum('amount');
        $feesDiscountTotal = (float) StudentFee::sum('discount');
        $feesNetTarget = max(0, $feesAssignedTotal - $feesDiscountTotal);
        $feePct = $feesNetTarget > 0 ? round(($feesPaidTotal / $feesNetTarget) * 100) : 0;

        $otherIncomeTotal = (float) FinanceEntry::where('kind', 'income')->sum('amount');
        $totalIncome = $feesPaidTotal + $otherIncomeTotal;

        $financeExpenseTotal = (float) FinanceEntry::where('kind', 'expense')->sum('amount');
        $payrollPaidTotal = (float) HrPayroll::where('status', 'Paid')->sum('net_salary');
        $totalExpense = $financeExpenseTotal + $payrollPaidTotal;

        $netBalance = $totalIncome - $totalExpense;

        // Ratios
        $totalFeeRows = StudentFee::count();
        $awaitingFeeRows = StudentFee::whereRaw('(amount - discount + fine - paid) > 0')->count();
        $awaitingPct = $totalFeeRows > 0 ? round(($awaitingFeeRows / $totalFeeRows) * 100) : 0;

        $totalLeads = AdmissionEnquiry::count();
        $convertedLeads = AdmissionEnquiry::whereIn('status', ['Won', 'Converted', 'Admitted', 'Passive'])->count();
        $leadsPct = $totalLeads > 0 ? round(($convertedLeads / $totalLeads) * 100) : 0;

        $staffApprovedLeaves = HrStaffLeave::where('status', 'Approved')->count();
        $staffLeavePct = $activeStaff > 0 ? round(($staffApprovedLeaves / $activeStaff) * 100) : 0;

        $studentApprovedLeaves = StudentLeave::where('status', 'Approve')->count();
        $studentLeavePct = $activeStudents > 0 ? round(($studentApprovedLeaves / $activeStudents) * 100) : 0;

        // Student Attendance Breakdown (latest recorded date or today)
        $attDate = StudentAttendance::max('date') ?: date('Y-m-d');
        $attRows = StudentAttendance::where('date', $attDate)->get();
        $attTotal = $attRows->count();
        $cntPresent = $attRows->where('status', 'Present')->count();
        $cntAbsent = $attRows->where('status', 'Absent')->count();
        $cntLate = $attRows->where('status', 'Late')->count();
        $cntHalf = $attRows->where('status', 'Half Day')->count();

        $pct = fn (int $n) => $attTotal > 0 ? (int) round(($n / $attTotal) * 100) : 0;

        // Last 7 months bar & area data (in $k)
        $monthlyBars = [];
        $allFees = StudentFee::where('paid', '>', 0)->get(['paid', 'paid_date', 'updated_at']);
        $allFinance = FinanceEntry::get(['kind', 'amount', 'date']);
        $allPayrolls = HrPayroll::where('status', 'Paid')->get(['net_salary', 'month', 'year']);

        for ($i = 6; $i >= 0; $i--) {
            $dt = Carbon::now()->subMonths($i);
            $ym = $dt->format('Y-m');
            $mLabel = $dt->format('M');
            $monthName = $dt->format('F');
            $yearNum = (int) $dt->format('Y');

            $monthFee = $allFees->filter(function ($f) use ($ym) {
                $d = $f->paid_date ?: ($f->updated_at ? $f->updated_at->format('Y-m-d') : '');
                return str_starts_with((string) $d, $ym);
            })->sum('paid');

            $monthInc = $allFinance->filter(fn ($e) => $e->kind === 'income' && str_starts_with((string) $e->date, $ym))->sum('amount');
            $monthExp = $allFinance->filter(fn ($e) => $e->kind === 'expense' && str_starts_with((string) $e->date, $ym))->sum('amount');
            $monthPay = $allPayrolls->filter(fn ($p) => strtolower((string) $p->month) === strtolower($monthName) && (int) $p->year === $yearNum)->sum('net_salary');

            $monthlyBars[] = [
                'm' => $mLabel,
                'fee' => round(((float) $monthFee + (float) $monthInc) / 1000, 1),
                'exp' => round(((float) $monthExp + (float) $monthPay) / 1000, 1),
            ];
        }

        // Income & Expense Donuts
        $palette = ['#0d9488', '#f59e0b', '#6366f1', '#10b981', '#0ea5e9', '#f97316', '#a855f7'];
        $heads = FinanceHead::all()->keyBy('id');

        $incomeSlices = [];
        if ($feesPaidTotal > 0) {
            $incomeSlices[] = ['label' => 'Tuition Fees', 'val' => round($feesPaidTotal, 2), 'color' => $palette[0]];
        }
        $incByHead = FinanceEntry::where('kind', 'income')->get()->groupBy('head_id');
        $idx = 1;
        foreach ($incByHead as $headId => $items) {
            $incomeSlices[] = [
                'label' => $heads->get($headId)?->name ?? 'Other Income',
                'val' => round((float) $items->sum('amount'), 2),
                'color' => $palette[$idx % count($palette)],
            ];
            $idx++;
        }
        if (empty($incomeSlices)) {
            $incomeSlices[] = ['label' => 'No Income Yet', 'val' => 1, 'color' => '#cbd5e1'];
        }

        $expenseSlices = [];
        if ($payrollPaidTotal > 0) {
            $expenseSlices[] = ['label' => 'Staff Payroll', 'val' => round($payrollPaidTotal, 2), 'color' => '#6366f1'];
        }
        $expByHead = FinanceEntry::where('kind', 'expense')->get()->groupBy('head_id');
        $eIdx = 1;
        foreach ($expByHead as $headId => $items) {
            $expenseSlices[] = [
                'label' => $heads->get($headId)?->name ?? 'Other Expense',
                'val' => round((float) $items->sum('amount'), 2),
                'color' => $palette[$eIdx % count($palette)],
            ];
            $eIdx++;
        }
        if (empty($expenseSlices)) {
            $expenseSlices[] = ['label' => 'No Expenses Yet', 'val' => 1, 'color' => '#cbd5e1'];
        }

        // Recent Admissions & Fee Ledger
        $studentsById = Student::all()->keyBy('id');
        $ledger = StudentFee::orderByDesc('id')->limit(8)->get()->map(function ($fee) use ($studentsById) {
            $stu = $studentsById->get($fee->student_id);
            $due = (float) $fee->amount - (float) $fee->discount + (float) $fee->fine - (float) $fee->paid;
            $status = $due <= 0.01 ? 'Paid' : ((float) $fee->paid > 0 ? 'Pending' : 'Overdue');
            if ($status === 'Overdue' && $fee->due_date && $fee->due_date >= date('Y-m-d')) {
                $status = 'Pending';
            }

            return [
                'id' => $stu ? $stu->admission_no : ('FEE-'.$fee->id),
                'studentId' => $fee->student_id,
                'student' => $stu ? trim($stu->first_name.' '.$stu->last_name) : 'Student #'.$fee->student_id,
                'grade' => $stu ? ($stu->class_name.' - '.$stu->section) : '—',
                'type' => $fee->name,
                'amount' => '$'.number_format((float) $fee->amount, 0),
                'status' => $status,
            ];
        })->values();

        return response()->json([
            'kpis' => [
                ['title' => 'Total Students', 'value' => number_format($activeStudents), 'delta' => "{$onlinePending} pending • {$disabledStudents} disabled", 'tone' => 'meta-up', 'tint' => 'tint-orange', 'ic' => 'ic-orange', 'icon' => 'users'],
                ['title' => 'Active Staff', 'value' => number_format($activeStaff), 'delta' => "{$staffPresent} present ({$staffAttDate})", 'tone' => 'meta-up', 'tint' => 'tint-blue', 'ic' => 'ic-blue', 'icon' => 'briefcase'],
                ['title' => 'Online Now', 'value' => number_format($onlineTotal), 'delta' => "{$usersCount} users • {$staffPresent} staff", 'tone' => 'meta-up', 'tint' => 'tint-purple', 'ic' => 'ic-purple', 'icon' => 'wifi'],
                ['title' => 'Fee Collected', 'value' => '$'.number_format($feesPaidTotal, 0), 'delta' => "{$feePct}% of $".number_format($feesNetTarget, 0).' target', 'tone' => 'meta-up', 'tint' => 'tint-teal', 'ic' => 'ic-teal', 'icon' => 'card'],
                ['title' => 'Expenses', 'value' => '$'.number_format($totalExpense, 0), 'delta' => 'Finance + Paid Payroll', 'tone' => 'meta-warn', 'tint' => 'tint-green', 'ic' => 'ic-green', 'icon' => 'receipt'],
                ['title' => 'Net Balance', 'value' => ($netBalance < 0 ? '-$' : '$').number_format(abs($netBalance), 0), 'delta' => 'Total Income minus Expenses', 'tone' => $netBalance >= 0 ? 'meta-up' : 'meta-warn', 'tint' => 'tint-sky', 'ic' => 'ic-sky', 'icon' => 'wallet'],
            ],
            'ratios' => [
                ['label' => 'Fees Awaiting Payment', 'val' => "{$awaitingFeeRows} / {$totalFeeRows}", 'pct' => $awaitingPct, 'color' => 'var(--sky)'],
                ['label' => 'Converted Leads', 'val' => "{$convertedLeads} / {$totalLeads}", 'pct' => $leadsPct, 'color' => 'var(--orange)'],
                ['label' => 'Staff Approved Leave', 'val' => "{$staffApprovedLeaves} / {$activeStaff}", 'pct' => $staffLeavePct, 'color' => 'var(--purple)'],
                ['label' => 'Student Approved Leave', 'val' => "{$studentApprovedLeaves} / {$activeStudents}", 'pct' => $studentLeavePct, 'color' => 'var(--emerald)'],
            ],
            'attendance' => [
                'date' => $attDate,
                'present' => $pct($cntPresent),
                'absent' => $pct($cntAbsent),
                'late' => $pct($cntLate),
                'half' => $pct($cntHalf),
                'presentCount' => "{$cntPresent} / {$activeStudents}",
                'staffOnline' => "{$staffPresent} / {$activeStaff}",
                'usersOnline' => (string) $usersCount,
            ],
            'monthlyBars' => $monthlyBars,
            'incomeSlices' => $incomeSlices,
            'expenseSlices' => $expenseSlices,
            'ledger' => $ledger,
            'calendarHolidays' => AnnualHoliday::with('holidayType:id,name')->orderBy('from_date')->get(),
            'calendarEvents' => CalendarEvent::whereIn('event_type', ['public', 'sameforall', 'protected'])->orderBy('start_at')->get(),
            'pendingTodoCount' => TodoItem::where('is_completed', false)->count(),
        ]);
    }
}
