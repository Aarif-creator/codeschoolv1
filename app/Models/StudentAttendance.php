<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentAttendance extends Model
{
    protected $fillable = ['student_id', 'date', 'status', 'source', 'entry_time', 'exit_time', 'note'];

    protected $casts = [
        'student_id' => 'integer',
    ];
}
