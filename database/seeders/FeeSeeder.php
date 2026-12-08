<?php

namespace Database\Seeders;

use App\Models\FeeDiscount;
use App\Models\FeeGroup;
use App\Models\FeeMaster;
use App\Models\FeeType;
use App\Models\OfflinePayment;
use Illuminate\Database\Seeder;

class FeeSeeder extends Seeder
{
    public function run(): void
    {
        $groups = [
            ['name' => 'Class 1 General', 'desc' => 'Regular monthly & admission fees for Class 1'],
            ['name' => 'Class 1 Lump Sum', 'desc' => 'Lumpsum and 1st installment package'],
            ['name' => 'Class 2 General', 'desc' => 'Regular monthly & admission fees for Class 2'],
            ['name' => 'Exam', 'desc' => 'Term and annual examination fees'],
        ];
        foreach ($groups as $g) {
            FeeGroup::updateOrCreate(['name' => $g['name']], $g);
        }

        $types = [
            ['name' => 'Admission Fees', 'code' => 'admission-fees', 'desc' => ''],
            ['name' => '1st Installment Fees', 'code' => '1-installment-fees', 'desc' => ''],
            ['name' => 'April Month Fees', 'code' => 'apr-month-fees', 'desc' => ''],
            ['name' => 'May Month Fees', 'code' => 'may-month-fees', 'desc' => ''],
            ['name' => 'Exam Fees', 'code' => 'exam-fees', 'desc' => ''],
            ['name' => 'Bus Fees', 'code' => 'bus-fees', 'desc' => ''],
        ];
        foreach ($types as $t) {
            FeeType::updateOrCreate(['code' => $t['code']], $t);
        }

        $discounts = [
            ['name' => 'RKS Discount 1', 'code' => 'rksdisc01', 'type' => 'Fix Amount', 'pct' => null, 'amount' => 100, 'uses' => 5, 'expiry' => '2026-01-31', 'desc' => ''],
            ['name' => 'Sibling Discount', 'code' => 'sibling-disc', 'type' => 'Fix Amount', 'pct' => null, 'amount' => 300, 'uses' => 10, 'expiry' => '', 'desc' => ''],
            ['name' => 'Handicapped Discount', 'code' => 'handicap-disc', 'type' => 'Fix Amount', 'pct' => null, 'amount' => 350, 'uses' => 10, 'expiry' => '2026-01-15', 'desc' => ''],
            ['name' => 'Class Topper Discount', 'code' => 'cls-top-disc', 'type' => 'Percentage', 'pct' => 100, 'amount' => null, 'uses' => 20, 'expiry' => '', 'desc' => ''],
        ];
        foreach ($discounts as $d) {
            FeeDiscount::updateOrCreate(['code' => $d['code']], $d);
        }

        if (FeeMaster::count() === 0) {
            $gIds = FeeGroup::pluck('id', 'name');
            $tIds = FeeType::pluck('id', 'code');
            $masters = [
                [$gIds['Class 1 General'], $tIds['apr-month-fees'], '2026-04-11', 350, 'Fix Amount', 0, 50],
                [$gIds['Class 1 General'], $tIds['admission-fees'], '2026-04-11', 2500, 'None', 0, 0],
                [$gIds['Class 1 General'], $tIds['may-month-fees'], '2026-04-11', 350, 'Fix Amount', 0, 50],
                [$gIds['Class 1 Lump Sum'], $tIds['1-installment-fees'], '2026-04-14', 250, 'Cumulative', 0, 25],
                [$gIds['Class 2 General'], $tIds['admission-fees'], '2026-04-11', 2500, 'Fix Amount', 0, 50],
                [$gIds['Class 2 General'], $tIds['apr-month-fees'], '2026-04-11', 350, 'Percentage', 10, 35],
            ];
            foreach ($masters as $m) {
                FeeMaster::create([
                    'group_id' => $m[0], 'type_id' => $m[1], 'due_date' => $m[2],
                    'amount' => $m[3], 'fine_type' => $m[4], 'pct' => $m[5], 'fine_amt' => $m[6],
                ]);
            }
        }

        if (OfflinePayment::count() === 0) {
            $offline = [
                ['AD180011', 'Edward Thomas', 'Class 1 (A)', '9826257327', 'edward.thomas@school.edu', '12/01/2026', '12/01/2026 01:25 pm', 50, 0, 'Pending', '', '', 'December Transport Fees', 'Bank Transfer', 'Chase Bank', 'TXN-98421', 'receipt_254.pdf', ''],
                ['AD180011', 'Edward Thomas', 'Class 1 (A)', '9826257327', 'edward.thomas@school.edu', '08/03/2026', '08/03/2026 01:58 pm', 200, 0, 'Approved', '10/01/2026 02:19 pm', '5585/1', '1st Installment Fees', 'Bank Transfer', 'Chase Bank', 'TXN-88102', 'slip_253.jpg', 'Verified in bank statement'],
                ['AD180012', 'Sneha Patel', 'Class 1 (A)', '9876200001', 'sneha.patel@school.edu', '07/03/2026', '07/03/2026 01:08 pm', 1000, 0, 'Approved', '07/03/2026 01:16 pm', '5529/1', 'Tuition Fee (Q2)', 'NEFT', 'HDFC Bank', 'NEFT-44210', 'neft_252.pdf', 'Cleared'],
                ['AD180013', 'Hariom Yadav', 'Class 1 (A)', '7662774343', 'hariom.yadav@school.edu', '03/05/2026', '03/02/2026 04:45 pm', 100, 0, 'Pending', '', '', 'Exam Fees', 'UPI / Bank', 'SBI', 'UPI-31094', 'upi_249.png', ''],
                ['AD180014', 'Nisha Sharma', 'Class 1 (B)', '7875566756', 'nisha.sharma@school.edu', '03/02/2026', '03/02/2026 04:44 pm', 2000, 0, 'Pending', '', '', 'Admission Fees', 'Bank Transfer', 'ICICI Bank', 'IMPS-7712', 'imps_248.pdf', ''],
                ['AD180015', 'Aarav Verma', 'Class 2 (A)', '9811223344', 'aarav.verma@school.edu', '02/12/2026', '02/12/2026 02:01 pm', 345, 0, 'Rejected', '02/13/2026 10:15 am', '', 'April Month Fees', 'Cheque', 'Axis Bank', 'CHQ-1092', 'chq_244.jpg', 'Cheque image unclear'],
            ];
            foreach ($offline as $o) {
                OfflinePayment::create([
                    'admission_no' => $o[0], 'name' => $o[1], 'cls' => $o[2], 'mobile' => $o[3], 'email' => $o[4],
                    'payment_date' => $o[5], 'submit_date' => $o[6], 'amount' => $o[7], 'fine' => $o[8],
                    'status' => $o[9], 'status_date' => $o[10], 'payment_id' => $o[11], 'fee_label' => $o[12],
                    'mode' => $o[13], 'from_bank' => $o[14], 'ref' => $o[15], 'proof' => $o[16], 'comment' => $o[17],
                ]);
            }
        }
    }
}
