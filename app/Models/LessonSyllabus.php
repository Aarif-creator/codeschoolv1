<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LessonSyllabus extends Model
{
    protected $fillable = [
        'session',
        'timetable_id',
        'teacher',
        'class_name',
        'section',
        'subject',
        'date',
        'time_from',
        'time_to',
        'lesson_id',
        'topic_id',
        'sub_topic',
        'teaching_method',
        'general_objectives',
        'previous_knowledge',
        'comprehensive_questions',
        'presentation',
        'lecture_youtube_url',
        'lecture_video_url',
        'lecture_video_name',
        'attachment_url',
        'attachment_name',
        'comments',
    ];

    protected $casts = [
        'comments' => 'array',
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(LessonTopic::class);
    }
}
