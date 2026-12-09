<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonTopic extends Model
{
    protected $fillable = [
        'lesson_id',
        'name',
        'status',
        'complete_date',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
