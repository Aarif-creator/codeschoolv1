<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UploadContent extends Model
{
    protected $guarded = ['id'];

    public function contentType(): BelongsTo
    {
        return $this->belongsTo(ContentType::class);
    }
}
