<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnnualHoliday;
use App\Models\HolidayType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnualCalendarController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'holidayTypes' => HolidayType::orderBy('id')->get(),
            'holidays' => AnnualHoliday::with('holidayType:id,name')->orderByDesc('from_date')->orderByDesc('id')->get(),
        ]);
    }

    public function storeType(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
        ]);

        $item = HolidayType::create([
            'name' => trim($data['name']),
            'is_system' => false,
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateType(Request $request, HolidayType $holidayType): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
        ]);

        $holidayType->update(['name' => trim($data['name'])]);

        return response()->json(['item' => $holidayType]);
    }

    public function destroyType(HolidayType $holidayType): JsonResponse
    {
        if ($holidayType->is_system) {
            return response()->json(['message' => 'System holiday type cannot be deleted.'], 422);
        }

        $holidayType->delete();

        return response()->json(['ok' => true]);
    }

    public function storeHoliday(Request $request): JsonResponse
    {
        $data = $request->validate([
            'holiday_type_id' => ['required', 'exists:holiday_types,id'],
            'from_date' => ['required', 'date'],
            'to_date' => ['required', 'date', 'after_or_equal:from_date'],
            'description' => ['required', 'string'],
            'front_site' => ['boolean'],
        ]);

        $item = AnnualHoliday::create([
            ...$data,
            'front_site' => (bool) ($data['front_site'] ?? false),
            'created_by' => $request->user()?->name ?? 'Admin',
        ]);
        $item->load('holidayType:id,name');

        return response()->json(['item' => $item], 201);
    }

    public function updateHoliday(Request $request, AnnualHoliday $holiday): JsonResponse
    {
        $data = $request->validate([
            'holiday_type_id' => ['required', 'exists:holiday_types,id'],
            'from_date' => ['required', 'date'],
            'to_date' => ['required', 'date', 'after_or_equal:from_date'],
            'description' => ['required', 'string'],
            'front_site' => ['boolean'],
        ]);

        $holiday->update([
            ...$data,
            'front_site' => (bool) ($data['front_site'] ?? false),
        ]);
        $holiday->load('holidayType:id,name');

        return response()->json(['item' => $holiday]);
    }

    public function destroyHoliday(AnnualHoliday $holiday): JsonResponse
    {
        $holiday->delete();

        return response()->json(['ok' => true]);
    }
}
