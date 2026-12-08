<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OnlineAdmission extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['enrolled' => 'boolean'];
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'refNo' => $this->ref_no,
            'firstName' => $this->first_name,
            'lastName' => $this->last_name,
            'className' => $this->class_name,
            'section' => $this->section,
            'fatherName' => $this->father_name,
            'dob' => $this->dob,
            'gender' => $this->gender,
            'category' => $this->category,
            'mobile' => $this->mobile,
            'formStatus' => $this->form_status,
            'paymentStatus' => $this->payment_status,
            'enrolled' => $this->enrolled,
            'createdAt' => $this->created_label ?? $this->created_at?->format('d M Y'),
        ];
    }
}
