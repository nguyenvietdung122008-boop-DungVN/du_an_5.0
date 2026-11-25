import { createHash, randomBytes, scryptSync } from 'node:crypto';
import { database } from './storage.mjs';
import { isAccountUsername, ownerEmail } from './auth.mjs';

function main() {
    const [action, rawUsername, displayName, role] = process.argv.slice(2);
    if (action === 'invite') {
        const days = Number(rawUsername ?? 7);
        if (!Number.isInteger(days) || days < 1 || days > 30 || displayName !== undefined)
            throw new Error('Cú pháp: invite [số ngày từ 1 đến 30]');
        const db = database();
        const code = randomBytes(24).toString('base64url');
        const codeHash = createHash('sha256').update(code).digest('hex');
        const expiresAt = Date.now() + days * 86400000;
        db.prepare('DELETE FROM selfhost_invites WHERE expires_at<=?').run(Date.now());
        db.prepare('INSERT INTO selfhost_invites(code_hash,expires_at) VALUES(?,?)').run(codeHash, expiresAt);
        process.stdout.write('Mã mời: ' + code + '\nHạn dùng: ' + new Date(expiresAt).toISOString() + '\n');
        return;
    }
    if (action === 'owner' && rawUsername !== undefined) throw new Error('Cú pháp: owner');
    const username = action === 'owner' ? ownerEmail : rawUsername?.trim().toLowerCase();
    if (!isAccountUsername(username) || !['create', 'reset', 'owner'].includes(action)) {
        throw new Error('Cú pháp: owner hoặc create <tên-đăng-nhập> "<tên hiển thị>" <admin|member> hoặc reset <tên-đăng-nhập> hoặc invite [số ngày]');
    }
    if (action === 'create' && (!displayName?.trim() || displayName.trim().length > 80 || !['admin', 'member'].includes(role))) {
        throw new Error('Tên hiển thị phải có 1–80 ký tự. Vai trò là admin hoặc member.');
    }
    if (action === 'create' && username === ownerEmail && role !== 'admin') {
        throw new Error('Email quản trị được dành riêng cho tài khoản admin.');
    }

    const password = randomBytes(18).toString('base64url');
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 32).toString('hex');
    const db = database();

    db.exec('BEGIN IMMEDIATE');
    try {
        if (action === 'owner') {
            const existing = db.prepare('SELECT role FROM selfhost_accounts WHERE username=?').get(username);
            if (existing?.role === 'admin') {
                db.exec('COMMIT');
                process.stdout.write('Tài khoản quản trị đã tồn tại: ' + username + '\nMật khẩu hiện tại được giữ nguyên.\n');
                return;
            }
            // Chỉ người vận hành server có thể cấp tài khoản chủ sở hữu.
            // Nếu email đã có bản ghi member, đặt mật khẩu mới và thu hồi phiên cũ.
            db.prepare(`INSERT INTO selfhost_accounts(username,display_name,role,salt,password_hash)
                VALUES(?,?,'admin',?,?) ON CONFLICT(username) DO UPDATE SET
                role='admin',salt=excluded.salt,password_hash=excluded.password_hash`)
                .run(username, 'Quản trị TECHHUB VN', salt, hash);
            db.prepare('DELETE FROM selfhost_sessions WHERE username=?').run(username);
        } else if (action === 'create') {
            const result = db.prepare(
                'INSERT OR IGNORE INTO selfhost_accounts(username,display_name,role,salt,password_hash) VALUES(?,?,?,?,?)',
            ).run(username, displayName.trim(), role, salt, hash);
            if (!result.changes) throw new Error('Tên đăng nhập đã tồn tại.');
        } else {
            const result = db.prepare('UPDATE selfhost_accounts SET salt=?,password_hash=? WHERE username=?').run(salt, hash, username);
            if (!result.changes) throw new Error('Không tìm thấy tài khoản.');
            db.prepare('DELETE FROM selfhost_sessions WHERE username=?').run(username);
        }
        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }
    process.stdout.write('Tên đăng nhập: ' + username + '\nMật khẩu mới: ' + password + '\n');
}

try {
    main();
} catch (error) {
    process.stderr.write((error instanceof Error ? error.message : 'Không thể cập nhật tài khoản.') + '\n');
    process.exitCode = 1;
}
