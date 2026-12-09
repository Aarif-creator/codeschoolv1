<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyAssignment extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'submission_date' => 'date:Y-m-d',
        'evaluation_date' => 'date:Y-m-d',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
