import { checkOrigin, createInvitedAccount, createSession, sessionUser } from '../../deployment/auth.mjs';
import { HttpError, readBody } from '../../lib/server';

export const dynamic = 'force-dynamic';

const responseHeaders = {
    'Cache-Control': 'no-store',
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'self'; script-src 'self'; font-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'same-origin',
    'X-Content-Type-Options': 'nosniff',
};

type Mode = 'login' | 'register';

const feedbackText = {
    loginFailed: 'Tên đăng nhập hoặc mật khẩu chưa đúng. Vui lòng thử lại.',
    invalid: 'Kiểm tra tên đăng nhập, tên hiển thị và mật khẩu tối thiểu 12 ký tự.',
    mismatch: 'Mật khẩu xác nhận chưa khớp.',
    invitation: 'Mã mời không hợp lệ, đã dùng hoặc đã hết hạn. Hãy xin mã mới từ quản trị viên.',
    username: 'Tên đăng nhập đã được sử dụng. Hãy chọn tên khác.',
    unavailable: 'Chưa thể xử lý yêu cầu lúc này. Vui lòng thử lại.',
    request: 'Yêu cầu không hợp lệ. Hãy tải lại trang rồi thử lại.',
} as const;

function passwordField(id: string, name: string, label: string, registration: boolean) {
    return `
        <label for="${id}">${label}</label>
        <div class="auth-password">
            <input id="${id}" name="${name}" type="password" autocomplete="${registration ? 'new-password' : 'current-password'}" ${registration ? 'minlength="12"' : ''} maxlength="256" required>
            <button type="button" class="password-toggle" data-password="${id}" aria-controls="${id}" aria-label="Hiện ${label.toLowerCase()}" aria-pressed="false">Hiện</button>
        </div>`;
}

function loginPage(mode: Mode, status = 200, error?: keyof typeof feedbackText, registered = false) {
    const isRegistration = mode === 'register';
    const errorMessage = error ? `<p class="auth-notice auth-error" role="alert">${feedbackText[error]}</p>` : '';
    return new Response(`<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${isRegistration ? 'Đăng ký' : 'Đăng nhập'} · TECHHUB VN</title>
    <link rel="icon" href="/favicon.svg">
    <link rel="stylesheet" href="/auth.css">
    <script src="/auth.js" defer></script>
</head>
<body>
    <div class="auth-top">
        <a class="auth-brand" href="/">
            <span class="auth-brandmark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>
                </svg>
            </span>
            <span>TECHHUB <strong>VN</strong></span>
        </a>
        <span class="auth-context">Cộng đồng công nghệ Việt Nam</span>
    </div>

    <main class="auth-shell" data-mode="${mode}">
        <div class="auth-content">
            <section class="auth-form" data-form="login" ${isRegistration ? 'hidden' : ''}>
                <h1 tabindex="-1">Đăng nhập</h1>
                <p class="auth-intro">Chào mừng bạn trở lại TECHHUB VN!</p>
                ${!isRegistration ? errorMessage : ''}
                ${registered && !isRegistration ? '<p class="auth-notice auth-success" role="status">Tạo tài khoản thành công. Hãy đăng nhập bằng tài khoản mới.</p>' : ''}
                <form method="post" action="/sign-in">
                    <label for="username">Tên đăng nhập hoặc email quản trị</label>
                    <input id="username" name="username" maxlength="40" autocomplete="username" autocapitalize="none" spellcheck="false" required>
                    ${passwordField('password', 'password', 'Mật khẩu', false)}
                    <button class="auth-submit" type="submit">Đăng nhập <span aria-hidden="true">→</span></button>
                </form>
                <p class="auth-switch">Chưa có tài khoản? <a href="/sign-in?mode=register" data-mode-link="register">Đăng ký</a></p>
                <p class="auth-help">Quên mật khẩu? Liên hệ quản trị viên để cấp lại.</p>
            </section>

            <section class="auth-form" data-form="register" ${isRegistration ? '' : 'hidden'}>
                <h1 tabindex="-1">Tạo tài khoản</h1>
                <p class="auth-intro">Tham gia cộng đồng bằng mã mời.</p>
                ${isRegistration ? errorMessage : ''}
                <form method="post" action="/sign-in?mode=register" data-registration-form>
                    <label for="register-name">Tên hiển thị</label>
                    <input id="register-name" name="displayName" maxlength="80" autocomplete="nickname" required>
                    <label for="register-username">Tên đăng nhập</label>
                    <input id="register-username" name="username" minlength="2" maxlength="40" autocomplete="username" autocapitalize="none" spellcheck="false" aria-describedby="username-hint" required>
                    <small id="username-hint">2–40 ký tự, bắt đầu bằng chữ không dấu hoặc số. Có thể dùng thêm dấu chấm, gạch ngang hoặc gạch dưới.</small>
                    <label for="invite-code">Mã mời</label>
                    <input id="invite-code" name="code" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Mã do quản trị viên cấp" required>
                    ${passwordField('register-password', 'password', 'Mật khẩu', true)}
                    <small>Ít nhất 12 ký tự.</small>
                    ${passwordField('register-confirm', 'confirm', 'Xác nhận mật khẩu', true)}
                    <button class="auth-submit" type="submit">Đăng ký <span aria-hidden="true">→</span></button>
                </form>
                <p class="auth-switch">Đã có tài khoản? <a href="/sign-in" data-mode-link="login">Đăng nhập</a></p>
            </section>
        </div>

        <aside class="auth-visual" aria-label="Về TECHHUB VN">
            <div class="auth-visual-copy" data-copy="login" ${isRegistration ? 'hidden' : ''}>
                <h2>Khám phá công nghệ.<br> Kết nối cùng nhau.</h2>
                <p>Học hỏi, chia sẻ kinh nghiệm và tìm thiết bị phù hợp cùng cộng đồng TECHHUB VN.</p>
            </div>
            <div class="auth-visual-copy" data-copy="register" ${isRegistration ? '' : 'hidden'}>
                <h2>Cùng nhau<br> tiến xa hơn.</h2>
                <p>Tham gia thảo luận, học điều mới và chia sẻ những gì bạn biết với cộng đồng.</p>
            </div>
        </aside>
    </main>
    <footer>TECHHUB VN · Kết nối tri thức và công nghệ</footer>
</body>
</html>`, { status, headers: responseHeaders });
}

