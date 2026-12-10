<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryBook extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty' => 'integer',
        'book_price' => 'float',
        'post_date' => 'date:Y-m-d',
    ];

    public function issues(): HasMany
    {
        return $this->hasMany(LibraryBookIssue::class, 'book_id');
    }
}
