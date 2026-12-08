<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentLeave extends Model
{
    protected $fillable = [
        'student_id', 'cls', 'section', 'apply_date', 'from_date', 'to_date',
        'reason', 'status', 'approved_by', 'status_date', 'doc_url', 'doc_name',
    ];

    protected $casts = [
        'student_id' => 'integer',
    ];
}
