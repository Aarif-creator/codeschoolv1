<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrPayroll extends Model
{
    protected $fillable = [
        'hr_staff_id', 'month', 'year', 'basic', 'total_allowance',
        'total_deduction', 'tax', 'net_salary', 'status', 'payment_mode', 'payment_date', 'note',
    ];

    protected $casts = [
        'hr_staff_id' => 'integer',
        'basic' => 'float',
        'total_allowance' => 'float',
        'total_deduction' => 'float',
        'tax' => 'float',
        'net_salary' => 'float',
    ];
}
