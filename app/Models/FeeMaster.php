<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FeeMaster extends Model
{
    protected $guarded = ['id'];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'groupId' => (int) $this->group_id,
            'typeId' => (int) $this->type_id,
            'dueDate' => $this->due_date,
            'amount' => (float) $this->amount,
            'fineType' => $this->fine_type,
            'pct' => (float) $this->pct,
            'fineAmt' => (float) $this->fine_amt,
        ];
    }
}
