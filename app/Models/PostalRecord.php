<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PostalRecord extends Model
{
    protected $fillable = [
        'direction', 'to_title', 'from_title', 'reference_no',
        'address', 'note', 'date', 'doc_url', 'doc_name',
    ];
}
