<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notice extends Model
{
    protected $fillable = [
        'title', 'notice_date', 'publish_on', 'message', 'message_to',
        'send_email', 'send_sms', 'attachment_url', 'attachment_name', 'created_by',
    ];

    protected $casts = [
        'message_to' => 'array',
        'send_email' => 'boolean',
        'send_sms' => 'boolean',
    ];
}