function modeFor(request: Request): Mode {
    return new URL(request.url).searchParams.get('mode') === 'register' ? 'register' : 'login';
}

export function GET(request: Request) {
    if (sessionUser(request.headers)) return new Response(null, { status: 303, headers: { ...responseHeaders, Location: '/' } });
    return loginPage(modeFor(request), 200, undefined, new URL(request.url).searchParams.get('registered') === '1');
}

export async function POST(request: Request) {
    const mode = modeFor(request);
    if (!checkOrigin(request)) return loginPage(mode, 403, 'request');
    if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return loginPage(mode, 415, 'request');
    try {
        const form = new URLSearchParams(new TextDecoder().decode(await readBody(request, 12000)));
        const username = (form.get('username') || '').trim().toLowerCase();
        const password = form.get('password') || '';
        if (mode === 'register') {
            if (password !== form.get('confirm')) return loginPage(mode, 400, 'mismatch');
            const result = await createInvitedAccount({
                username,
                displayName: (form.get('displayName') || '').trim(),
                password,
                code: (form.get('code') || '').trim(),
            });
            if (result === 'ok') return new Response(null, { status: 303, headers: { ...responseHeaders, Location: '/sign-in?registered=1' } });
            if (result === 'busy') return loginPage(mode, 503, 'unavailable');
            return loginPage(mode, result === 'username' ? 409 : 400, result);
        }

        const cookie = await createSession(username, password);
        if (!cookie) return loginPage(mode, 401, 'loginFailed');
        return new Response(null, { status: 303, headers: { ...responseHeaders, 'Set-Cookie': cookie, Location: '/' } });
    } catch (error) {
        return loginPage(mode, error instanceof HttpError ? error.status : 503, error instanceof HttpError ? 'request' : 'unavailable');
    }
}
