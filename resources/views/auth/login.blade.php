<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{ $mode === 'staff' ? 'Admin Login' : 'User Login' }} — {{ $schoolName }}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      display: flex;
      background: #fff;
      color: #1e293b;
    }
    .login-left {
      width: 100%;
      max-width: 440px;
      padding: 48px 40px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: #ffffff;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 28px;
    }
    .brand img {
      max-height: 44px;
      max-width: 220px;
      object-fit: contain;
    }
    .brand-badge {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: #7c3aed;
      color: #fff;
      font-weight: 700;
      display: grid;
      place-items: center;
      font-size: 14px;
    }
    .brand-name { font-weight: 700; font-size: 18px; color: #0f172a; }
    h1 { font-size: 20px; font-weight: 600; margin-bottom: 18px; color: #334155; }
    .err {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 14px;
    }
    .field { margin-bottom: 14px; }
    .input {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid #dbe3ef;
      border-radius: 6px;
      background: #eff4fb;
      font-size: 14px;
      font-family: inherit;
      color: #0f172a;
      outline: none;
    }
    .input:focus { border-color: #7c3aed; background: #fff; }
    .btn-submit {
      width: 100%;
      padding: 12px 16px;
      border: none;
      border-radius: 6px;
      background: #22a559;
      color: #fff;
      font-size: 15px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      margin-top: 4px;
    }
    .btn-submit:hover { background: #1c8e4c; }
    .links {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 16px;
      font-size: 13px;
      color: #475569;
    }
    .links a { color: #475569; text-decoration: none; }
    .links a:hover { color: #0f172a; text-decoration: underline; }
    .login-right {
      flex: 1;
      min-height: 100vh;
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #4c1d95 100%);
      background-size: cover;
      background-position: center;
      position: relative;
    }
    @media (max-width: 768px) {
      .login-right { display: none; }
      .login-left { max-width: none; padding: 32px 24px; }
    }
  </style>
</head>
<body>
  <div class="login-left">
    <div class="brand">
      @if($logoUrl)
        <img src="{{ $logoUrl }}" alt="{{ $schoolName }}" />
      @else
        <div class="brand-badge">CS</div>
        <span class="brand-name">{{ $schoolName }}</span>
      @endif
    </div>

    <h1>{{ $mode === 'staff' ? 'Admin Login' : 'User Login' }}</h1>

    @if($errors->any())
      <div class="err">{{ $errors->first() }}</div>
    @endif

    <form method="POST" action="{{ $mode === 'staff' ? '/site/stafflogin' : '/site/userlogin' }}">
      @csrf
      <div class="field">
        <input class="input" type="email" name="email" value="{{ old('email') }}" placeholder="Email" required autofocus />
      </div>
      <div class="field">
        <input class="input" type="password" name="password" placeholder="Password" required />
      </div>
      <button class="btn-submit" type="submit">Sign In</button>
    </form>

    <div class="links">
      <span>Forgot Password?</span>
      @if($mode === 'staff')
        <a href="/site/userlogin">User Login &rarr;</a>
      @else
        <a href="/site/stafflogin">Staff Login &rarr;</a>
      @endif
    </div>
  </div>

  <div class="login-right" @if($bgUrl) style="background-image: url('{{ $bgUrl }}');" @endif></div>
</body>
</html>
