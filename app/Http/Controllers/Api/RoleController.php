<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'roles' => Role::orderBy('id')->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80', 'unique:roles,name'],
            'perms' => ['sometimes', 'array'],
        ]);

        $role = Role::create([
            'name' => trim($data['name']),
            'type' => 'Custom',
            'locked' => false,
            'perms' => $data['perms'] ?? [],
        ]);

        return response()->json(['role' => $role], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:80', Rule::unique('roles', 'name')->ignore($role->id)],
            'perms' => ['sometimes', 'array'],
        ]);

        if (isset($data['name']) && ! $role->locked) {
            $role->name = trim($data['name']);
        }
        if (array_key_exists('perms', $data)) {
            $role->perms = $data['perms'];
        }
        $role->save();

        return response()->json(['role' => $role]);
    }

    public function destroy(Role $role): JsonResponse
    {
        if ($role->locked) {
            return response()->json(['message' => 'System locked role cannot be deleted.'], 422);
        }

        $role->delete();

        return response()->json(['ok' => true]);
    }
}
