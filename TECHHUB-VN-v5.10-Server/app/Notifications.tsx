import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import type { Item } from '../lib/content';

type Notification = {
    comment: string;
    kind: 'comment' | 'reply';
    actor: string;
    title: string;
    body: string;
    created_at: string;
    read_at: string | null;
};

type InboxPage = {
    notifications: Notification[];
    unread: number;
    before: string | null;
};

const notificationTime = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

async function requestHub<T>(query = '', body?: object, signal?: AbortSignal): Promise<T> {
    const response = await fetch('/api/hub' + query, {
        cache: 'no-store',
        ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
        signal,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Không thể cập nhật thông báo.');
    return result as T;
}

export function useUnreadNotifications(userId: string | undefined) {
    const [unread, setUnread] = useState(0);
    const revision = useRef(0);
    const recordUnread = useCallback((total: number) => {
        revision.current += 1;
        setUnread(total);
    }, []);

    useEffect(() => {
        recordUnread(0);
        if (!userId) return;

        let pending: AbortController | undefined;
        async function refresh() {
            if (document.hidden || pending) return;
            const current = new AbortController();
            pending = current;
            const generation = revision.current;
            try {
                const result = await requestHub<{ unread: number }>('?notifications=count', undefined, current.signal);
                if (!current.signal.aborted && revision.current === generation) setUnread(result.unread);
            } catch {
                // Keep the previous badge until the next successful refresh.
            } finally {
                pending = undefined;
            }
        }

        void refresh();
        const interval = window.setInterval(refresh, 30000);
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', refresh);
        return () => {
            pending?.abort();
            window.clearInterval(interval);
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [userId, recordUnread]);

    return { unread, recordUnread };
}

export function NotificationInbox({ recordUnread, openPost }: {
    recordUnread: (unread: number) => void;
    openPost: (item: Item, commentId: string) => void;
}) {
    const [page, setPage] = useState<InboxPage | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');
    const request = useRef<AbortController | null>(null);

    const load = useCallback(async (before?: string) => {
        request.current?.abort();
        const current = new AbortController();
        request.current = current;
        setError('');
        setLoading(true);
        try {
            const params = new URLSearchParams({ notifications: 'list' });
            if (before) params.set('before', before);
            const result = await requestHub<InboxPage>('?' + params, undefined, current.signal);
            if (current.signal.aborted) return;
            setPage(previous => before && previous
                ? { ...result, notifications: [...previous.notifications, ...result.notifications] }
                : result);
            recordUnread(result.unread);
        } catch (problem) {
            if (!current.signal.aborted) setError(problem instanceof Error ? problem.message : 'Không tải được thông báo.');
        } finally {
            if (!current.signal.aborted) setLoading(false);
        }
    }, [recordUnread]);

    useEffect(() => {
        void load();
        return () => request.current?.abort();
    }, [load]);

    async function markAll() {
        setUpdating(true);
        setError('');
        try {
            const result = await requestHub<{ unread: number }>('', { action: 'readAllNotifications' });
            recordUnread(result.unread);
            await load();
        } catch (problem) {
            setError(problem instanceof Error ? problem.message : 'Không cập nhật được thông báo.');
        } finally {
            setUpdating(false);
        }
    }

    async function selectNotice(notice: Notification) {
        setUpdating(true);
        setError('');
        try {
            const result = await requestHub<{ item: Item; unread: number }>('', {
                action: 'openNotification', comment: notice.comment,
            });
            recordUnread(result.unread);
            openPost(result.item, notice.comment);
        } catch (problem) {
            setError(problem instanceof Error ? problem.message : 'Không mở được bài viết.');
        } finally {
            setUpdating(false);
        }
    }

    return <>
        <h2>Thông báo</h2>
        <div className="notification-toolbar">
            <span className="small">{page ? `${page.unread} chưa đọc` : ''}</span>
            <button type="button" className="textbutton" onClick={() => load()} disabled={loading || updating}><RefreshCw size={15} /> Làm mới</button>
            {!!page?.unread && <button type="button" className="textbutton" onClick={markAll} disabled={loading || updating}>
                <CheckCheck size={17} /> Đánh dấu tất cả đã đọc
            </button>}
        </div>
        {error && <p className="formerror" role="alert">{error}</p>}
        {loading && <p className="small" role="status">Đang tải thông báo…</p>}
        {page && !loading && page.notifications.length === 0 && <div className="empty notification-empty">
            <Bell size={25} /><p>Bạn chưa có thông báo.</p>
        </div>}
        {!!page?.notifications.length && <ul className="notification-list">
            {page.notifications.map(notice => <li key={notice.comment}>
                <button type="button" className="notification-item" data-unread={notice.read_at === null}
                    disabled={loading || updating} onClick={() => selectNotice(notice)}>
                    <span className="notification-summary">
                        <strong>{notice.actor}</strong> {notice.kind === 'reply' ? 'đã trả lời bình luận của bạn' : 'đã bình luận trên bài của bạn'}
                        {notice.read_at === null && <span className="notification-new">Chưa đọc</span>}
                    </span>
                    <span className="notification-title">{notice.title}</span>
                    <span className="notification-snippet">{notice.body}</span>
                    <time dateTime={notice.created_at}>{notificationTime.format(new Date(notice.created_at))}</time>
                </button>
            </li>)}
        </ul>}
        {page?.before && <button type="button" className="secondary" disabled={loading || updating} onClick={() => load(page.before!)}>
            Xem thông báo cũ hơn
        </button>}
    </>;
}
