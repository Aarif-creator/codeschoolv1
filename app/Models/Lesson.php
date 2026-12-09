<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lesson extends Model
{
    protected $fillable = [
        'session',
        'class_name',
        'section',
        'subject_group',
        'subject',
        'name',
    ];

    public function topics(): HasMany
    {
        return $this->hasMany(LessonTopic::class)->orderBy('id');
    }
}
