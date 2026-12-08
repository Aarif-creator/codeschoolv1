<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdmissionEnquiry extends Model
{
    protected $fillable = [
        'name', 'phone', 'email', 'address', 'description', 'note',
        'enquiry_date', 'last_follow_up_date', 'next_follow_up_date',
        'assigned', 'reference', 'source', 'cls', 'no_of_child', 'status', 'follow_ups',
    ];

    protected $casts = [
        'no_of_child' => 'integer',
        'follow_ups' => 'array',
    ];
}
