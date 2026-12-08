<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OfflinePayment extends Model
{
    protected $guarded = ['id'];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'admissionNo' => $this->admission_no,
            'name' => $this->name,
            'cls' => $this->cls,
            'mobile' => $this->mobile ?? '',
            'email' => $this->email ?? '',
            'paymentDate' => $this->payment_date ?? '',
            'submitDate' => $this->submit_date ?? '',
            'amount' => (float) $this->amount,
            'fine' => (float) $this->fine,
            'status' => $this->status,
            'statusDate' => $this->status_date ?? '',
            'paymentId' => $this->payment_id ?? '',
            'feeLabel' => $this->fee_label ?? '',
            'mode' => $this->mode ?? '',
            'from' => $this->from_bank ?? '',
            'ref' => $this->ref ?? '',
            'proof' => $this->proof ?? '',
            'comment' => $this->comment ?? '',
        ];
    }
}
