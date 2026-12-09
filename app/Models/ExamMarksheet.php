<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamMarksheet extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'fields' => 'array',
    ];
}
