export type Item = {
    id: string;
    kind: string;
    owner: string;
    author: string;
    title: string;
    body: string;
    category: string;
    payload: Record<string, any>;
    status: string;
    author_hidden?: number;
    edited_at?: string | null;
    created_at: string;
    demo?: boolean;
};
export function isPublished(item: Item) {
    return item.status === 'visible' && !item.author_hidden;
}

export const groups = [{ id: 'ai', name: 'AI & Lập trình', icon: '✦', desc: 'Hỏi đáp, chia sẻ code và khám phá AI có trách nhiệm.', color: '#e9e7ff' }, { id: 'hardware', name: 'Thiết bị & Điện tử', icon: '⌘', desc: 'Trải nghiệm phần cứng, đánh giá thực tế và góc setup.', color: '#e2efff' }, { id: 'startup', name: 'Startup & Doanh nghiệp', icon: '↗', desc: 'Kết nối đội ngũ, tìm đối tác và phát triển sản phẩm.', color: '#fff0e1' }, { id: 'learn', name: 'Học cùng nhau', icon: '◈', desc: 'Cộng đồng dành cho người mới bắt đầu công nghệ.', color: '#e5f4ec' }];
// References from previous versions may still exist in saved carts or reviews.
export const retiredProductIds = ['demo-laptop', 'demo-headphone', 'demo-camera', 'demo-iot'];
export function hasRetiredProduct(item: Item) {
    return item.kind === 'product' && retiredProductIds.includes(item.id)
        || item.kind === 'review' && retiredProductIds.includes(item.payload.product);
}

export const examples: Item[] = [{ id: 'demo-post', kind: 'post', owner: 'demo-linh', author: 'Linh Nguyễn', title: 'Bắt đầu học AI từ một dự án nhỏ?', body: 'Mình đang học Python và muốn làm một công cụ phân loại chi tiêu đơn giản. Mọi người thường bắt đầu bằng kiến thức nền hay làm dự án rồi học dần? Chia sẻ cách học của bạn nhé!\n\n#AIChoNguoiViet #HocCungNhau', category: 'AI & Lập trình', payload: { image: '/images/community.webp' }, status: 'visible', created_at: '2026-11-18T00:00:00Z', demo: true }, { id: 'demo-question', kind: 'question', owner: 'demo-nam', author: 'Hoàng Nam', title: 'RAM 16 GB có đủ cho người mới học lập trình?', body: 'Mình học web và chạy một vài container nhỏ. Khi nào nên ưu tiên nâng RAM thay vì CPU? Mong nhận gợi ý về cách tự đo nhu cầu.', category: 'Thiết bị & Điện tử', payload: { tags: 'laptop, lập trình' }, status: 'visible', created_at: '2026-11-18T00:00:00Z', demo: true }, { id: 'demo-project', kind: 'project', owner: 'demo-team', author: 'Nhóm phát triển mẫu', title: 'GreenDesk — Theo dõi năng lượng góc làm việc', body: 'Một ý tưởng dashboard trực quan hóa lượng điện tiêu thụ của thiết bị. Đang tìm cộng tác viên frontend và người quan tâm IoT để thử nghiệm giải pháp.', category: 'IoT & Phần cứng', payload: { image: '/images/prototype.webp', stack: 'React, TypeScript, IoT', stage: 'Ý tưởng', looking: 'Frontend, IoT' }, status: 'visible', created_at: '2026-11-18T00:00:00Z', demo: true }, { id: 'demo-company', kind: 'company', owner: 'demo', author: 'Hồ sơ mẫu', title: 'VietCloud Studio', body: 'Hồ sơ giả lập cho luồng tìm đối tác: giải pháp phần mềm, hạ tầng và tích hợp hệ thống.', category: 'Phần mềm & Cloud', payload: { location: 'Hà Nội', type: 'B2B', services: 'Phát triển phần mềm · Cloud · Tích hợp' }, status: 'visible', created_at: '2026-11-18T00:00:00Z', demo: true }];
export const news: Item[] = [{ id: 'news-agent', kind: 'article', owner: 'editorial', author: 'TECHHUB VN tuyển chọn', title: 'GitHub giới thiệu giao thức cho phiên làm việc agent xuyên thiết bị', body: 'Bài viết kỹ thuật từ GitHub trình bày Agent Host Protocol và cách duy trì phiên làm việc giữa các môi trường. Đọc nguồn gốc để xem thiết kế và phạm vi triển khai.', category: 'Phần mềm', payload: { source: 'GitHub Blog', published: '2026-11-17', label: 'Tin tức', url: 'https://github.blog/engineering/engineering-principles/building-the-agent-host-protocol-for-sessions-that-continue-across-devices/', image: '/images/silicon.webp' }, status: 'visible', created_at: '2026-11-17T00:00:00Z' }, { id: 'news-git', kind: 'article', owner: 'editorial', author: 'TECHHUB VN tuyển chọn', title: 'Bên trong kiến trúc lưu trữ Git mới của GitHub', body: 'GitHub chia sẻ cách thiết kế hệ thống lưu trữ Git để phục vụ nhu cầu cộng tác ở quy mô lớn. Đây là góc nhìn từ đội ngũ xây dựng nền tảng.', category: 'Hạ tầng', payload: { source: 'GitHub Blog', published: '2026-11-05', label: 'Tin tức', url: 'https://github.blog/engineering/architecture-optimization/inside-githubs-new-git-storage-architecture/' }, status: 'visible', created_at: '2026-11-05T00:00:00Z' }, { id: 'news-deliberation', kind: 'article', owner: 'editorial', author: 'TECHHUB VN tuyển chọn', title: 'AI hỗ trợ con người thảo luận các vấn đề chưa có đáp án rõ ràng', body: 'Google Research giới thiệu Agile Deliberation, hướng nghiên cứu dùng AI hỗ trợ quá trình thảo luận của con người. Nguồn được giữ rõ để người đọc tự xem xét kết luận và giới hạn.', category: 'AI', payload: { source: 'Google Research', published: '2026-11-04', label: 'Tin tức', url: 'https://research.google/blog/agile-deliberation-how-ai-helps-humans-define-the-gray-areas/' }, status: 'visible', created_at: '2026-11-04T00:00:00Z' }];

