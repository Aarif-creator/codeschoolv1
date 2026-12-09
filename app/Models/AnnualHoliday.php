<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AnnualHoliday extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'from_date' => 'date:Y-m-d',
        'to_date' => 'date:Y-m-d',
        'front_site' => 'boolean',
    ];

    public function holidayType(): BelongsTo
    {
        return $this->belongsTo(HolidayType::class);
    }
}
