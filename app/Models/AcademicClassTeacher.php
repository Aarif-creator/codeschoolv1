<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicClassTeacher extends Model
{
    protected $fillable = ['class_name', 'section', 'teachers'];

    protected $casts = ['teachers' => 'array'];
}
