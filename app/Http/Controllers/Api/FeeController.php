<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FeeDiscount;
use App\Models\FeeGroup;
use App\Models\FeeMaster;
use App\Models\FeeType;
use App\Models\OfflinePayment;
use App\Models\Setting;
use App\Models\Student;
use App\Models\StudentFee;
use App\Services\NotificationDispatcher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FeeController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $ledgers = StudentFee::orderBy('id')->get()
            ->groupBy('student_id')
            ->map(fn ($rows) => $rows->map->toFrontendArray()->values());

        $cfg = Setting::whereIn('group', [
            'fees_reminders', 'fees_carry_forward', 'fees_master_assign', 'fees_quick',
        ])->pluck('payload', 'group');

        return response()->json([
            'feeGroups' => FeeGroup::orderBy('id')->get(['id', 'name', 'desc']),
            'feeTypes' => FeeType::orderBy('id')->get(['id', 'name', 'code', 'desc']),
            'feeDiscounts' => FeeDiscount::orderBy('id')->get()->map(fn ($d) => [
                'id' => $d->id,
                'name' => $d->name,
                'code' => $d->code,
                'type' => $d->type,
                'pct' => $d->pct !== null ? (float) $d->pct : '',
                'amount' => $d->amount !== null ? (float) $d->amount : '',
                'uses' => (int) $d->uses,
                'expiry' => $d->expiry ?? '',
                'desc' => $d->desc ?? '',
            ]),
            'feeMasters' => FeeMaster::orderBy('id')->get()->map->toFrontendArray(),
            'ledgers' => $ledgers,
            'offlinePayments' => OfflinePayment::orderByDesc('id')->get()->map->toFrontendArray(),
            'reminders' => $cfg['fees_reminders'] ?? null,
            'carryForwardBalances' => $cfg['fees_carry_forward'] ?? null,
            'assignedMap' => $cfg['fees_master_assign'] ?? null,
            'quickFees' => $cfg['fees_quick'] ?? null,
        ]);
    }

    public function syncLedger(Request $request, int $studentId): JsonResponse
    {
        $data = $request->validate([
            'items' => ['required', 'array'],
            'items.*.id' => ['required', 'string', 'max:40'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.dueDate' => ['nullable', 'string', 'max:20'],
            'items.*.amount' => ['required', 'numeric', 'min:0'],
            'items.*.discount' => ['nullable', 'numeric', 'min:0'],
            'items.*.fine' => ['nullable', 'numeric', 'min:0'],
            'items.*.paid' => ['nullable', 'numeric', 'min:0'],
            'items.*.paymentId' => ['nullable', 'string', 'max:40'],
            'items.*.mode' => ['nullable', 'string', 'max:40'],
            'items.*.paidDate' => ['nullable', 'string', 'max:20'],
        ]);

        foreach ($data['items'] as $row) {
            StudentFee::updateOrCreate(
                ['student_id' => $studentId, 'fee_key' => $row['id']],
                [
                    'name' => $row['name'],
                    'due_date' => $row['dueDate'] ?? '',
                    'amount' => $row['amount'],
                    'discount' => $row['discount'] ?? 0,
                    'fine' => $row['fine'] ?? 0,
                    'paid' => $row['paid'] ?? 0,
                    'payment_id' => $row['paymentId'] ?? '',
                    'mode' => $row['mode'] ?? '',
                    'paid_date' => $row['paidDate'] ?? '',
                ]
            );
        }

        $paidSum = collect($data['items'])->sum(fn ($r) => (float) ($r['paid'] ?? 0));
        if ($paidSum > 0 && ($stu = Student::find($studentId))) {
            NotificationDispatcher::dispatch('fee_submission', [
                'fee_amount' => number_format($paidSum, 2),
                'student_name' => trim($stu->first_name.' '.$stu->last_name),
                'class' => $stu->class_name,
                'section' => $stu->section,
                'fee_group_name' => 'School Fees',
                'type' => $data['items'][0]['name'] ?? 'Tuition',
                'invoice_id' => $data['items'][0]['paymentId'] ?? ('INV-'.$studentId),
            ], [
                'student' => $stu->email ?: $stu->mobile ?: $stu->admission_no,
                'guardian' => $stu->guardian_email ?: $stu->guardian_phone ?: $stu->guardian_name,
            ]);
        }

        $ledger = StudentFee::where('student_id', $studentId)->orderBy('id')->get()->map->toFrontendArray();

        return response()->json(['ledger' => $ledger]);
    }

    public function updateOffline(Request $request, OfflinePayment $offlinePayment): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:Pending,Approved,Rejected'],
            'comment' => ['nullable', 'string'],
            'statusDate' => ['nullable', 'string', 'max:40'],
            'paymentId' => ['nullable', 'string', 'max:40'],
        ]);

        $offlinePayment->update([
            'status' => $data['status'],
            'comment' => $data['comment'] ?? '',
            'status_date' => $data['statusDate'] ?? now()->format('m/d/Y h:i a'),
            'payment_id' => $data['paymentId'] ?? $offlinePayment->payment_id,
        ]);

        return response()->json(['offlinePayment' => $offlinePayment->fresh()->toFrontendArray()]);
    }

    public function storeCatalog(Request $request, string $type): JsonResponse
    {
        $row = $this->saveCatalog($request, $type);

        return response()->json(['item' => $this->formatCatalog($type, $row)], 201);
    }

    public function updateCatalog(Request $request, string $type, int $id): JsonResponse
    {
        $row = $this->saveCatalog($request, $type, $id);

        return response()->json(['item' => $this->formatCatalog($type, $row)]);
    }

    public function destroyCatalog(string $type, int $id): JsonResponse
    {
        $model = $this->catalogModel($type);
        $model::findOrFail($id)->delete();

        return response()->json(['ok' => true]);
    }

    public function saveState(Request $request, string $key): JsonResponse
    {
        $group = match ($key) {
            'reminders' => 'fees_reminders',
            'carryForwardBalances' => 'fees_carry_forward',
            'assignedMap' => 'fees_master_assign',
            'quickFees' => 'fees_quick',
            default => abort(404, 'Unknown fees state key.'),
        };

        $data = $request->validate(['payload' => ['required', 'array']]);
        $setting = Setting::updateOrCreate(['group' => $group], ['payload' => $data['payload']]);

        return response()->json(['payload' => $setting->payload]);
    }

    private function catalogModel(string $type): string
    {
        return match ($type) {
            'groups' => FeeGroup::class,
            'types' => FeeType::class,
            'discounts' => FeeDiscount::class,
            'masters' => FeeMaster::class,
            default => abort(404, 'Unknown catalog type.'),
        };
    }

    private function saveCatalog(Request $request, string $type, ?int $id = null)
    {
        $model = $this->catalogModel($type);
        $existing = $id ? $model::findOrFail($id) : null;

        if ($type === 'groups') {
            $data = $request->validate(['name' => ['required', 'string', 'max:120'], 'desc' => ['nullable', 'string']]);
            $attrs = ['name' => trim($data['name']), 'desc' => $data['desc'] ?? ''];
        } elseif ($type === 'types') {
            $data = $request->validate([
                'name' => ['required', 'string', 'max:120'],
                'code' => ['required', 'string', 'max:80', Rule::unique('fee_types', 'code')->ignore($id)],
                'desc' => ['nullable', 'string'],
            ]);
            $attrs = ['name' => trim($data['name']), 'code' => trim($data['code']), 'desc' => $data['desc'] ?? ''];
        } elseif ($type === 'discounts') {
            $data = $request->validate([
                'name' => ['required', 'string', 'max:120'],
                'code' => ['required', 'string', 'max:80', Rule::unique('fee_discounts', 'code')->ignore($id)],
                'type' => ['required', 'in:Fix Amount,Percentage'],
                'pct' => ['nullable', 'numeric', 'min:0'],
                'amount' => ['nullable', 'numeric', 'min:0'],
                'uses' => ['nullable', 'integer', 'min:1'],
                'expiry' => ['nullable', 'string', 'max:20'],
                'desc' => ['nullable', 'string'],
            ]);
            $attrs = [
                'name' => trim($data['name']),
                'code' => trim($data['code']),
                'type' => $data['type'],
                'pct' => $data['pct'] !== '' ? $data['pct'] : null,
                'amount' => $data['amount'] !== '' ? $data['amount'] : null,
                'uses' => $data['uses'] ?? 1,
                'expiry' => $data['expiry'] ?? '',
                'desc' => $data['desc'] ?? '',
            ];
        } else {
            $data = $request->validate([
                'groupId' => ['required', 'integer'],
                'typeId' => ['required', 'integer'],
                'dueDate' => ['required', 'string', 'max:20'],
                'amount' => ['required', 'numeric', 'min:0.01'],
                'fineType' => ['nullable', 'string', 'max:30'],
                'pct' => ['nullable', 'numeric', 'min:0'],
                'fineAmt' => ['nullable', 'numeric', 'min:0'],
            ]);
            $attrs = [
                'group_id' => $data['groupId'],
                'type_id' => $data['typeId'],
                'due_date' => $data['dueDate'],
                'amount' => $data['amount'],
                'fine_type' => $data['fineType'] ?? 'None',
                'pct' => $data['pct'] ?? 0,
                'fine_amt' => $data['fineAmt'] ?? 0,
            ];
        }

        if ($existing) {
            $existing->update($attrs);

            return $existing->fresh();
        }

        return $model::create($attrs);
    }

    private function formatCatalog(string $type, $row): array
    {
        return $type === 'masters' ? $row->toFrontendArray() : $row->toArray();
    }
}
