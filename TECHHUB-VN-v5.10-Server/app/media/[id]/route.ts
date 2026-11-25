import { sessionUser } from '../../../deployment/auth.mjs';
import { database } from '../../../deployment/storage.mjs';

function byteRange(value: string, size: number) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(value);
    if (!match || (!match[1] && !match[2]) || !size) return null;
    const first = match[1] ? Number(match[1]) : null;
    const last = match[2] ? Number(match[2]) : null;
    if ((first !== null && !Number.isSafeInteger(first)) || (last !== null && !Number.isSafeInteger(last))) return null;
    if (first === null) {
        if (!last) return null;
        return { start: Math.max(0, size - last), end: size - 1 };
    }
    if (first >= size || (last !== null && last < first)) return null;
    return { start: first, end: Math.min(size - 1, last ?? size - 1) };
}

async function serve(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = sessionUser(request.headers);
    const { id } = await params;
    if (!user || !/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
    const reference = '/media/' + id;
    const db = database();
    const row = db.prepare(`
        SELECT m.mime,length(m.content) AS size FROM selfhost_media m
        WHERE m.id=? AND (m.owner=? OR ?=1 OR EXISTS (
            SELECT 1 FROM entities e WHERE e.status='visible' AND e.author_hidden=0
            AND (json_extract(e.payload,'$.image')=? OR json_extract(e.payload,'$.video')=?)
        ) OR EXISTS (
            SELECT 1 FROM lesson_media l WHERE l.image=? OR l.video=?
        ))
    `).get(id, user.id, Number(user.admin), reference, reference, reference, reference);
    if (!row) return new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } });

    const size = Number(row.size);
    const headers = new Headers({
        'Content-Type': String(row.mime),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
        'Accept-Ranges': 'bytes',
    });
    const rangeHeader = request.headers.get('range');
    const range = rangeHeader ? byteRange(rangeHeader, size) : { start: 0, end: size - 1 };
    if (!range) {
        headers.set('Content-Range', 'bytes */' + size);
        return new Response(null, { status: 416, headers });
    }
    const { start, end } = range;
    const length = end - start + 1;
    headers.set('Content-Length', String(length));
    if (rangeHeader) headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    const status = rangeHeader ? 206 : 200;
    if (request.method === 'HEAD') return new Response(null, { status, headers });

    const content = db.prepare('SELECT substr(content,?,?) AS part FROM selfhost_media WHERE id=?')
        .get(start + 1, length, id)?.part;
    if (!(content instanceof Uint8Array)) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(content), { status, headers });
}

export const GET = serve;
export const HEAD = serve;
