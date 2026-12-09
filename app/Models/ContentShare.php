<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContentShare extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'share_date' => 'date:Y-m-d',
        'valid_upto' => 'date:Y-m-d',
        'content_ids' => 'array',
    ];
}
