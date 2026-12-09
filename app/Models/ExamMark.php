<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamMark extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'is_absent' => 'boolean',
        'marks' => 'float',
    ];
}
