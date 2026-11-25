import { database } from '../deployment/storage.mjs';
import { aiEnabled, newsSlot, runScheduledNews } from './ai';

let timer: ReturnType<typeof setInterval> | undefined;
let checkedSlot: number | undefined;

export function startNewsScheduler() {
    if (timer || !aiEnabled()) return;

    function tick() {
        const now = Date.now();
        const slot = newsSlot(now);
        if (now - slot >= 60000 || checkedSlot === slot) return;

        try {
            const db = database();
            checkedSlot = slot;
            void runScheduledNews(db).catch(() => {
                console.warn('TECHHUB VN: Lịch bản tin chưa thể hoàn tất.');
            });
        } catch {
            console.warn('TECHHUB VN: Chưa thể mở dữ liệu bản tin.');
        }
    }

    timer = setInterval(tick, 10000);
    timer.unref();
    tick();
    console.info('TECHHUB VN: Lịch bản tin AI 07:00 và 19:00 (Việt Nam) đã sẵn sàng.');
}
