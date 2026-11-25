import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import ts from 'typescript';

mkdirSync('.sites-runtime', { recursive: true });
const temp = mkdtempSync(resolve('.sites-runtime/ai-tests-'));
for (const name of ['content', 'learning', 'media', 'server', 'search', 'ai']) {
    const code = ts.transpileModule(readFileSync(`lib/${name}.ts`, 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
    }).outputText.replace(/from '(\.\/(?:content|learning|media|server|search|ai))'/g, "from '$1.mjs'");
    writeFileSync(resolve(temp, name + '.mjs'), code);
}
const databaseFile = resolve(temp, 'test.sqlite');
const db = new DatabaseSync(databaseFile);
const second = new DatabaseSync(databaseFile);
const originalFetch = globalThis.fetch;
const originalKey = process.env.OPENAI_API_KEY;
const originalLimit = process.env.AI_DAILY_LIMIT;
try {
    db.exec(`
        CREATE TABLE selfhost_ai_usage(id INTEGER PRIMARY KEY,member TEXT NOT NULL,used_at INTEGER NOT NULL);
        CREATE TABLE selfhost_ai_news(id INTEGER PRIMARY KEY,answer TEXT NOT NULL,updated_at INTEGER NOT NULL);
        CREATE TABLE selfhost_ai_news_runs(slot INTEGER PRIMARY KEY,state TEXT NOT NULL,started_at INTEGER NOT NULL,finished_at INTEGER);
    `);
    const { askOpenAI, parseAnswer, aiStatus, handleAI, runScheduledNews, newsSlot } = await import(resolve(temp, 'ai.mjs'));
    const { rankSearch } = await import(resolve(temp, 'search.mjs'));
    const output = {
        status: 'completed',
        output: [
            { type: 'web_search_call', status: 'completed' },
            { type: 'message', content: [{
                type: 'output_text', text: 'Tin kiểm thử từ nguồn công khai.',
                annotations: [
                    { type: 'url_citation', url: 'https://example.org/news', title: 'Nguồn kiểm thử', end_index: 30 },
                    { type: 'url_citation', url: 'https://example.org/news', title: 'Nguồn kiểm thử', end_index: 30 },
                    { type: 'url_citation', url: 'javascript:invalid', title: 'URL không hợp lệ', end_index: 30 },
                ],
            }] },
        ],
    };
    const result = parseAnswer(output);
    assert.equal(result.sources.length, 1);
    assert.equal(result.sections[0].citations.length, 1);
    assert.throws(() => parseAnswer({ ...output, status: 'incomplete' }), e => e.status === 502);
    assert.throws(() => parseAnswer({ ...output, output: [output.output[1]] }), e => e.status === 502);

    const items = [{ title: 'Màn hình', body: 'Thiết bị' }, { title: 'Laptop học Python', body: 'RAM 16GB' }];
    assert.equal(rankSearch(items, 'toi muon tim may tinh xach tay', item => item)[0].title, 'Laptop học Python');
    assert.equal(rankSearch(items, 'man hinh', item => item)[0].title, 'Màn hình');

    const send = (body, user = 'member', ask) => handleAI(new Request('https://hub.test/api/ai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }), db, user, ask);
    delete process.env.OPENAI_API_KEY;
    assert.equal(aiStatus(db).enabled, false);
    const morning = Date.parse('2026-11-25T00:00:00Z');
    const evening = Date.parse('2026-11-25T12:00:00Z');
    const tomorrow = Date.parse('2026-11-26T00:00:00Z');
    assert.equal(newsSlot(morning - 1), morning - 12 * 3600000);
    assert.equal(aiStatus(db, morning - 1).nextNewsAt, new Date(morning).toISOString());
    assert.equal(await runScheduledNews(db, () => morning), false);
    await assert.rejects(() => send({ action: 'search', query: 'Python' }), e => e.status === 503);
    process.env.OPENAI_API_KEY = 'test-only';
    process.env.AI_DAILY_LIMIT = '100';
    let calls = 0;
    globalThis.fetch = async (url, options) => {
        calls++;
        assert.equal(url, 'https://api.openai.com/v1/responses');
        assert.equal(options.headers.Authorization, 'Bearer test-only');
        const body = JSON.parse(options.body);
        assert.equal(body.tool_choice, 'required');
        assert.equal(body.tools[0].type, 'web_search');
        assert.equal(body.store, false);
        assert([4, 6].includes(body.max_tool_calls));
        assert.equal(typeof body.input, 'string');
        return Response.json(output);
    };
    const lookup = await send({ action: 'search', query: 'Python' });
    assert.equal(lookup.answer.sources[0].url, 'https://example.org/news');
    assert.equal(lookup.cached, false);

    // The request route cannot refresh news, even when the key is enabled.
    await assert.rejects(() => send({ action: 'news' }), error => error.status === 405);
    assert.equal(calls, 1);
    assert.equal(await runScheduledNews(db, () => morning - 1), false);
    assert.equal(await runScheduledNews(db, () => morning + 60000), false);
    assert.equal(await runScheduledNews(db, () => morning + 3600000), false);
    assert.equal(calls, 1);

    let clock = morning + 10000;
    const [first, duplicate] = await Promise.all([
        runScheduledNews(db, () => clock), runScheduledNews(second, () => clock),
    ]);
    assert.equal(first, true);
    assert.equal(duplicate, false);
    assert.equal(calls, 2);
    assert.equal(await runScheduledNews(second, () => morning + 50000), false);
    const published = aiStatus(db, morning + 90000);
    assert.equal(published.newsState, 'success');
    assert.equal(published.newsFresh, true);
    assert.equal(published.nextNewsAt, new Date(evening).toISOString());
    assert.deepEqual(aiStatus(second, morning + 3600000).news, published.news);
    assert.equal(await runScheduledNews(db, () => morning + 3600000), false);

    clock = evening + 10000;
    const failing = async () => { throw Error('upstream unavailable'); };
    assert.equal(await runScheduledNews(db, () => clock, failing), false);
    assert.equal(aiStatus(db, evening + 90000).newsState, 'failed');
    assert.equal(aiStatus(db, evening + 90000).newsFresh, false);
    assert.deepEqual(aiStatus(db, evening + 90000).news, published.news);
    assert.equal(await runScheduledNews(second, () => evening + 30000), false);
    assert.equal(calls, 2);

    // A server that misses the next minute waits for the following slot.
    assert.equal(aiStatus(db, tomorrow + 5 * 60000).newsState, 'missed');
    assert.equal(await runScheduledNews(db, () => tomorrow + 5 * 60000), false);
    clock = tomorrow + 12 * 3600000 + 10000;
    assert.equal(await runScheduledNews(db, () => clock), true);
    assert.equal(calls, 3);
    assert.equal(aiStatus(db, clock).newsState, 'success');

    // Independent interactive searches retain their own rate limit.
    db.exec("DELETE FROM selfhost_ai_usage WHERE member='member'");
    await send({ action: 'search', query: 'AI' });
    await send({ action: 'search', query: 'AI' });
    await send({ action: 'search', query: 'AI' });
    await assert.rejects(() => send({ action: 'search', query: 'AI' }), e => e.status === 429);
    process.env.AI_DAILY_LIMIT = '1';
    await assert.rejects(() => send({ action: 'search', query: 'AI' }, 'new-member'), e => e.status === 429);
    await assert.rejects(() => send({ action: 'search', query: '' }), e => e.status === 400);
    globalThis.fetch = async () => Response.json({}, { status: 401 });
    await assert.rejects(() => askOpenAI({ action: 'search', query: 'AI' }, 'test-only'), e => e.status === 503);
    console.log('PASS: source annotations, search ranking, disabled state, OpenAI request contract, Vietnam-time slots, persistent duplicate prevention, missed/failed slots and retained digest, request limits and provider errors.');
} finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
    if (originalLimit === undefined) delete process.env.AI_DAILY_LIMIT;
    else process.env.AI_DAILY_LIMIT = originalLimit;
    second.close();
    db.close();
    rmSync(temp, { recursive: true, force: true });
}
