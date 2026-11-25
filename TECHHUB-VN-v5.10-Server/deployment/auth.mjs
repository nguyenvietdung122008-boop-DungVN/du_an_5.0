import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { database } from './storage.mjs';

const verifyPassword = promisify(scrypt);
const sessionSeconds = 12 * 60 * 60;
const cookieName = 'techhub_session';
let pendingLogins = 0;
const usernamePattern = /^[a-z0-9][a-z0-9._-]{1,39}$/;
export const ownerEmail = 'dvn122008@gmail.com';

export function isAccountUsername(username) {
    return typeof username === 'string' && (usernamePattern.test(username) || username === ownerEmail);
}

export function siteOrigin() {
    const parsed = new URL(process.env.TECHHUB_ORIGIN || 'http://localhost:3000');
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if (parsed.protocol !== 'https:' && (parsed.protocol !== 'http:' || !local)) {
        throw new Error('TECHHUB_ORIGIN phải dùng HTTPS cho tên miền trên Internet.');
    }
    return parsed.origin;
}

export function checkOrigin(request) {
    return request.headers.get('origin') === siteOrigin();
}

function tokenHash(token) {
    return createHash('sha256').update(token).digest('hex');
}

function sessionToken(headers) {
    return headers.get('cookie')?.match(/(?:^|;\s*)techhub_session=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1];
}

export function sessionUser(headers) {
    const token = sessionToken(headers);
    if (!token) return null;
    const row = database().prepare(`
        SELECT a.username,a.display_name,a.role
        FROM selfhost_sessions s JOIN selfhost_accounts a ON a.username=s.username
        WHERE s.token_hash=? AND s.expires_at>?
    `).get(tokenHash(token), Date.now());
    return row ? {
        id: 'local:' + String(row.username),
        name: String(row.display_name),
        admin: row.role === 'admin',
    } : null;
}

export async function createSession(username, password) {
    if (!isAccountUsername(username) || !password || password.length > 256) return null;
    if (pendingLogins >= 4) return null;
    pendingLogins += 1;
    try {
        const db = database();
        const account = db.prepare('SELECT salt,password_hash FROM selfhost_accounts WHERE username=?').get(username);
        const expected = Buffer.from(String(account?.password_hash ?? '0'.repeat(64)), 'hex');
        const derived = await verifyPassword(password, String(account?.salt ?? '0'.repeat(32)), 32);
        if (!timingSafeEqual(expected, derived) || !account) return null;

        const token = randomBytes(32).toString('base64url');
        const at = Date.now();
        db.prepare('DELETE FROM selfhost_sessions WHERE expires_at<=?').run(at);
        const inserted = db.prepare(`
            INSERT INTO selfhost_sessions(token_hash,username,expires_at)
            SELECT ?,username,? FROM selfhost_accounts WHERE username=? AND password_hash=?
        `).run(tokenHash(token), at + sessionSeconds * 1000, username, account.password_hash);
        return inserted.changes ? cookie(token, sessionSeconds) : null;
    } finally {
        pendingLogins -= 1;
    }
}

// Invitation redemption and account creation commit together.
// A duplicate username or expired invitation leaves the invitation unconsumed.
export async function createInvitedAccount({ username, displayName, password, code }) {
    if (!usernamePattern.test(username) || !displayName || displayName.length > 80
        || password.length < 12 || password.length > 256)
        return 'invalid';
    if (!/^[A-Za-z0-9_-]{32}$/.test(code)) return 'invitation';
    if (pendingLogins >= 4) return 'busy';
    const db = database();
    const hash = tokenHash(code);
    if (!db.prepare('SELECT 1 FROM selfhost_invites WHERE code_hash=? AND expires_at>?').get(hash, Date.now()))
        return 'invitation';
    pendingLogins += 1;
    try {
        const salt = randomBytes(16).toString('hex');
        const passwordHash = (await verifyPassword(password, salt, 32)).toString('hex');
        db.exec('BEGIN IMMEDIATE');
        try {
            const consumed = db.prepare('DELETE FROM selfhost_invites WHERE code_hash=? AND expires_at>?')
                .run(hash, Date.now());
            if (!consumed.changes) {
                db.exec('ROLLBACK');
                return 'invitation';
            }
            const inserted = db.prepare(
                "INSERT OR IGNORE INTO selfhost_accounts(username,display_name,role,salt,password_hash) VALUES(?,?,'member',?,?)",
            ).run(username, displayName, salt, passwordHash);
            if (!inserted.changes) {
                db.exec('ROLLBACK');
                return 'username';
            }
            db.exec('COMMIT');
            return 'ok';
        } catch (error) {
            if (db.isTransaction) db.exec('ROLLBACK');
            throw error;
        }
    } finally {
        pendingLogins -= 1;
    }
}

function cookie(value, maxAge) {
    const secure = siteOrigin().startsWith('https:') ? '; Secure' : '';
    return cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + secure;
}

export function closeSession(headers) {
    const token = sessionToken(headers);
    if (token) database().prepare('DELETE FROM selfhost_sessions WHERE token_hash=?').run(tokenHash(token));
    return cookie('', 0);
}
