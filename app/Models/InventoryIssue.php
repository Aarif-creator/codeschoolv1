<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryIssue extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'issue_date' => 'date:Y-m-d',
        'return_date' => 'date:Y-m-d',
        'returned_at' => 'date:Y-m-d',
        'quantity' => 'integer',
        'is_returned' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(InventoryCategory::class, 'category_id');
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'item_id');
    }
}
