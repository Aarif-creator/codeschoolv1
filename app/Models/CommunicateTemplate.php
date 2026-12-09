<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CommunicateTemplate extends Model
{
    protected $fillable = ['channel', 'title', 'message', 'attachment_url', 'attachment_name'];
}
