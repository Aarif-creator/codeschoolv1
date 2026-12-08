<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentFee extends Model
{
    protected $guarded = ['id'];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->fee_key,
            'dbId' => $this->id,
            'name' => $this->name,
            'dueDate' => $this->due_date ?? '',
            'amount' => (float) $this->amount,
            'discount' => (float) $this->discount,
            'fine' => (float) $this->fine,
            'paid' => (float) $this->paid,
            'paymentId' => $this->payment_id ?? '',
            'mode' => $this->mode ?? '',
            'paidDate' => $this->paid_date ?? '',
        ];
    }
}
