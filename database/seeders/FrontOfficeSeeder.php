<?php

namespace Database\Seeders;

use App\Models\AdmissionEnquiry;
use App\Models\Complaint;
use App\Models\FrontOfficeLookup;
use App\Models\PhoneCallLog;
use App\Models\PostalRecord;
use App\Models\Visitor;
use Illuminate\Database\Seeder;

class FrontOfficeSeeder extends Seeder
{
    public function run(): void
    {
        if (FrontOfficeLookup::count() === 0) {
            $lookups = [
                'purpose' => [
                    'Marketing', 'Parent Teacher Meeting', 'Student Meeting',
                    'Staff Meeting', 'Principal Meeting', 'School Events', 'Curriculum Enrichment',
                ],
                'complaint_type' => [
                    'Fees', 'Study', 'Teacher', 'Sports', 'Transport', 'Hostel', 'Front Office',
                ],
                'source' => [
                    'Advertisement', 'Online Front Site', 'Google Ads', 'Admission Campaign', 'Front Office',
                ],
                'reference' => [
                    'Staff', 'Parent', 'Student', 'Lower Wing', 'Partner School', 'Self',
                ],
            ];

            foreach ($lookups as $type => $names) {
                foreach ($names as $name) {
                    FrontOfficeLookup::create(['type' => $type, 'name' => $name, 'description' => '']);
                }
            }
        }

        if (AdmissionEnquiry::count() === 0) {
            $enquiries = [
                [
                    'name' => 'Nisha', 'phone' => '89778656576', 'email' => 'nisha@example.com',
                    'source' => 'Advertisement', 'reference' => 'Self', 'cls' => 'Class 1',
                    'enquiry_date' => '2026-12-01', 'last_follow_up_date' => null, 'next_follow_up_date' => '2026-12-10',
                    'assigned' => 'Aarif Khan', 'no_of_child' => 1, 'status' => 'Active',
                    'description' => 'Enquired about Class 1 admission & transport.', 'follow_ups' => [],
                ],
                [
                    'name' => 'Niya', 'phone' => '75656565454', 'email' => 'niya@example.com',
                    'source' => 'Advertisement', 'reference' => 'Parent', 'cls' => 'Class 2',
                    'enquiry_date' => '2026-12-05', 'last_follow_up_date' => null, 'next_follow_up_date' => '2026-12-30',
                    'assigned' => 'Aarif Khan', 'no_of_child' => 1, 'status' => 'Active',
                    'description' => 'Asked for fee structure and campus tour.', 'follow_ups' => [],
                ],
                [
                    'name' => 'Aman', 'phone' => '7865546767', 'email' => 'aman@example.com',
                    'source' => 'Advertisement', 'reference' => 'Staff', 'cls' => 'Class 3',
                    'enquiry_date' => '2026-11-30', 'last_follow_up_date' => '2026-11-30', 'next_follow_up_date' => '2026-11-30',
                    'assigned' => 'Receptionist', 'no_of_child' => 2, 'status' => 'Active',
                    'description' => 'Follow up on documents submission.', 'follow_ups' => [
                        ['date' => '2026-11-30', 'next_date' => '2026-11-30', 'response' => 'Parent requested call back next week', 'note' => ''],
                    ],
                ],
                [
                    'name' => 'Asshok', 'phone' => '78675467786', 'email' => 'asshok@example.com',
                    'source' => 'Online Front Site', 'reference' => 'Self', 'cls' => 'Class 4',
                    'enquiry_date' => '2026-11-26', 'last_follow_up_date' => null, 'next_follow_up_date' => '2026-11-30',
                    'assigned' => 'Aarif Khan', 'no_of_child' => 1, 'status' => 'Active',
                    'description' => 'Online enquiry from website form.', 'follow_ups' => [],
                ],
                [
                    'name' => 'Jaya', 'phone' => '7875685878', 'email' => 'jaya@example.com',
                    'source' => 'Admission Campaign', 'reference' => 'Partner School', 'cls' => 'Class 5',
                    'enquiry_date' => '2026-11-21', 'last_follow_up_date' => null, 'next_follow_up_date' => '2026-11-24',
                    'assigned' => 'Receptionist', 'no_of_child' => 1, 'status' => 'Won',
                    'description' => 'Completed admission form.', 'follow_ups' => [],
                ],
            ];
            foreach ($enquiries as $row) {
                AdmissionEnquiry::create($row);
            }
        }

        if (Visitor::count() === 0) {
            $visitors = [
                [
                    'purpose' => 'Marketing', 'meeting_with' => 'Student (Edward Thomas - 1800011)',
                    'visitor_name' => 'SAHER', 'phone' => '76556567788', 'id_card' => '456',
                    'no_of_person' => 5, 'date' => '2026-12-02', 'in_time' => '09:47 AM', 'out_time' => '10:47 AM',
                    'note' => 'Brochure distribution discussion',
                ],
                [
                    'purpose' => 'School Events', 'meeting_with' => 'Staff (Joe Black - 9000)',
                    'visitor_name' => 'Jhon', 'phone' => '6546546464', 'id_card' => '4545',
                    'no_of_person' => 4, 'date' => '2026-12-06', 'in_time' => '02:17 PM', 'out_time' => '03:17 PM',
                    'note' => 'Annual day stage setup',
                ],
                [
                    'purpose' => 'Principal Meeting', 'meeting_with' => 'Staff (Brandon Heart - 9006)',
                    'visitor_name' => 'Herry', 'phone' => '7456456464', 'id_card' => '756',
                    'no_of_person' => 6, 'date' => '2026-12-07', 'in_time' => '03:17 PM', 'out_time' => '04:17 PM',
                    'note' => 'Parent delegation meeting',
                ],
                [
                    'purpose' => 'Parent Teacher Meeting', 'meeting_with' => 'Staff (Shivam Verma - 9002)',
                    'visitor_name' => 'Niya Khan', 'phone' => '6765567787', 'id_card' => '545',
                    'no_of_person' => 4, 'date' => '2026-12-07', 'in_time' => '11:14 AM', 'out_time' => '12:14 PM',
                    'note' => 'Term progress review',
                ],
            ];
            foreach ($visitors as $row) {
                Visitor::create($row);
            }
        }

        if (PhoneCallLog::count() === 0) {
            $calls = [
                [
                    'name' => 'Electricity Board', 'phone' => '765654887778', 'date' => '2026-12-01',
                    'next_follow_up_date' => '2026-12-05', 'call_duration' => '04:20', 'call_type' => 'Incoming',
                    'description' => 'Transformer maintenance schedule', 'note' => 'Notify campus security',
                ],
                [
                    'name' => 'Electricity Board', 'phone' => '8776556677', 'date' => '2026-12-02',
                    'next_follow_up_date' => '2026-12-19', 'call_duration' => '02:45', 'call_type' => 'Outgoing',
                    'description' => 'Meter reading confirmation', 'note' => '',
                ],
                [
                    'name' => 'Cleaning Services', 'phone' => '75675675675', 'date' => '2026-12-05',
                    'next_follow_up_date' => '2026-12-30', 'call_duration' => '05:10', 'call_type' => 'Incoming',
                    'description' => 'Monthly sanitation supply', 'note' => '',
                ],
                [
                    'name' => 'Transport Agency', 'phone' => '6545645646', 'date' => '2026-12-06',
                    'next_follow_up_date' => '2026-12-24', 'call_duration' => '06:00', 'call_type' => 'Outgoing',
                    'description' => 'Bus route 4 GPS check', 'note' => '',
                ],
            ];
            foreach ($calls as $row) {
                PhoneCallLog::create($row);
            }
        }

        if (PostalRecord::count() === 0) {
            $postal = [
                [
                    'direction' => 'dispatch', 'to_title' => 'Books deliver In School',
                    'reference_no' => 'RFN344', 'from_title' => 'Academic Office',
                    'address' => '14 Elm Street, North Wing', 'date' => '2026-12-08', 'note' => 'Dispatched via courier',
                ],
                [
                    'direction' => 'dispatch', 'to_title' => 'NCC Camp Program',
                    'reference_no' => 'RFN6734', 'from_title' => 'Sports Dept',
                    'address' => 'District NCC HQ', 'date' => '2026-12-06', 'note' => 'Student consent forms',
                ],
                [
                    'direction' => 'dispatch', 'to_title' => 'Fees Discussion',
                    'reference_no' => 'RFN545', 'from_title' => 'Accounts Office',
                    'address' => 'Board Office', 'date' => '2026-12-02', 'note' => '',
                ],
                [
                    'direction' => 'receive', 'from_title' => 'Blind Literature Program',
                    'reference_no' => 'RFN564', 'to_title' => 'Library Dept',
                    'address' => 'National Press', 'date' => '2026-12-08', 'note' => 'Braille books parcel',
                ],
                [
                    'direction' => 'receive', 'from_title' => 'Telephone Office',
                    'reference_no' => 'RFN545', 'to_title' => 'Admin Office',
                    'address' => 'City Telecom', 'date' => '2026-12-05', 'note' => 'Monthly fiber invoice',
                ],
                [
                    'direction' => 'receive', 'from_title' => 'Exam Guidelines',
                    'reference_no' => 'RFN5454', 'to_title' => 'Examination Cell',
                    'address' => 'State Education Board', 'date' => '2026-12-03', 'note' => '2026-27 circular',
                ],
            ];
            foreach ($postal as $row) {
                PostalRecord::create($row);
            }
        }

        if (Complaint::count() === 0) {
            $complaints = [
                [
                    'complaint_type' => 'Front Office', 'source' => 'Front Office', 'complain_by' => 'Nelson',
                    'phone' => '7567575755', 'date' => '2026-12-08', 'description' => 'Visitor badge printer slow',
                    'action_taken' => 'Replaced thermal roll', 'assigned' => 'IT Support', 'note' => 'Resolved',
                ],
                [
                    'complaint_type' => 'Hostel', 'source' => 'Online Front Site', 'complain_by' => 'Rakesh Patel',
                    'phone' => '5675464454', 'date' => '2026-12-06', 'description' => 'Water cooler filter service due',
                    'action_taken' => 'Technician scheduled', 'assigned' => 'Maintenance', 'note' => '',
                ],
                [
                    'complaint_type' => 'Transport', 'source' => 'Advertisement', 'complain_by' => 'Mohan Lal',
                    'phone' => '65465465', 'date' => '2026-12-04', 'description' => 'Bus 3 morning delay by 10 mins',
                    'action_taken' => 'Driver briefed', 'assigned' => 'Transport Manager', 'note' => '',
                ],
                [
                    'complaint_type' => 'Fees', 'source' => 'Front Office', 'complain_by' => 'Bella McCallum',
                    'phone' => '6446346346', 'date' => '2026-12-02', 'description' => 'Duplicate receipt copy needed',
                    'action_taken' => 'Issued duplicate receipt', 'assigned' => 'Accounts', 'note' => '',
                ],
            ];
            foreach ($complaints as $row) {
                Complaint::create($row);
            }
        }
    }
}
