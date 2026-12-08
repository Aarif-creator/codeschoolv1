<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PhoneCallLog extends Model
{
    protected $fillable = [
        'name', 'phone', 'date', 'description',
        'next_follow_up_date', 'call_duration', 'note', 'call_type',
    ];
}
