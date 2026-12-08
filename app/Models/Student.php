<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'extra_classes' => 'array',
            'fee_groups' => 'array',
            'fee_discounts' => 'array',
            'timeline' => 'array',
        ];
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'admissionNo' => $this->admission_no,
            'rollNo' => $this->roll_no,
            'className' => $this->class_name,
            'section' => $this->section,
            'firstName' => $this->first_name,
            'lastName' => $this->last_name,
            'gender' => $this->gender,
            'dob' => $this->dob,
            'category' => $this->category,
            'religion' => $this->religion,
            'caste' => $this->caste,
            'mobile' => $this->mobile,
            'email' => $this->email,
            'admissionDate' => $this->admission_date,
            'bloodGroup' => $this->blood_group,
            'house' => $this->house,
            'height' => $this->height,
            'weight' => $this->weight,
            'medicalHistory' => $this->medical_history,
            'rte' => $this->rte,
            'behaviourScore' => $this->behaviour_score,
            'fatherName' => $this->father_name,
            'fatherPhone' => $this->father_phone,
            'fatherOccupation' => $this->father_occupation,
            'motherName' => $this->mother_name,
            'motherPhone' => $this->mother_phone,
            'motherOccupation' => $this->mother_occupation,
            'guardianType' => $this->guardian_type,
            'guardianName' => $this->guardian_name,
            'guardianRelation' => $this->guardian_relation,
            'guardianPhone' => $this->guardian_phone,
            'guardianEmail' => $this->guardian_email,
            'currentAddress' => $this->current_address,
            'permanentAddress' => $this->permanent_address,
            'status' => $this->status,
            'disableReason' => $this->disable_reason ?? '',
            'extraClasses' => $this->extra_classes ?? [],
            'feeGroups' => $this->fee_groups ?? [],
            'feeDiscounts' => $this->fee_discounts ?? [],
            'timeline' => $this->timeline ?? [],
        ];
    }
}
