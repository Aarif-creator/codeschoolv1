<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrStaff extends Model
{
    protected $table = 'hr_staff';

    protected $guarded = ['id'];

    protected $casts = [
        'basic_salary' => 'float',
        'extra' => 'array',
    ];
}
