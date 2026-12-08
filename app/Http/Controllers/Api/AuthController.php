<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()?->load('role');
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        return response()->json(['user' => $this->formatUser($user)]);
    }

    public function login(Request $request): JsonResponse
    {
        $creds = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($creds, true)) {
            return response()->json(['message' => 'Invalid email or password.'], 422);
        }

        $user = Auth::user()->load('role');
        if ($user->status !== 'active') {
            Auth::logout();

            return response()->json(['message' => 'Account is inactive.'], 403);
        }

        $request->session()->regenerate();

        return response()->json(['user' => $this->formatUser($user)]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['ok' => true]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'profile' => ['sometimes', 'array'],
        ]);

        $user->update([
            'name' => trim($data['name']),
            'email' => trim($data['email']),
            'profile' => array_merge($user->profile ?? [], $data['profile'] ?? []),
        ]);

        return response()->json(['user' => $this->formatUser($user->fresh('role'))]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'currentPassword' => ['required', 'string'],
            'newPassword' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        if (! Hash::check($data['currentPassword'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }

        $user->update(['password' => $data['newPassword']]);

        return response()->json(['ok' => true]);
    }

    private function formatUser($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'status' => $user->status,
            'profile' => $user->profile ?? [],
            'role' => $user->role ? [
                'id' => $user->role->id,
                'name' => $user->role->name,
                'perms' => $user->role->perms ?? [],
            ] : null,
        ];
    }
}
