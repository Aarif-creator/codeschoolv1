<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicTimetable extends Model
{
    protected $fillable = ['class_name', 'section', 'subject_group', 'day', 'subject', 'time_from', 'time_to', 'teacher', 'room_no'];
}
