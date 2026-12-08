<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrTeacherRating extends Model
{
    protected $fillable = ['hr_staff_id', 'rating', 'comment', 'student_name', 'status'];

    protected $casts = [
        'hr_staff_id' => 'integer',
        'rating' => 'integer',
    ];
}
