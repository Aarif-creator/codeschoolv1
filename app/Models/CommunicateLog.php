<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CommunicateLog extends Model
{
    protected $fillable = [
        'title', 'message', 'channel', 'send_mode', 'target_type',
        'recipients', 'sms_template_id', 'attachment_url', 'attachment_name',
        'sent_at', 'schedule_date', 'status',
    ];

    protected $casts = [
        'recipients' => 'array',
    ];
}
