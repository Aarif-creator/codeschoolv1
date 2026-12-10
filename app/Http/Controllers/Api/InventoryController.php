<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HrStaff;
use App\Models\InventoryCategory;
use App\Models\InventoryIssue;
use App\Models\InventoryItem;
use App\Models\InventoryStock;
use App\Models\InventoryStore;
use App\Models\InventorySupplier;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class InventoryController extends Controller
{
    private function availableQtyFor(int $itemId): int
    {
        $stocks = InventoryStock::where('item_id', $itemId)->get(['symbol', 'quantity']);
        $totalStock = 0;
        foreach ($stocks as $st) {
            $totalStock += ($st->symbol === '-' ? -1 : 1) * (int) $st->quantity;
        }
        $unreturned = (int) InventoryIssue::where('item_id', $itemId)
            ->where('is_returned', false)
            ->sum('quantity');

        return max(0, $totalStock - $unreturned);
    }

    private function enrichItems()
    {
        $stockTotals = [];
        foreach (InventoryStock::all(['item_id', 'symbol', 'quantity']) as $st) {
            $stockTotals[$st->item_id] = ($stockTotals[$st->item_id] ?? 0) + (($st->symbol === '-' ? -1 : 1) * (int) $st->quantity);
        }
        $issuedTotals = InventoryIssue::where('is_returned', false)
            ->selectRaw('item_id, SUM(quantity) as qty')
            ->groupBy('item_id')
            ->pluck('qty', 'item_id');

        return InventoryItem::with('category:id,name')
            ->orderByDesc('id')
            ->get()
            ->map(function (InventoryItem $item) use ($stockTotals, $issuedTotals) {
                $avail = ($stockTotals[$item->id] ?? 0) - (int) ($issuedTotals[$item->id] ?? 0);

                return [
                    'id' => $item->id,
                    'category_id' => $item->category_id,
                    'category_name' => $item->category?->name ?? '',
                    'name' => $item->name,
                    'unit' => $item->unit,
                    'description' => $item->description,
                    'available_qty' => max(0, $avail),
                ];
            });
    }

    private function enrichStocks()
    {
        return InventoryStock::with(['category:id,name', 'item:id,name', 'supplier:id,name', 'store:id,name,code'])
            ->orderByDesc('stock_date')
            ->orderByDesc('id')
            ->get()
            ->map(function (InventoryStock $st) {
                return [
                    'id' => $st->id,
                    'category_id' => $st->category_id,
                    'category_name' => $st->category?->name ?? '',
                    'item_id' => $st->item_id,
                    'item_name' => $st->item?->name ?? '',
                    'supplier_id' => $st->supplier_id,
                    'supplier_name' => $st->supplier?->name ?? '',
                    'store_id' => $st->store_id,
                    'store_name' => $st->store ? ($st->store->name.($st->store->code ? " ({$st->store->code})" : '')) : '',
                    'symbol' => $st->symbol,
                    'quantity' => (int) $st->quantity,
                    'purchase_price' => (float) $st->purchase_price,
                    'stock_date' => $st->stock_date?->format('Y-m-d'),
                    'attachment_url' => $st->attachment_url,
                    'attachment_name' => $st->attachment_name,
                    'description' => $st->description,
                ];
            });
    }

    private function enrichIssues()
    {
        return InventoryIssue::with(['category:id,name', 'item:id,name'])
            ->orderByDesc('issue_date')
            ->orderByDesc('id')
            ->get()
            ->map(function (InventoryIssue $iss) {
                return [
                    'id' => $iss->id,
                    'user_type' => $iss->user_type,
                    'issue_to' => $iss->issue_to,
                    'issue_by' => $iss->issue_by,
                    'issue_date' => $iss->issue_date?->format('Y-m-d'),
                    'return_date' => $iss->return_date?->format('Y-m-d'),
                    'returned_at' => $iss->returned_at?->format('Y-m-d'),
                    'note' => $iss->note,
                    'category_id' => $iss->category_id,
                    'category_name' => $iss->category?->name ?? '',
                    'item_id' => $iss->item_id,
                    'item_name' => $iss->item?->name ?? '',
                    'quantity' => (int) $iss->quantity,
                    'is_returned' => (bool) $iss->is_returned,
                ];
            });
    }

    public function bootstrap(): JsonResponse
    {
        $staff = HrStaff::orderBy('id')->get(['id', 'staff_id', 'name', 'surname', 'role'])->map(function (HrStaff $s) {
            return [
                'id' => $s->id,
                'role' => $s->role ?: 'Staff',
                'label' => trim($s->name.' '.($s->surname ?? '')).($s->staff_id ? " ({$s->staff_id})" : ''),
            ];
        });

        return response()->json([
            'categories' => InventoryCategory::orderBy('id')->get(),
            'stores' => InventoryStore::orderBy('id')->get(),
            'suppliers' => InventorySupplier::orderBy('id')->get(),
            'items' => $this->enrichItems(),
            'stocks' => $this->enrichStocks(),
            'issues' => $this->enrichIssues(),
            'roles' => Role::orderBy('id')->pluck('name'),
            'staff' => $staff,
        ]);
    }

    public function uploadAttachment(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png,webp,txt,csv', 'max:10240'],
        ]);
        $file = $data['file'];
        $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $filename = Str::random(16).'.'.$ext;
        $dir = public_path('uploads/inventory');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        file_put_contents($dir.DIRECTORY_SEPARATOR.$filename, $file->get());

        return response()->json([
            'url' => 'uploads/inventory/'.$filename,
            'name' => $file->getClientOriginalName(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $cat = InventoryCategory::create($data);

        return response()->json(['category' => $cat, 'categories' => InventoryCategory::orderBy('id')->get()], 201);
    }

    public function updateCategory(Request $request, InventoryCategory $category): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $category->update($data);

        return response()->json(['category' => $category->fresh(), 'categories' => InventoryCategory::orderBy('id')->get()]);
    }

    public function destroyCategory(InventoryCategory $category): JsonResponse
    {
        if ($category->items()->exists()) {
            return response()->json(['message' => 'Category has items. Delete items first.'], 422);
        }
        $category->delete();

        return response()->json(['deleted' => true, 'categories' => InventoryCategory::orderBy('id')->get()]);
    }

    public function storeStore(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $store = InventoryStore::create($data);

        return response()->json(['store' => $store, 'stores' => InventoryStore::orderBy('id')->get()], 201);
    }

    public function updateStore(Request $request, InventoryStore $store): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $store->update($data);

        return response()->json(['store' => $store->fresh(), 'stores' => InventoryStore::orderBy('id')->get()]);
    }

    public function destroyStore(InventoryStore $store): JsonResponse
    {
        $store->delete();

        return response()->json(['deleted' => true, 'stores' => InventoryStore::orderBy('id')->get()]);
    }

    public function storeSupplier(Request $request): JsonResponse
    {
        $data = $this->validateSupplier($request);
        $sup = InventorySupplier::create($data);

        return response()->json(['supplier' => $sup, 'suppliers' => InventorySupplier::orderBy('id')->get()], 201);
    }

    public function updateSupplier(Request $request, InventorySupplier $supplier): JsonResponse
    {
        $data = $this->validateSupplier($request);
        $supplier->update($data);

        return response()->json(['supplier' => $supplier->fresh(), 'suppliers' => InventorySupplier::orderBy('id')->get()]);
    }

    public function destroySupplier(InventorySupplier $supplier): JsonResponse
    {
        $supplier->delete();

        return response()->json(['deleted' => true, 'suppliers' => InventorySupplier::orderBy('id')->get()]);
    }

    public function storeItem(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:inventory_categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'unit' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        if (InventoryItem::where('category_id', $data['category_id'])->whereRaw('LOWER(name) = ?', [strtolower($data['name'])])->exists()) {
            return response()->json(['message' => 'Item already exists in this category.'], 422);
        }
        $item = InventoryItem::create($data);

        return response()->json(['item' => $item, 'items' => $this->enrichItems()], 201);
    }

    public function updateItem(Request $request, InventoryItem $item): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:inventory_categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'unit' => ['required', 'string', 'max:60'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        if (InventoryItem::where('id', '!=', $item->id)->where('category_id', $data['category_id'])->whereRaw('LOWER(name) = ?', [strtolower($data['name'])])->exists()) {
            return response()->json(['message' => 'Item already exists in this category.'], 422);
        }
        $item->update($data);

        return response()->json(['item' => $item->fresh(), 'items' => $this->enrichItems()]);
    }

    public function destroyItem(InventoryItem $item): JsonResponse
    {
        if ($item->issues()->where('is_returned', false)->exists()) {
            return response()->json(['message' => 'Cannot delete item with unreturned issues.'], 422);
        }
        $item->delete();

        return response()->json(['deleted' => true, 'items' => $this->enrichItems()]);
    }

    public function storeStock(Request $request): JsonResponse
    {
        $data = $this->validateStock($request);
        $stock = InventoryStock::create($data);

        return response()->json(['stock' => $stock, 'stocks' => $this->enrichStocks(), 'items' => $this->enrichItems()], 201);
    }

    public function updateStock(Request $request, InventoryStock $stock): JsonResponse
    {
        $data = $this->validateStock($request);
        $stock->update($data);

        return response()->json(['stock' => $stock->fresh(), 'stocks' => $this->enrichStocks(), 'items' => $this->enrichItems()]);
    }

    public function destroyStock(InventoryStock $stock): JsonResponse
    {
        $stock->delete();

        return response()->json(['deleted' => true, 'stocks' => $this->enrichStocks(), 'items' => $this->enrichItems()]);
    }

    public function storeIssue(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_type' => ['required', 'string', 'max:80'],
            'issue_to' => ['required', 'string', 'max:140'],
            'issue_by' => ['required', 'string', 'max:140'],
            'issue_date' => ['required', 'date'],
            'return_date' => ['nullable', 'date'],
            'note' => ['nullable', 'string', 'max:1000'],
            'category_id' => ['required', 'integer', 'exists:inventory_categories,id'],
            'item_id' => ['required', 'integer', 'exists:inventory_items,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $avail = $this->availableQtyFor((int) $data['item_id']);
        if ((int) $data['quantity'] > $avail) {
            return response()->json(['message' => "Only {$avail} available in stock."], 422);
        }

        $data['is_returned'] = false;
        $issue = InventoryIssue::create($data);

        return response()->json(['issue' => $issue, 'issues' => $this->enrichIssues(), 'items' => $this->enrichItems()], 201);
    }

    public function returnIssue(InventoryIssue $issue): JsonResponse
    {
        if ($issue->is_returned) {
            return response()->json(['message' => 'Item already returned.'], 422);
        }
        $issue->update([
            'is_returned' => true,
            'returned_at' => date('Y-m-d'),
        ]);

        return response()->json(['issue' => $issue->fresh(), 'issues' => $this->enrichIssues(), 'items' => $this->enrichItems()]);
    }

    public function destroyIssue(InventoryIssue $issue): JsonResponse
    {
        $issue->delete();

        return response()->json(['deleted' => true, 'issues' => $this->enrichIssues(), 'items' => $this->enrichItems()]);
    }

    private function validateSupplier(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:140'],
            'address' => ['nullable', 'string', 'max:1000'],
            'contact_person_name' => ['nullable', 'string', 'max:140'],
            'contact_person_phone' => ['nullable', 'string', 'max:40'],
            'contact_person_email' => ['nullable', 'email', 'max:140'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
    }

    private function validateStock(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'integer', 'exists:inventory_categories,id'],
            'item_id' => ['required', 'integer', 'exists:inventory_items,id'],
            'supplier_id' => ['nullable', 'integer', 'exists:inventory_suppliers,id'],
            'store_id' => ['nullable', 'integer', 'exists:inventory_stores,id'],
            'symbol' => ['required', 'in:+,-'],
            'quantity' => ['required', 'integer', 'min:1'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'stock_date' => ['required', 'date'],
            'attachment_url' => ['nullable', 'string', 'max:255'],
            'attachment_name' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
    }
}
