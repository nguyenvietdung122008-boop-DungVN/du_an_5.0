export type MediaKind = 'image' | 'video';

export type MediaAttachments = {
    image?: string | null;
    video?: string | null;
};

export type LessonMedia = MediaAttachments & { lesson: string };

export const mediaFormats = {
    image: { types: ['image/png', 'image/jpeg', 'image/webp'], limit: 2 * 1024 * 1024, label: 'Ảnh', formats: 'PNG, JPEG, WebP', sizeLabel: '2 MB' },
    video: { types: ['video/mp4', 'video/webm'], limit: 20 * 1024 * 1024, label: 'Video', formats: 'MP4, WebM', sizeLabel: '20 MB' },
};

export const mediaKinds: MediaKind[] = ['image', 'video'];
export const mediaPathPattern = /^\/media\/[a-f0-9-]{36}$/;
