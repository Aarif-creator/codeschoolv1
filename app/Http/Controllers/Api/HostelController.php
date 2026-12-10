<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hostel;
use App\Models\HostelRoom;
use App\Models\HostelRoomType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HostelController extends Controller
{
    private function enrichRooms()
    {
        return HostelRoom::with(['hostel:id,name', 'roomType:id,name'])
            ->orderBy('id')
            ->get()
            ->map(function (HostelRoom $r) {
                return [
                    'id' => $r->id,
                    'hostel_id' => $r->hostel_id,
                    'hostel_name' => $r->hostel?->name ?? '',
                    'room_type_id' => $r->room_type_id,
                    'room_type_name' => $r->roomType?->name ?? '',
                    'room_no' => $r->room_no,
                    'no_of_bed' => (int) $r->no_of_bed,
                    'cost_per_bed' => (float) $r->cost_per_bed,
                    'description' => $r->description,
                ];
            });
    }

    public function bootstrap(): JsonResponse
    {
        return response()->json([
            'hostels' => Hostel::withCount('rooms')->orderBy('id')->get(),
            'roomTypes' => HostelRoomType::withCount('rooms')->orderBy('id')->get(),
            'rooms' => $this->enrichRooms(),
            'hostelTypes' => ['Boys', 'Girls', 'Combine'],
        ]);
    }

    public function storeHostel(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'type' => ['required', 'in:Boys,Girls,Combine'],
            'address' => ['nullable', 'string', 'max:220'],
            'intake' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $hostel = Hostel::create($data);

        return response()->json(['hostel' => $hostel, 'hostels' => Hostel::withCount('rooms')->orderBy('id')->get()], 201);
    }

    public function updateHostel(Request $request, Hostel $hostel): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'type' => ['required', 'in:Boys,Girls,Combine'],
            'address' => ['nullable', 'string', 'max:220'],
            'intake' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $hostel->update($data);

        return response()->json([
            'hostel' => $hostel->fresh(),
            'hostels' => Hostel::withCount('rooms')->orderBy('id')->get(),
            'rooms' => $this->enrichRooms(),
        ]);
    }

    public function destroyHostel(Hostel $hostel): JsonResponse
    {
        if ($hostel->rooms()->exists()) {
            return response()->json(['message' => 'Hostel has rooms assigned. Delete rooms first.'], 422);
        }
        $hostel->delete();

        return response()->json(['deleted' => true, 'hostels' => Hostel::withCount('rooms')->orderBy('id')->get()]);
    }

    public function storeRoomType(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $type = HostelRoomType::create($data);

        return response()->json(['roomType' => $type, 'roomTypes' => HostelRoomType::withCount('rooms')->orderBy('id')->get()], 201);
    }

    public function updateRoomType(Request $request, HostelRoomType $roomType): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $roomType->update($data);

        return response()->json([
            'roomType' => $roomType->fresh(),
            'roomTypes' => HostelRoomType::withCount('rooms')->orderBy('id')->get(),
            'rooms' => $this->enrichRooms(),
        ]);
    }

    public function destroyRoomType(HostelRoomType $roomType): JsonResponse
    {
        if ($roomType->rooms()->exists()) {
            return response()->json(['message' => 'Room type is in use by rooms. Delete rooms first.'], 422);
        }
        $roomType->delete();

        return response()->json(['deleted' => true, 'roomTypes' => HostelRoomType::withCount('rooms')->orderBy('id')->get()]);
    }

    public function storeRoom(Request $request): JsonResponse
    {
        $data = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
            'room_type_id' => ['required', 'integer', 'exists:hostel_room_types,id'],
            'room_no' => ['required', 'string', 'max:80'],
            'no_of_bed' => ['required', 'integer', 'min:1'],
            'cost_per_bed' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $room = HostelRoom::create($data);

        return response()->json(['room' => $room, 'rooms' => $this->enrichRooms()], 201);
    }

    public function updateRoom(Request $request, HostelRoom $room): JsonResponse
    {
        $data = $request->validate([
            'hostel_id' => ['required', 'integer', 'exists:hostels,id'],
            'room_type_id' => ['required', 'integer', 'exists:hostel_room_types,id'],
            'room_no' => ['required', 'string', 'max:80'],
            'no_of_bed' => ['required', 'integer', 'min:1'],
            'cost_per_bed' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);
        $room->update($data);

        return response()->json(['room' => $room->fresh(), 'rooms' => $this->enrichRooms()]);
    }

    public function destroyRoom(HostelRoom $room): JsonResponse
    {
        $room->delete();

        return response()->json(['deleted' => true, 'rooms' => $this->enrichRooms()]);
    }
}
