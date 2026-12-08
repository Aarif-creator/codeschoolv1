<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdmissionEnquiry;
use App\Models\Complaint;
use App\Models\FrontOfficeLookup;
use App\Models\PhoneCallLog;
use App\Models\PostalRecord;
use App\Models\Visitor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class FrontOfficeController extends Controller
{
    private const LOOKUP_TYPES = ['purpose', 'complaint_type', 'source', 'reference'];

    public function bootstrap(): JsonResponse
    {
        $lookups = FrontOfficeLookup::orderBy('id')->get()->groupBy('type');

        return response()->json([
            'lookups' => [
                'purpose' => $lookups->get('purpose', collect())->values(),
                'complaint_type' => $lookups->get('complaint_type', collect())->values(),
                'source' => $lookups->get('source', collect())->values(),
                'reference' => $lookups->get('reference', collect())->values(),
            ],
            'enquiries' => AdmissionEnquiry::orderByDesc('id')->get(),
            'visitors' => Visitor::orderByDesc('id')->get(),
            'calls' => PhoneCallLog::orderByDesc('id')->get(),
            'postalDispatch' => PostalRecord::where('direction', 'dispatch')->orderByDesc('id')->get(),
            'postalReceive' => PostalRecord::where('direction', 'receive')->orderByDesc('id')->get(),
            'complaints' => Complaint::orderByDesc('id')->get(),
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp,doc,docx', 'max:4096'],
        ]);

        $file = $data['file'];
        $originalName = $file->getClientOriginalName();
        $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $filename = Str::random(16).'.'.$ext;
        $dir = public_path('uploads/front-office');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => '/uploads/front-office/'.$filename,
            'name' => $originalName,
        ]);
    }

    // --- Lookups (Setup Front Office) ---

    public function storeLookup(Request $request, string $type): JsonResponse
    {
        abort_unless(in_array($type, self::LOOKUP_TYPES, true), 404);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $item = FrontOfficeLookup::create(['type' => $type] + $data);

        return response()->json(['item' => $item], 201);
    }

    public function updateLookup(Request $request, FrontOfficeLookup $lookup): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $lookup->update($data);

        return response()->json(['item' => $lookup->fresh()]);
    }

    public function destroyLookup(FrontOfficeLookup $lookup): JsonResponse
    {
        $lookup->delete();

        return response()->json(['ok' => true]);
    }

    // --- Admission Enquiries ---

    public function storeEnquiry(Request $request): JsonResponse
    {
        $data = $this->validateEnquiry($request);
        $data['follow_ups'] = [];
        $item = AdmissionEnquiry::create($data);

        return response()->json(['item' => $item], 201);
    }

    public function updateEnquiry(Request $request, AdmissionEnquiry $enquiry): JsonResponse
    {
        $enquiry->update($this->validateEnquiry($request));

        return response()->json(['item' => $enquiry->fresh()]);
    }

    public function addFollowUp(Request $request, AdmissionEnquiry $enquiry): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'string', 'max:20'],
            'next_date' => ['nullable', 'string', 'max:20'],
            'response' => ['required', 'string', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:Active,Passive,Dead,Won,Lost'],
        ]);

        $followUps = is_array($enquiry->follow_ups) ? $enquiry->follow_ups : [];
        array_unshift($followUps, [
            'date' => $data['date'],
            'next_date' => $data['next_date'] ?? '',
            'response' => $data['response'],
            'note' => $data['note'] ?? '',
        ]);

        $enquiry->update([
            'follow_ups' => $followUps,
            'last_follow_up_date' => $data['date'],
            'next_follow_up_date' => $data['next_date'] ?? $enquiry->next_follow_up_date,
            'status' => $data['status'],
        ]);

        return response()->json(['item' => $enquiry->fresh()]);
    }

    public function destroyEnquiry(AdmissionEnquiry $enquiry): JsonResponse
    {
        $enquiry->delete();

        return response()->json(['ok' => true]);
    }

    private function validateEnquiry(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:120'],
            'address' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
            'enquiry_date' => ['required', 'string', 'max:20'],
            'next_follow_up_date' => ['nullable', 'string', 'max:20'],
            'assigned' => ['nullable', 'string', 'max:120'],
            'reference' => ['nullable', 'string', 'max:120'],
            'source' => ['required', 'string', 'max:120'],
            'cls' => ['nullable', 'string', 'max:40'],
            'no_of_child' => ['nullable', 'integer', 'min:1', 'max:20'],
            'status' => ['nullable', 'in:Active,Passive,Dead,Won,Lost'],
        ]);
    }

    // --- Visitors ---

    public function storeVisitor(Request $request): JsonResponse
    {
        $item = Visitor::create($this->validateVisitor($request));

        return response()->json(['item' => $item], 201);
    }

    public function updateVisitor(Request $request, Visitor $visitor): JsonResponse
    {
        $visitor->update($this->validateVisitor($request));

        return response()->json(['item' => $visitor->fresh()]);
    }

    public function destroyVisitor(Visitor $visitor): JsonResponse
    {
        $visitor->delete();

        return response()->json(['ok' => true]);
    }

    private function validateVisitor(Request $request): array
    {
        return $request->validate([
            'purpose' => ['required', 'string', 'max:120'],
            'meeting_with' => ['required', 'string', 'max:160'],
            'visitor_name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'id_card' => ['nullable', 'string', 'max:60'],
            'no_of_person' => ['nullable', 'integer', 'min:1', 'max:500'],
            'date' => ['required', 'string', 'max:20'],
            'in_time' => ['nullable', 'string', 'max:20'],
            'out_time' => ['nullable', 'string', 'max:20'],
            'doc_url' => ['nullable', 'string', 'max:255'],
            'doc_name' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
    }

    // --- Phone Call Logs ---

    public function storeCall(Request $request): JsonResponse
    {
        $item = PhoneCallLog::create($this->validateCall($request));

        return response()->json(['item' => $item], 201);
    }

    public function updateCall(Request $request, PhoneCallLog $call): JsonResponse
    {
        $call->update($this->validateCall($request));

        return response()->json(['item' => $call->fresh()]);
    }

    public function destroyCall(PhoneCallLog $call): JsonResponse
    {
        $call->delete();

        return response()->json(['ok' => true]);
    }

    private function validateCall(Request $request): array
    {
        return $request->validate([
            'name' => ['nullable', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:40'],
            'date' => ['required', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:1000'],
            'next_follow_up_date' => ['nullable', 'string', 'max:20'],
            'call_duration' => ['nullable', 'string', 'max:40'],
            'note' => ['nullable', 'string', 'max:1000'],
            'call_type' => ['required', 'in:Incoming,Outgoing'],
        ]);
    }

    // --- Postal Dispatch & Receive ---

    public function storePostal(Request $request, string $direction): JsonResponse
    {
        abort_unless(in_array($direction, ['dispatch', 'receive'], true), 404);
        $data = $this->validatePostal($request, $direction);
        $item = PostalRecord::create(['direction' => $direction] + $data);

        return response()->json(['item' => $item], 201);
    }

    public function updatePostal(Request $request, PostalRecord $postal): JsonResponse
    {
        $postal->update($this->validatePostal($request, $postal->direction));

        return response()->json(['item' => $postal->fresh()]);
    }

    public function destroyPostal(PostalRecord $postal): JsonResponse
    {
        $postal->delete();

        return response()->json(['ok' => true]);
    }

    private function validatePostal(Request $request, string $direction): array
    {
        return $request->validate([
            'to_title' => [$direction === 'dispatch' ? 'required' : 'nullable', 'string', 'max:160'],
            'from_title' => [$direction === 'receive' ? 'required' : 'nullable', 'string', 'max:160'],
            'reference_no' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:1000'],
            'date' => ['required', 'string', 'max:20'],
            'doc_url' => ['nullable', 'string', 'max:255'],
            'doc_name' => ['nullable', 'string', 'max:255'],
        ]);
    }

    // --- Complaints ---

    public function storeComplaint(Request $request): JsonResponse
    {
        $item = Complaint::create($this->validateComplaint($request));

        return response()->json(['item' => $item], 201);
    }

    public function updateComplaint(Request $request, Complaint $complaint): JsonResponse
    {
        $complaint->update($this->validateComplaint($request));

        return response()->json(['item' => $complaint->fresh()]);
    }

    public function destroyComplaint(Complaint $complaint): JsonResponse
    {
        $complaint->delete();

        return response()->json(['ok' => true]);
    }

    private function validateComplaint(Request $request): array
    {
        return $request->validate([
            'complaint_type' => ['nullable', 'string', 'max:120'],
            'source' => ['nullable', 'string', 'max:120'],
            'complain_by' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'date' => ['required', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:1000'],
            'action_taken' => ['nullable', 'string', 'max:255'],
            'assigned' => ['nullable', 'string', 'max:120'],
            'note' => ['nullable', 'string', 'max:1000'],
            'doc_url' => ['nullable', 'string', 'max:255'],
            'doc_name' => ['nullable', 'string', 'max:255'],
        ]);
    }
}
