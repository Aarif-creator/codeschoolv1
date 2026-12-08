<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicSubjectGroup extends Model
{
    protected $fillable = ['name', 'class_name', 'sections', 'subjects', 'description'];

    protected $casts = [
        'sections' => 'array',
        'subjects' => 'array',
    ];
}
