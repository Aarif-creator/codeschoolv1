<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HostelRoom extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'no_of_bed' => 'integer',
        'cost_per_bed' => 'float',
    ];

    public function hostel(): BelongsTo
    {
        return $this->belongsTo(Hostel::class, 'hostel_id');
    }

    public function roomType(): BelongsTo
    {
        return $this->belongsTo(HostelRoomType::class, 'room_type_id');
    }
}
