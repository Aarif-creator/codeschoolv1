<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LibraryBookIssue extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'issue_date' => 'date:Y-m-d',
        'due_return_date' => 'date:Y-m-d',
        'return_date' => 'date:Y-m-d',
        'is_returned' => 'boolean',
    ];

    public function book(): BelongsTo
    {
        return $this->belongsTo(LibraryBook::class, 'book_id');
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(LibraryMember::class, 'member_id');
    }
}
