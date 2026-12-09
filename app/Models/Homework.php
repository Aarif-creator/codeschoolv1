<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Homework extends Model
{
    protected $table = 'homeworks';

    protected $guarded = ['id'];

    protected $casts = [
        'homework_date' => 'date:Y-m-d',
        'submit_date' => 'date:Y-m-d',
        'evaluation_date' => 'date:Y-m-d',
        'max_marks' => 'float',
        'evaluations' => 'array',
    ];
}
