import { checkOrigin, sessionUser } from '../../../deployment/auth.mjs';
import { database } from '../../../deployment/storage.mjs';
import { handleAI } from '../../../lib/ai';
import { HttpError } from '../../../lib/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

async function handler(request: Request) {
    const user = sessionUser(request.headers);
    if (!user) return Response.json({ error: 'Bạn cần đăng nhập.' }, { status: 401, headers });
    if (request.method === 'POST' && !checkOrigin(request))
        return Response.json({ error: 'Nguồn yêu cầu không hợp lệ.' }, { status: 403, headers });
    try {
        return Response.json(await handleAI(request, database(), user.id), { headers });
    } catch (error) {
        if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status, headers });
        return Response.json({ error: 'Không thể cập nhật AI lúc này. Vui lòng thử lại.' }, { status: 500, headers });
    }
}

export const GET = handler;
export const POST = handler;
