<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamGrade extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'percent_from' => 'float',
        'percent_upto' => 'float',
        'grade_point' => 'float',
    ];
}
