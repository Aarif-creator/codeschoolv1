<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnnualHoliday;
use App\Models\CalendarEvent;
use App\Models\TodoItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CalendarTodoController extends Controller
{
    public function bootstrap(Request $request): JsonResponse
    {
        $userId = $request->user()?->id;

        $events = CalendarEvent::query()
            ->where(function ($q) use ($userId) {
                $q->whereIn('event_type', ['public', 'sameforall', 'protected'])
                    ->orWhere('user_id', $userId);
            })
            ->orderBy('start_at')
            ->get();

        $holidays = AnnualHoliday::with('holidayType:id,name')->orderBy('from_date')->get();

        $todos = TodoItem::query()
            ->where(fn ($q) => $q->where('user_id', $userId)->orWhereNull('user_id'))
            ->orderBy('is_completed')
            ->orderBy('due_date')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'events' => $events,
            'holidays' => $holidays,
            'todos' => $todos,
        ]);
    }

    public function storeEvent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after_or_equal:start_at'],
            'color' => ['nullable', 'string', 'max:30'],
            'event_type' => ['required', 'in:public,private,sameforall,protected'],
        ]);

        $item = CalendarEvent::create([
            ...$data,
            'color' => $data['color'] ?: '#0ea5e9',
            'user_id' => $request->user()?->id,
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateEvent(Request $request, CalendarEvent $event): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after_or_equal:start_at'],
            'color' => ['nullable', 'string', 'max:30'],
            'event_type' => ['required', 'in:public,private,sameforall,protected'],
        ]);

        $event->update($data);

        return response()->json(['item' => $event]);
    }

    public function destroyEvent(CalendarEvent $event): JsonResponse
    {
        $event->delete();

        return response()->json(['ok' => true]);
    }

    public function storeTodo(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:220'],
            'due_date' => ['required', 'date'],
        ]);

        $item = TodoItem::create([
            'user_id' => $request->user()?->id,
            'title' => $data['title'],
            'due_date' => $data['due_date'],
            'is_completed' => false,
        ]);

        return response()->json(['item' => $item], 201);
    }

    public function updateTodo(Request $request, TodoItem $todo): JsonResponse
    {
        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:220'],
            'due_date' => ['sometimes', 'required', 'date'],
            'is_completed' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('is_completed', $data)) {
            $data['completed_at'] = $data['is_completed'] ? now() : null;
        }

        $todo->update($data);

        return response()->json(['item' => $todo]);
    }

    public function destroyTodo(TodoItem $todo): JsonResponse
    {
        $todo->delete();

        return response()->json(['ok' => true]);
    }
}
