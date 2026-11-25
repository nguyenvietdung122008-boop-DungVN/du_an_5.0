import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const temp = mkdtempSync(resolve(tmpdir(), 'techhub-auth-test-'));
process.env.TECHHUB_DATA_DIR = temp;
process.env.TECHHUB_ORIGIN = 'http://localhost:3000';
const { database } = await import('../deployment/storage.mjs');
const { createInvitedAccount, createSession, sessionUser, closeSession, ownerEmail } = await import('../deployment/auth.mjs');

function accountCommand(...args) {
    const result = spawnSync(process.execPath, ['deployment/accounts.mjs', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, 'Account management command failed.');
    return result.stdout;
}
function newInvite() {
    const result = accountCommand('invite', '7').match(/Mã mời: (\S+)/);
    assert(result, 'No invitation generated.');
    return result[1];
}

const password = randomBytes(18).toString('base64url');
const member = { username: 'learner', displayName: 'Thành viên mới', password };
let db;
try {
    const oldPassword = accountCommand('create', 'admin', 'Quản trị', 'admin').match(/Mật khẩu mới: (\S+)/)[1];
    db = database();
    const existingSession = await createSession('admin', oldPassword);
    assert(existingSession);
    const existingHeaders = new Headers({ Cookie: existingSession.split(';')[0] });
    assert.equal(sessionUser(existingHeaders).admin, true);

    const reservedInvite = newInvite();
    assert.equal(await createInvitedAccount({ ...member, username: ownerEmail, code: reservedInvite }), 'invalid');
    assert.equal(await createInvitedAccount({ ...member, username: 'invited-owner-test', code: reservedInvite }), 'ok');
    const rejected = spawnSync(process.execPath, ['deployment/accounts.mjs', 'create', ownerEmail, 'Invalid member', 'member'], { encoding: 'utf8' });
    assert.equal(rejected.status, 1);
    const ownerPassword = accountCommand('owner').match(/Mật khẩu mới: (\S+)/)[1];
    assert.equal(await createSession(ownerEmail, 'incorrect'), null);
    const ownerSession = await createSession(ownerEmail, ownerPassword);
    assert(ownerSession);
    const ownerHeaders = new Headers({ Cookie: ownerSession.split(';')[0] });
    assert.deepEqual(sessionUser(ownerHeaders), { id: 'local:' + ownerEmail, name: 'Quản trị TECHHUB VN', admin: true });
    assert(!accountCommand('owner').includes('Mật khẩu mới:'));
    assert(await createSession(ownerEmail, ownerPassword));
    assert.equal(sessionUser(ownerHeaders)?.admin, true);

    const invite = newInvite();
    assert.equal(await createInvitedAccount({ ...member, code: '' }), 'invitation');
    assert.equal(await createInvitedAccount({ ...member, code: invite, password: 'short' }), 'invalid');
    assert.equal(await createInvitedAccount({ ...member, code: invite }), 'ok');
    assert.equal(await createInvitedAccount({ ...member, username: 'another', code: invite }), 'invitation');
    assert.equal(await createSession(member.username, 'incorrect'), null);
    const session = await createSession(member.username, password);
    assert(session.includes('HttpOnly') && session.includes('SameSite=Lax'));
    const headers = new Headers({ Cookie: session.split(';')[0] });
    assert.deepEqual(sessionUser(headers), { id: 'local:learner', name: member.displayName, admin: false });
    closeSession(headers);
    assert.equal(sessionUser(headers), null);

    const retry = newInvite();
    assert.equal(await createInvitedAccount({ ...member, code: retry }), 'username');
    assert.equal(await createInvitedAccount({ ...member, username: 'retry-user', code: retry }), 'ok');

    const shared = newInvite();
    const attempts = await Promise.all([
        createInvitedAccount({ ...member, username: 'first', code: shared }),
        createInvitedAccount({ ...member, username: 'second', code: shared }),
    ]);
    assert.deepEqual(attempts.sort(), ['invitation', 'ok']);

    const expired = newInvite();
    db.exec('UPDATE selfhost_invites SET expires_at=0');
    assert.equal(await createInvitedAccount({ ...member, username: 'expired', code: expired }), 'invitation');
    assert.equal(sessionUser(existingHeaders).admin, true);
    console.log('PASS: designated administrator email, server-only provisioning, idempotent administrator setup, existing accounts, invitation validation, member role, password verification, logout, concurrent redemption and expiry.');
} finally {
    db?.close();
    rmSync(temp, { recursive: true, force: true });
}
