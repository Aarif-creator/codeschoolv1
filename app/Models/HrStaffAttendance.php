<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrStaffAttendance extends Model
{
    protected $fillable = ['hr_staff_id', 'date', 'status', 'source', 'entry_time', 'exit_time', 'note'];

    protected $casts = ['hr_staff_id' => 'integer'];
}
