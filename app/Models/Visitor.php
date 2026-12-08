<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Visitor extends Model
{
    protected $fillable = [
        'purpose', 'meeting_with', 'visitor_name', 'phone', 'id_card',
        'no_of_person', 'date', 'in_time', 'out_time', 'doc_url', 'doc_name', 'note',
    ];

    protected $casts = [
        'no_of_person' => 'integer',
    ];
}
