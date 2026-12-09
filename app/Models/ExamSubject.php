<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExamSubject extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'duration' => 'integer',
        'max_marks' => 'float',
        'min_marks' => 'float',
        'credit_hours' => 'float',
    ];

    public function marks(): HasMany
    {
        return $this->hasMany(ExamMark::class);
    }
}
