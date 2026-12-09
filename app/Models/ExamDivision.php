<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamDivision extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'percent_from' => 'float',
        'percent_upto' => 'float',
    ];
}