function sample(item: Pick<Item, 'id' | 'kind' | 'author' | 'title' | 'body' | 'category' | 'payload'>): Item {
    return {
        ...item,
        owner: 'sample:' + item.id,
        status: 'visible',
        created_at: '2026-11-18T07:00:00Z',
        demo: true,
    };
}

examples.push(
    sample({
        id: 'demo-setup', kind: 'post', author: 'Mai Trần',
        title: 'Một góc làm việc gọn với màn hình và hub USB-C',
        body: 'Mình thử dùng một sợi cáp cho cả màn hình, sạc và bàn phím. Hub có cấp nguồn hoạt động tốt hơn khi cắm nhiều thiết bị. Mọi người thường ưu tiên hub rời hay màn hình tích hợp cổng USB-C?',
        category: 'Thiết bị & Điện tử', payload: {},
    }),
    sample({
        id: 'demo-electronics-company', kind: 'company', author: 'Hồ sơ mẫu',
        title: 'Sông Hàn Electronics',
        body: 'Nhà cung cấp minh họa tại Đà Nẵng, tập trung linh kiện, bộ kit IoT và mẫu thử cho phòng lab, trường học và nhóm phát triển sản phẩm.',
        category: 'Thiết bị & Điện tử',
        payload: { location: 'Đà Nẵng', type: 'B2B + B2C', services: 'Linh kiện · Bộ kit IoT · Tư vấn cấu hình phòng lab' },
    }),
    sample({
        id: 'demo-data-company', kind: 'company', author: 'Hồ sơ mẫu',
        title: 'Mekong Data Lab',
        body: 'Nhóm tư vấn minh họa tại Cần Thơ, hỗ trợ doanh nghiệp nhỏ xây dựng dashboard, báo cáo vận hành và quy trình xử lý dữ liệu.',
        category: 'AI & Dữ liệu',
        payload: { location: 'Cần Thơ', type: 'B2B', services: 'Dashboard · Tự động hóa báo cáo · Tích hợp dữ liệu' },
    }),
);

export const sampleThreads = examples.filter(item => ['post', 'question', 'project'].includes(item.kind));

