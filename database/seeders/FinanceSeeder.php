<?php

namespace Database\Seeders;

use App\Models\FinanceEntry;
use App\Models\FinanceHead;
use Illuminate\Database\Seeder;

class FinanceSeeder extends Seeder
{
    public function run(): void
    {
        if (FinanceHead::count() > 0) {
            return;
        }

        $incomeHeads = [];
        foreach (['Donation', 'Rent', 'Miscellaneous', 'Book Sale', 'Uniform Sale', 'Miscellaneous1'] as $name) {
            $incomeHeads[$name] = FinanceHead::create(['kind' => 'income', 'name' => $name, 'desc' => ''])->id;
        }

        $expenseHeads = [];
        foreach (['Stationery Purchase', 'Electricity Bill', 'Telephone Bill', 'Miscellaneous', 'Flower'] as $name) {
            $expenseHeads[$name] = FinanceHead::create(['kind' => 'expense', 'name' => $name, 'desc' => ''])->id;
        }

        $incomes = [
            ['head_id' => $incomeHeads['Donation'], 'name' => 'Fees Donation', 'invoice' => '6756757', 'date' => '2026-12-07', 'amount' => 1000, 'doc' => '', 'desc' => 'Annual school development donation'],
            ['head_id' => $incomeHeads['Miscellaneous1'], 'name' => 'Class III to V - Patriotic Song Competition', 'invoice' => '4545', 'date' => '2026-12-10', 'amount' => 400, 'doc' => '', 'desc' => 'Event sponsorship & entry collection'],
            ['head_id' => $incomeHeads['Book Sale'], 'name' => 'Term 2 Textbooks Sale', 'invoice' => 'INV-2091', 'date' => '2026-11-24', 'amount' => 650, 'doc' => '', 'desc' => 'Primary wing textbook distribution'],
            ['head_id' => $incomeHeads['Rent'], 'name' => 'Auditorium Weekend Rent', 'invoice' => 'INV-2084', 'date' => '2026-11-15', 'amount' => 850, 'doc' => 'rent_agreement.pdf', 'desc' => 'Community science fair hall booking'],
            ['head_id' => $incomeHeads['Uniform Sale'], 'name' => 'Winter Uniform Batch', 'invoice' => 'INV-2040', 'date' => '2026-10-18', 'amount' => 1240, 'doc' => '', 'desc' => 'Blazers and sweaters sale'],
            ['head_id' => $incomeHeads['Donation'], 'name' => 'Alumni Library Fund', 'invoice' => 'INV-1988', 'date' => '2026-09-05', 'amount' => 1500, 'doc' => '', 'desc' => 'New reading room furniture'],
        ];
        foreach ($incomes as $row) {
            FinanceEntry::create(['kind' => 'income'] + $row);
        }

        $expenses = [
            ['head_id' => $expenseHeads['Stationery Purchase'], 'name' => 'Stock Material', 'invoice' => '34534', 'date' => '2026-12-05', 'amount' => 150, 'doc' => '', 'desc' => 'Office and classroom stationery'],
            ['head_id' => $expenseHeads['Stationery Purchase'], 'name' => 'Online Course Classes', 'invoice' => '67456', 'date' => '2026-12-01', 'amount' => 250, 'doc' => '', 'desc' => 'Studio whiteboard markers & supplies'],
            ['head_id' => $expenseHeads['Miscellaneous'], 'name' => 'Staff Event', 'invoice' => '5645', 'date' => '2026-11-28', 'amount' => 120, 'doc' => '', 'desc' => 'Annual teacher appreciation refreshments'],
            ['head_id' => $expenseHeads['Electricity Bill'], 'name' => 'November Electricity Bill', 'invoice' => 'EB-2026-11', 'date' => '2026-11-20', 'amount' => 680, 'doc' => 'eb_nov.pdf', 'desc' => 'Main campus & computer lab power'],
            ['head_id' => $expenseHeads['Telephone Bill'], 'name' => 'Campus Fiber & Telephone', 'invoice' => 'TB-8841', 'date' => '2026-11-12', 'amount' => 145, 'doc' => '', 'desc' => 'Monthly broadband and landline'],
            ['head_id' => $expenseHeads['Flower'], 'name' => 'Annual Day Decoration', 'invoice' => 'FL-902', 'date' => '2026-10-22', 'amount' => 210, 'doc' => '', 'desc' => 'Stage floral arrangement'],
        ];
        foreach ($expenses as $row) {
            FinanceEntry::create(['kind' => 'expense'] + $row);
        }
    }
}
