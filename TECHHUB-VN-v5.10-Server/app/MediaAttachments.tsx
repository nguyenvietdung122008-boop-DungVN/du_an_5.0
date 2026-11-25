import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Video, X } from 'lucide-react';
import { mediaFormats, mediaKinds, type MediaAttachments, type MediaKind } from '../lib/media';

export function AttachedMedia({ attachments, title, variant = 'detail' }: {
    attachments: MediaAttachments;
    title: string;
    variant?: 'feed' | 'detail';
}) {
    if (!attachments.image && !attachments.video) return null;
    return <div className={'attached-media attached-media-' + variant}>
        {attachments.image && <img src={attachments.image} alt={'Hình minh họa: ' + title} loading="lazy" />}
        {attachments.video && <video key={attachments.video} src={attachments.video} title={'Video: ' + title}
            aria-label={'Video: ' + title} controls playsInline preload="none" />}
    </div>;
}

function MediaField({ kind, saved, disabled }: { kind: MediaKind; saved?: string | null; disabled: boolean }) {
    const input = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState('');
    const [remove, setRemove] = useState(false);
    const format = mediaFormats[kind];
    const Icon = kind === 'image' ? ImagePlus : Video;

    useEffect(() => {
        if (!file) { setPreview(''); return; }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    function clearFile() {
        if (input.current) input.current.value = '';
        setFile(null);
    }

    const visible = file ? preview : remove ? '' : saved;
    return <div className="media-field">
        <label className="field">
            <span><Icon size={16} /> {format.label} ({format.formats}, tối đa {format.sizeLabel})</span>
            <input ref={input} name={kind} type="file" accept={format.types.join(',')} disabled={disabled}
                onChange={event => {
                    const chosen = event.currentTarget.files?.[0] ?? null;
                    setFile(chosen);
                    if (chosen) setRemove(false);
                }} />
        </label>
        {file && <button type="button" className="textbutton" onClick={clearFile} disabled={disabled}>
            <X size={15} /> Bỏ tệp vừa chọn
        </button>}
        {saved && <label className="media-remove">
            <input name={'remove-' + kind} type="checkbox" checked={remove} disabled={disabled}
                onChange={event => { setRemove(event.currentTarget.checked); if (event.currentTarget.checked) clearFile(); }} />
            Bỏ {format.label.toLowerCase()} hiện tại
        </label>}
        {visible && <div className="media-preview">
            <span className="small">{file ? 'Xem trước tệp mới' : 'Tệp hiện tại'}</span>
            {kind === 'image' ? <img src={visible} alt="Xem trước ảnh" />
                : <video key={visible} src={visible} controls playsInline preload="metadata" aria-label="Xem trước video" />}
        </div>}
    </div>;
}

export function MediaFields({ attachments = {}, allowVideo = true, disabled = false }: {
    attachments?: MediaAttachments;
    allowVideo?: boolean;
    disabled?: boolean;
}) {
    return <div className="media-fields">
        <MediaField kind="image" saved={attachments.image} disabled={disabled} />
        {allowVideo && <MediaField kind="video" saved={attachments.video} disabled={disabled} />}
    </div>;
}

export async function uploadMediaChanges(form: FormData): Promise<MediaAttachments> {
    const changes: MediaAttachments = {};
    const files: { kind: MediaKind; file: File }[] = [];

    // Validate all selected files before starting the uploads.
    for (const kind of mediaKinds) {
        const file = form.get(kind);
        if (file instanceof File && file.size) {
            const format = mediaFormats[kind];
            if (file.size > format.limit) throw new Error(format.label + ' vượt quá ' + format.sizeLabel + '.');
            files.push({ kind, file });
        } else if (form.get('remove-' + kind)) {
            changes[kind] = null;
        }
    }
    for (const { kind, file } of files) {
        const response = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': file.type || 'application/octet-stream' },
            body: file,
        });
        if (response.status === 413) throw new Error(mediaFormats[kind].label + ' vượt giới hạn tải lên.');
        if (!response.headers.get('content-type')?.includes('application/json'))
            throw new Error('Không tải được ' + mediaFormats[kind].label.toLowerCase() + '. Vui lòng thử lại.');
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Không tải được tệp.');
        changes[kind] = result.url;
    }
    return changes;
}
