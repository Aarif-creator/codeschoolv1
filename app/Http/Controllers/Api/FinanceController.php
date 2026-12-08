<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinanceEntry;
use App\Models\FinanceHead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FinanceController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'incomeHeads' => FinanceHead::where('kind', 'income')->orderBy('id')->get(['id', 'name', 'desc']),
            'expenseHeads' => FinanceHead::where('kind', 'expense')->orderBy('id')->get(['id', 'name', 'desc']),
            'incomes' => FinanceEntry::where('kind', 'income')->orderByDesc('id')->get()->map->toFrontendArray(),
            'expenses' => FinanceEntry::where('kind', 'expense')->orderByDesc('id')->get()->map->toFrontendArray(),
        ]);
    }

    public function storeHead(Request $request, string $kind): JsonResponse
    {
        abort_unless(in_array($kind, ['income', 'expense'], true), 404);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'desc' => ['nullable', 'string', 'max:500'],
        ]);

        $head = FinanceHead::create(['kind' => $kind] + $data);

        return response()->json(['head' => $head->only(['id', 'name', 'desc'])], 201);
    }

    public function updateHead(Request $request, FinanceHead $head): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'desc' => ['nullable', 'string', 'max:500'],
        ]);
        $head->update($data);

        return response()->json(['head' => $head->fresh()->only(['id', 'name', 'desc'])]);
    }

    public function destroyHead(FinanceHead $head): JsonResponse
    {
        if (FinanceEntry::where('head_id', $head->id)->exists()) {
            return response()->json(['message' => 'Cannot delete: head is in use'], 422);
        }
        $head->delete();

        return response()->json(['ok' => true]);
    }

    public function storeEntry(Request $request, string $kind): JsonResponse
    {
        abort_unless(in_array($kind, ['income', 'expense'], true), 404);
        $data = $this->validateEntry($request);
        $entry = FinanceEntry::create(['kind' => $kind] + $data);

        return response()->json(['entry' => $entry->toFrontendArray()], 201);
    }

    public function updateEntry(Request $request, FinanceEntry $entry): JsonResponse
    {
        $entry->update($this->validateEntry($request));

        return response()->json(['entry' => $entry->fresh()->toFrontendArray()]);
    }

    public function destroyEntry(FinanceEntry $entry): JsonResponse
    {
        $entry->delete();

        return response()->json(['ok' => true]);
    }

    private function validateEntry(Request $request): array
    {
        $data = $request->validate([
            'headId' => ['required', 'integer', 'exists:finance_heads,id'],
            'name' => ['required', 'string', 'max:160'],
            'invoice' => ['nullable', 'string', 'max:60'],
            'date' => ['required', 'string', 'max:20'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'doc' => ['nullable', 'string', 'max:255'],
            'desc' => ['nullable', 'string', 'max:1000'],
        ]);

        return [
            'head_id' => $data['headId'],
            'name' => $data['name'],
            'invoice' => $data['invoice'] ?? '',
            'date' => $data['date'],
            'amount' => $data['amount'],
            'doc' => $data['doc'] ?? '',
            'desc' => $data['desc'] ?? '',
        ];
    }
}
