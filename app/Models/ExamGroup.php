<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExamGroup extends Model
{
    protected $guarded = ['id'];

    public function exams(): HasMany
    {
        return $this->hasMany(Exam::class);
    }

    public function connections(): HasMany
    {
        return $this->hasMany(ExamConnection::class);
    }
}
