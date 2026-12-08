<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    protected $fillable = [
        'complaint_type', 'source', 'complain_by', 'phone', 'date',
        'description', 'action_taken', 'assigned', 'note', 'doc_url', 'doc_name',
    ];
}
