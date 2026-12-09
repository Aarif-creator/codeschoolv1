<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    private const ALLOWED_GROUPS = [
        'general', 'logos', 'loginBgs', 'theme', 'mobile', 'panel', 'fees',
        'idGen', 'attendance', 'gdrive', 'whatsapp', 'chat', 'maintenance',
        'misc', 'modules', 'notifications', 'sessions', 'whatsappMessaging',
        'emailSetting', 'smsSetting',
    ];

    private const PRIVATE_GROUPS = [
        'emailSetting', 'smsSetting', 'whatsappMessaging',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Setting::query();
        if (! $request->user()) {
            $query->whereNotIn('group', self::PRIVATE_GROUPS);
        }
        $settings = $query->pluck('payload', 'group');

        return response()->json(['settings' => $settings]);
    }

    public function update(Request $request, string $group): JsonResponse
    {
        if (! in_array($group, self::ALLOWED_GROUPS, true)) {
            return response()->json(['message' => 'Unknown settings group.'], 422);
        }

        $data = $request->validate([
            'payload' => ['required', 'array'],
        ]);

        $setting = Setting::updateOrCreate(
            ['group' => $group],
            ['payload' => $data['payload']]
        );

        return response()->json([
            'group' => $setting->group,
            'payload' => $setting->payload,
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'group' => ['required', 'in:logos,loginBgs'],
            'key' => ['required', 'string', 'max:40'],
            'file' => ['required', 'image', 'max:4096'],
        ]);

        $file = $data['file'];
        $ext = $file->getClientOriginalExtension() ?: 'png';
        $filename = $data['key'].'.'.$ext;
        $dir = public_path('uploads/settings');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $file->move($dir, $filename);
        $url = '/uploads/settings/'.$filename.'?v='.time();

        $setting = Setting::firstOrNew(['group' => $data['group']]);
        $items = is_array($setting->payload) ? $setting->payload : [];
        $updated = false;
        foreach ($items as &$item) {
            if (($item['key'] ?? '') === $data['key']) {
                $item['file'] = $file->getClientOriginalName();
                $item['url'] = $url;
                $updated = true;
            }
        }
        if (! $updated) {
            $items[] = ['key' => $data['key'], 'file' => $file->getClientOriginalName(), 'url' => $url];
        }
        $setting->payload = $items;
        $setting->save();

        return response()->json(['url' => $url, 'file' => $file->getClientOriginalName(), 'payload' => $items]);
    }
}
