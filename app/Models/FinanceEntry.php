<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FinanceEntry extends Model
{
    protected $fillable = ['kind', 'head_id', 'name', 'invoice', 'date', 'amount', 'doc', 'desc'];

    protected $casts = [
        'head_id' => 'integer',
        'amount' => 'float',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'kind' => $this->kind,
            'headId' => $this->head_id,
            'name' => $this->name,
            'invoice' => $this->invoice ?? '',
            'date' => $this->date,
            'amount' => (float) $this->amount,
            'doc' => $this->doc ?? '',
            'desc' => $this->desc ?? '',
        ];
    }
}
