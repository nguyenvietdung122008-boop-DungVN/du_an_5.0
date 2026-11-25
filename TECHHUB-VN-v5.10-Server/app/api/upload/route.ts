import { randomUUID } from 'node:crypto';
import { checkOrigin, sessionUser } from '../../../deployment/auth.mjs';
import { database } from '../../../deployment/storage.mjs';
import { HttpError, readBody } from '../../../lib/server';
import { mediaFormats } from '../../../lib/media';

function detectType(data: Buffer) {
    if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
    if (data[0] === 255 && data[1] === 216 && data[2] === 255) return 'image/jpeg';
    if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';

    if (data.length >= 16 && data.toString('ascii', 4, 8) === 'ftyp') {
        const size = data.readUInt32BE(0);
        if (size >= 16 && size <= data.length && size <= 4096) {
            const brands = [data.toString('ascii', 8, 12)];
            for (let offset = 16; offset + 4 <= size; offset += 4) brands.push(data.toString('ascii', offset, offset + 4));
            if (brands.some(brand => /^(isom|iso[2-9]|mp4[12]|avc1|dash|M4V |MSNV|hvc1|hev1|cmfc)$/.test(brand))) return 'video/mp4';
        }
    }
    // WebM uses an EBML header and an explicit "webm" document type.
    if (data.length >= 12 && data.readUInt32BE(0) === 0x1a45dfa3
        && data.subarray(4, 4096).includes(Buffer.from([0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d]))) return 'video/webm';
    return null;
}

export async function POST(request: Request) {
    const user = sessionUser(request.headers);
    const headers = { 'Cache-Control': 'no-store' };
    if (!user) return Response.json({ error: 'Cần đăng nhập.' }, { status: 401, headers });
    if (!checkOrigin(request)) return Response.json({ error: 'Nguồn yêu cầu không hợp lệ.' }, { status: 403, headers });
    try {
        const declared = request.headers.get('content-type')?.split(';')[0]?.trim();
        const limit = declared?.startsWith('image/') ? mediaFormats.image.limit : mediaFormats.video.limit;
        const data = await readBody(request, limit);
        const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
        const type = detectType(bytes);
        if (!type || (declared && declared !== 'application/octet-stream' && declared !== type))
            return Response.json({ error: 'Chỉ nhận ảnh PNG, JPEG, WebP và video MP4, WebM đúng định dạng.' }, { status: 400, headers });
        const kind = type.startsWith('image/') ? 'image' : 'video';
        if (bytes.length > mediaFormats[kind].limit)
            throw new HttpError(413, mediaFormats[kind].label + ' vượt quá ' + mediaFormats[kind].sizeLabel + '.');
        const id = randomUUID();
        database().prepare('INSERT INTO selfhost_media(id,owner,mime,content) VALUES(?,?,?,?)')
            .run(id, user.id, type, bytes);
        return Response.json({ url: '/media/' + id }, { headers });
    } catch (error) {
        if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status, headers });
        return Response.json({ error: 'Không lưu được tệp đính kèm.' }, { status: 500, headers });
    }
}
