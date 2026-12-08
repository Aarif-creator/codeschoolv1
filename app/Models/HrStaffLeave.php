<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrStaffLeave extends Model
{
    protected $fillable = [
        'hr_staff_id', 'leave_type', 'apply_date', 'from_date', 'to_date',
        'half_day', 'days', 'reason', 'note', 'status', 'doc_url', 'doc_name',
    ];

    protected $casts = [
        'hr_staff_id' => 'integer',
        'days' => 'float',
    ];
}
