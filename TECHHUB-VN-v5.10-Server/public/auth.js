(() => {
    const shell = document.querySelector('.auth-shell');
    if (!shell) return;

    function switchMode(mode, focusHeading = false) {
        shell.dataset.mode = mode;
        document.title = (mode === 'register' ? 'Đăng ký' : 'Đăng nhập') + ' · TECHHUB VN';
        for (const panel of shell.querySelectorAll('[data-form]')) {
            panel.hidden = panel.dataset.form !== mode;
        }
        for (const copy of shell.querySelectorAll('[data-copy]')) {
            copy.hidden = copy.dataset.copy !== mode;
        }
        if (focusHeading) shell.querySelector('[data-form="' + mode + '"] h1')?.focus({ preventScroll: true });
    }

    for (const link of shell.querySelectorAll('[data-mode-link]')) {
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            shell.classList.add('has-interacted');
            history.pushState(null, '', link.getAttribute('href'));
            switchMode(link.dataset.modeLink, true);
        });
    }
    window.addEventListener('popstate', () => {
        shell.classList.add('has-interacted');
        const mode = new URL(location.href).searchParams.get('mode') === 'register' ? 'register' : 'login';
        switchMode(mode, true);
    });

    for (const button of shell.querySelectorAll('[data-password]')) {
        button.addEventListener('click', () => {
            const field = document.getElementById(button.dataset.password);
            const show = field.type === 'password';
            field.type = show ? 'text' : 'password';
            button.textContent = show ? 'Ẩn' : 'Hiện';
            const label = field.labels[0]?.textContent.trim().toLowerCase() || 'mật khẩu';
            button.setAttribute('aria-label', (show ? 'Ẩn ' : 'Hiện ') + label);
            button.setAttribute('aria-pressed', String(show));
        });
    }

    const registration = shell.querySelector('[data-registration-form]');
    const password = registration?.elements.namedItem('password');
    const confirmation = registration?.elements.namedItem('confirm');
    for (const input of [password, confirmation]) {
        input?.addEventListener('input', () => confirmation.setCustomValidity(''));
    }
    for (const form of shell.querySelectorAll('form')) {
        form.addEventListener('submit', event => {
            if (form === registration && password.value !== confirmation.value) {
                event.preventDefault();
                confirmation.setCustomValidity('Mật khẩu xác nhận chưa khớp.');
                confirmation.reportValidity();
                return;
            }
            form.querySelector('[type="submit"]').disabled = true;
        });
    }
    window.addEventListener('pageshow', () => {
        for (const button of shell.querySelectorAll('[type="submit"]')) button.disabled = false;
    });
})();
