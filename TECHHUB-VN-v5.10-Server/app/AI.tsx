import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUpRight, Clock3, Search, Sparkles } from 'lucide-react';
import type { AIAnswer, AIStatus } from '../lib/ai-types';

const dateTime = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

async function requestAI<T>(body?: object, signal?: AbortSignal): Promise<T> {
    const response = await fetch('/api/ai', {
        cache: 'no-store',
        ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
        signal,
    });
    const value = await response.json();
    if (!response.ok) throw new Error(value.error || 'Chưa kết nối được AI.');
    return value as T;
}

function useAIStatus(refreshEvery = 0) {
    const [status, setStatus] = useState<AIStatus | null>(null);
    const [error, setError] = useState('');
    useEffect(() => {
        let pending: AbortController | null = null;
        async function refresh() {
            if (pending || document.hidden) return;
            const controller = new AbortController();
            pending = controller;
            try {
                const result = await requestAI<AIStatus>(undefined, controller.signal);
                if (!controller.signal.aborted) {
                    setStatus(result);
                    setError('');
                }
            } catch (problem) {
                if (!controller.signal.aborted)
                    setError(problem instanceof Error ? problem.message : 'Không tải được trạng thái AI.');
            } finally {
                pending = null;
            }
        }
        void refresh();
        const interval = refreshEvery ? window.setInterval(refresh, refreshEvery) : undefined;
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', refresh);
        return () => {
            pending?.abort();
            if (interval !== undefined) window.clearInterval(interval);
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [refreshEvery]);
    return { status, error };
}

function Answer({ answer }: { answer: AIAnswer }) {
    return <div className="ai-result">
        {answer.sections.map((section, index) => {
            const characters = Array.from(section.text);
            const parts: ReactNode[] = [];
            let cursor = 0;
            for (const citation of section.citations) {
                if (citation.end > cursor) parts.push(characters.slice(cursor, citation.end).join(''));
                const source = answer.sources[citation.source];
                if (source) parts.push(<a className="ai-citation" key={citation.source + ':' + citation.end}
                    href={source.url} target="_blank" rel="noreferrer" title={source.title}
                    aria-label={'Nguồn ' + (citation.source + 1) + ': ' + source.title}>[{citation.source + 1}]</a>);
                cursor = citation.end;
            }
            parts.push(characters.slice(cursor).join(''));
            return <p className="ai-answer-text" key={index}>{parts}</p>;
        })}
        <div className="ai-sources">
            <h3>Nguồn tham khảo</h3>
            <ol>{answer.sources.map(source => <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                    {source.title} <ArrowUpRight size={13} />
                </a>
                <span>{new URL(source.url).hostname}</span>
            </li>)}</ol>
        </div>
    </div>;
}

const examples = ['Nên chọn laptop nào để học lập trình?', 'Những công nghệ AI mới đáng chú ý là gì?', 'So sánh SSD SATA và NVMe'];
const unavailable = 'AI chưa được cấu hình trên máy chủ. Bạn vẫn có thể sử dụng tìm kiếm nội dung của TECHHUB VN.';

export function AIWebSearch({ query }: { query?: string }) {
    const { status, error: statusError } = useAIStatus();
    const [draft, setDraft] = useState('');
    const [result, setResult] = useState<{ question: string; answer: AIAnswer } | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const request = useRef<AbortController | null>(null);
    const question = (query ?? draft).trim();

    useEffect(() => () => request.current?.abort(), []);

    async function search(event: FormEvent) {
        event.preventDefault();
        if (!status?.enabled || busy || question.length < 2) return;
        const controller = new AbortController();
        request.current = controller;
        setError('');
        setBusy(true);
        setResult(null);
        try {
            const response = await requestAI<{ answer: AIAnswer }>({ action: 'search', query: question }, controller.signal);
            if (!controller.signal.aborted) setResult({ question, answer: response.answer });
        } catch (problem) {
            if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'Không tra cứu được.');
        } finally {
            if (!controller.signal.aborted) setBusy(false);
        }
    }

    return <section className="card ai-card">
        <div className="ai-heading">
            <span className="ai-icon"><Sparkles size={22} /></span>
            <div><h2>Tra cứu với AI</h2><p className="small">Tổng hợp thông tin công nghệ từ Internet kèm nguồn tham khảo.</p></div>
        </div>
        {statusError && <p className="formerror" role="alert">{statusError}</p>}
        {!status && !statusError && <p className="small" role="status">Đang kiểm tra kết nối AI…</p>}
        {status && !status.enabled && <p className="ai-notice">{unavailable}</p>}
        <form className="ai-form" onSubmit={search}>
            {query === undefined && <>
                <label htmlFor="ai-question">Bạn muốn biết điều gì?</label>
                <textarea id="ai-question" value={draft} onChange={event => setDraft(event.target.value)}
                    placeholder="Ví dụ: nên chọn cấu hình nào để lập trình?" maxLength={1000} rows={2} required />
                <div className="ai-suggestions">{examples.map(example => <button type="button" className="chip" key={example}
                    onClick={() => setDraft(example)} disabled={busy}>{example}</button>)}</div>
            </>}
            <p className="small">Khi bấm tra cứu, câu hỏi được gửi tới OpenAI để tìm trên web công khai. Hãy tránh nhập dữ liệu cá nhân hoặc nội bộ.</p>
            <button type="submit" className="primary" disabled={!status?.enabled || busy || question.length < 2 || question.length > 1000}>
                <Search size={17} /> {busy ? 'Đang tra cứu…' : query === undefined ? 'Hỏi AI' : 'Tra cứu câu hỏi này với AI'}
            </button>
        </form>
        {busy && <p className="ai-notice" role="status">AI đang tìm và đối chiếu thông tin. Quá trình có thể mất vài chục giây.</p>}
        {error && <p className="formerror" role="alert">{error}</p>}
        {result && <div className="ai-response">
            <h3>{result.question}</h3>
            <p className="small ai-timestamp"><Clock3 size={14} /> {dateTime.format(new Date(result.answer.updatedAt))}</p>
            <Answer answer={result.answer} />
        </div>}
    </section>;
}

export function AITechNews() {
    const { status, error: statusError } = useAIStatus(30000);
    return <section className="card ai-card ai-news">
        <div className="ai-heading ai-news-heading">
            <span className="ai-icon"><Sparkles size={22} /></span>
            <div><h2>Bản tin công nghệ mới</h2><p className="small">AI tổng hợp tin đáng chú ý trong 7 ngày gần đây.</p></div>
            <span className="ai-schedule"><Clock3 size={16} /> 07:00 · 19:00</span>
        </div>
        <p className="small ai-cache-note">Tự động cập nhật hai lần mỗi ngày theo giờ Việt Nam.</p>
        {statusError && <p className="formerror" role="alert">{statusError}</p>}
        {!status && !statusError && <p className="small" role="status">Đang tải bản tin…</p>}
        {status && !status.enabled && <p className="ai-notice">AI chưa được kích hoạt trên máy chủ. Bản tin sẽ tự cập nhật theo lịch khi có cấu hình API.</p>}
        {status?.enabled && <>
            <p className="small ai-timestamp"><Clock3 size={14} /> Lần cập nhật kế tiếp: {dateTime.format(new Date(status.nextNewsAt))}</p>
            {status.newsState === 'running' && <p className="ai-notice" role="status">AI đang tổng hợp bản tin theo lịch…</p>}
            {status.newsState === 'failed' && <p className="ai-notice" role="status">Lần cập nhật vừa qua chưa hoàn tất. Hệ thống sẽ thử vào lịch tiếp theo.</p>}
            {status.newsState === 'missed' && status.news && <p className="ai-notice">Chưa có bản tin mới ở kỳ cập nhật gần nhất.</p>}
            {!status.news && !['running', 'failed'].includes(status.newsState) &&
                <p className="ai-notice">Bản tin đầu tiên sẽ xuất hiện sau khi AI hoàn thành một lần cập nhật theo lịch.</p>}
        </>}
        {status?.news && <>
            <p className="small ai-timestamp"><Clock3 size={14} /> Cập nhật {dateTime.format(new Date(status.news.updatedAt))}
                {!status.newsFresh && ' · Bản tin trước'}</p>
            <Answer answer={status.news} />
        </>}
        <p className="small ai-cache-note">Tất cả thành viên xem chung bản tin đã lưu. Mở nguồn để đọc và kiểm chứng thông tin.</p>
    </section>;
}
