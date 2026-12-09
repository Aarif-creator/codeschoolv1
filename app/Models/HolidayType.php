<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HolidayType extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'is_system' => 'boolean',
    ];

    public function holidays(): HasMany
    {
        return $this->hasMany(AnnualHoliday::class);
    }
}
