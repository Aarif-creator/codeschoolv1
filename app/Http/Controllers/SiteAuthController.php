<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class SiteAuthController extends Controller
{
    public function showStaffLogin(): View|RedirectResponse
    {
        return $this->renderLogin('staff');
    }

    public function showUserLogin(): View|RedirectResponse
    {
        return $this->renderLogin('user');
    }

    public function loginStaff(Request $request): RedirectResponse
    {
        return $this->attemptLogin($request, 'staff');
    }

    public function loginUser(Request $request): RedirectResponse
    {
        return $this->attemptLogin($request, 'user');
    }

    public function logout(Request $request): RedirectResponse
    {
        $isStaff = $request->user()?->role?->name !== 'Student';
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect($isStaff ? '/site/stafflogin' : '/site/userlogin');
    }

    private function renderLogin(string $mode): View|RedirectResponse
    {
        if (Auth::check()) {
            return redirect('/');
        }

        $settings = Setting::whereIn('group', ['general', 'logos', 'loginBgs'])
            ->pluck('payload', 'group');

        $general = $settings['general'] ?? [];
        $logos = collect($settings['logos'] ?? [])->keyBy('key');
        $loginBgs = collect($settings['loginBgs'] ?? [])->keyBy('key');

        $bgKey = $mode === 'staff' ? 'adminBg' : 'userBg';

        return view('auth.login', [
            'mode' => $mode,
            'schoolName' => $general['schoolName'] ?? 'CodeSchool',
            'logoUrl' => $logos->get('adminLogo')['url'] ?? '',
            'bgUrl' => $loginBgs->get($bgKey)['url'] ?? '',
        ]);
    }

    private function attemptLogin(Request $request, string $mode): RedirectResponse
    {
        $creds = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($creds, $request->boolean('remember'))) {
            return back()->withErrors(['email' => 'Invalid email or password.'])->onlyInput('email');
        }

        $user = Auth::user()->load('role');
        if ($user->status !== 'active') {
            Auth::logout();

            return back()->withErrors(['email' => 'Account is inactive.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended('/');
    }
}
