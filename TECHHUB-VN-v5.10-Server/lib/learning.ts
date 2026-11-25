export type Lesson = {
    id: string;
    title: string;
    minutes: number;
    goal: string;
    sections: { title: string; paragraphs: string[] }[];
    example: { title: string; text: string; code?: string; output?: string };
    practice: string[];
    check: string;
    quiz: { question: string; choices: string[]; correct: number; explanation: string };
    sources?: { label: string; url: string }[];
};

export type Course = {
    id: string;
    title: string;
    category: string;
    description: string;
    image: string;
    preparation: string;
    source: { label: string; url: string };
    lessons: Lesson[];
};

// Lesson IDs are stored with member progress. Keep existing IDs when editing or reordering lessons.
export const courses: Course[] = [
    {
        id: 'python',
        title: 'Python từ bước đầu tiên',
        category: 'Lập trình',
        description: 'Viết chương trình lọc thiết bị theo ngân sách và tự kiểm tra các trường hợp dễ sai.',
        image: '/images/python.webp',
        preparation: 'Cài Python 3 hoặc dùng môi trường Python bạn đã có. Các đoạn mã chạy độc lập.',
        source: { label: 'Tài liệu nhập môn Python', url: 'https://docs.python.org/3/tutorial/' },
        lessons: [
            {
                id: 'python-0', title: 'Biến & kiểu dữ liệu', minutes: 12,
                goal: 'Lưu và tính giá đơn hàng bằng số nguyên, rồi định dạng kết quả bằng tiếng Việt.',
                sections: [
                    { title: 'Giá trị và cách hiển thị', paragraphs: [
                        'Dùng str cho tên thiết bị, int cho giá theo đồng và số lượng, bool cho trạng thái còn hàng. Khi hiển thị tiền, hãy thêm dấu phân cách và chữ “đ” sau khi tính xong.',
                        'Hai số nguyên cộng lại cho ra tổng. Hai chuỗi cộng lại sẽ nối văn bản. Khi đọc dữ liệu từ bàn phím, input() trả về chuỗi. Hãy chuyển chuỗi gồm chữ số sang int trước khi tính.',
                    ] },
                    { title: 'Đặt tên dễ kiểm tra', paragraphs: [
                        'Tên gia_don_vi mô tả giá của một món, còn tong_tien là số tiền cho cả đơn. Ghi rõ đơn vị trong tên nếu dữ liệu có thể lẫn đồng, nghìn đồng hoặc ngoại tệ.',
                    ] },
                ],
                example: { title: 'Tính tiền hai chiếc tai nghe', text: 'Dấu gạch dưới trong 450_000 giúp dễ đọc số. Định dạng :, thêm dấu phẩy hàng nghìn, rồi replace đổi sang dấu chấm.',
                    code: 'ten = "Tai nghe"\ngia_don_vi = 450_000\nso_luong = 2\ntong_tien = gia_don_vi * so_luong\ngia_hien_thi = f"{tong_tien:,}".replace(",", ".")\nprint(f"{ten}: {gia_hien_thi} đ")',
                    output: 'Tai nghe: 900.000 đ' },
                practice: ['Đổi tên thành “Bàn phím”, giá thành 320_000 và số lượng thành 3.', 'In thêm số lượng trên dòng đầu ra. Thử lại với số lượng bằng 0.'],
                check: 'Mua 3 chiếc thì tổng là 960.000 đ. Số lượng bằng 0 thì tổng là 0 đ.',
                quiz: { question: 'Kiểu nào phù hợp để lưu giá 320.000 đồng trước khi tính?', choices: ['str chứa "320.000 đ"', 'int chứa 320_000', 'bool chứa True'], correct: 1, explanation: 'Số nguyên giữ nguyên giá theo đơn vị đồng và có thể dùng trực tiếp trong phép tính.' },
            },
            {
                id: 'python-1', title: 'Điều kiện & vòng lặp', minutes: 15,
                goal: 'Duyệt một danh sách và giải thích vì sao giá bằng ngân sách vẫn được chọn.',
                sections: [
                    { title: 'Duyệt từng phần tử bằng for', paragraphs: [
                        'Vòng for lấy từng giá trong danh sách theo thứ tự. Những dòng thụt vào bên dưới for được thực hiện cho mỗi phần tử.',
                    ] },
                    { title: 'Kiểm tra điều kiện bằng if', paragraphs: [
                        'Toán tử <= bao gồm cả trường hợp bằng nhau. Dòng print thụt vào bên dưới if nên chỉ chạy ở lượt có giá phù hợp. Đổi sang < khi yêu cầu thực sự là “thấp hơn ngân sách”.',
                    ] },
                ],
                example: { title: 'Lọc các mức giá vừa ngân sách', text: 'Trước khi chạy, dự đoán có mấy dòng được in.',
                    code: 'ngan_sach = 500_000\nfor gia in [350_000, 500_000, 780_000]:\n    if gia <= ngan_sach:\n        print(gia)',
                    output: '350000\n500000' },
                practice: ['Thêm mức giá 200_000 vào cuối danh sách.', 'Giảm ngân sách còn 349_999, rồi so sánh kết quả khi dùng < và <= với ngân sách 350_000.'],
                check: 'Với 349.999 đ, chỉ in 200000. Với 350.000 đ, <= in cả 350000 và 200000, còn < chỉ in 200000.',
                quiz: { question: 'Với ngân sách 500.000 đ, điều kiện nào nhận giá đúng 500.000 đ?', choices: ['gia < ngan_sach', 'gia > ngan_sach', 'gia <= ngan_sach'], correct: 2, explanation: 'Toán tử <= nghĩa là nhỏ hơn hoặc bằng, nên giá đúng bằng ngân sách sẽ được chọn.' },
            },
            {
                id: 'python-2', title: 'Dự án nhỏ: lọc sản phẩm', minutes: 20,
                goal: 'Lọc sản phẩm theo cả ngân sách và tình trạng còn hàng.',
                sections: [
                    { title: 'Gom thông tin bằng từ điển', paragraphs: [
                        'Mỗi sản phẩm có một từ điển với tên, giá và trạng thái kho. Danh sách chứa nhiều từ điển có cùng cấu trúc. Dùng san_pham["gia"] để lấy giá của sản phẩm đang xét.',
                    ] },
                    { title: 'Ghép hai điều kiện', paragraphs: [
                        'Với and, sản phẩm cần đồng thời vừa ngân sách và còn hàng. Tạo một danh sách kết quả, thêm tên hợp lệ bằng append rồi xử lý trường hợp danh sách rỗng.',
                    ] },
                ],
                example: { title: 'Tìm thiết bị dưới hoặc bằng 600.000 đ', text: 'Có một món rẻ nhưng đã hết hàng. Hãy dự đoán kết quả trước khi chạy.',
                    code: 'kho = [\n    {"ten": "Tai nghe", "gia": 500_000, "con_hang": True},\n    {"ten": "Chuột", "gia": 300_000, "con_hang": False},\n    {"ten": "Bàn phím", "gia": 800_000, "con_hang": True},\n]\nngan_sach = 600_000\nket_qua = []\nfor sp in kho:\n    if sp["gia"] <= ngan_sach and sp["con_hang"]:\n        ket_qua.append(sp["ten"])\nprint(", ".join(ket_qua) if ket_qua else "Không có sản phẩm phù hợp")',
                    output: 'Tai nghe' },
                practice: ['Thêm “Webcam” giá 600_000 còn hàng.', 'Thử lại với ngân sách bằng 0 và kiểm tra thông báo khi danh sách kết quả rỗng.'],
                check: 'Với ngân sách ban đầu, kết quả là “Tai nghe, Webcam”. Với ngân sách 0, chương trình báo không có sản phẩm phù hợp.',
                quiz: { question: 'Món vừa ngân sách nhưng hết hàng có được chọn khi dùng and không?', choices: ['Không, cả hai điều kiện phải đúng', 'Có, một điều kiện đúng là đủ', 'Có, nếu món đó nằm đầu danh sách'], correct: 0, explanation: 'Khi trạng thái còn hàng là False, toàn bộ điều kiện dùng and là False.' },
            },
            {
                id: 'python-3', title: 'Tách hàm và thử dữ liệu biên', minutes: 18,
                goal: 'Đóng gói quy tắc lọc thành hàm và kiểm tra giá đúng ngưỡng.',
                sections: [
                    { title: 'Một hàm làm một việc', paragraphs: [
                        'Hàm nhận dữ liệu qua tham số. return trả kết quả để phần khác của chương trình có thể dùng lại hoặc kiểm tra. print dùng để hiển thị khi cần.',
                    ] },
                    { title: 'Thử sát ngưỡng', paragraphs: [
                        'Một bài thử thường dùng ba mức giá ngay dưới, đúng bằng và ngay trên ngân sách. Thêm một trường hợp hết hàng để kiểm tra điều kiện thứ hai.',
                    ] },
                ],
                example: { title: 'Kiểm tra quy tắc mua hàng', text: 'Nếu một điều kiện assert sai, Python báo lỗi tại dòng đó. Chạy ví dụ ở chế độ thông thường.',
                    code: 'def nen_chon(gia, con_hang, ngan_sach):\n    return gia <= ngan_sach and con_hang\n\nassert nen_chon(499_999, True, 500_000)\nassert nen_chon(500_000, True, 500_000)\nassert not nen_chon(500_001, True, 500_000)\nassert not nen_chon(300_000, False, 500_000)\nprint("Cả 4 trường hợp đều đạt")',
                    output: 'Cả 4 trường hợp đều đạt' },
                practice: ['Đổi <= thành < và tìm trường hợp báo lỗi.', 'Khôi phục <=, rồi thêm bài thử giá 0 khi ngân sách 0 và sản phẩm còn hàng.'],
                check: 'Khi đổi sang <, assert có giá đúng 500.000 đ báo lỗi. Sau khi khôi phục, giá 0 và ngân sách 0 vẫn thỏa quy tắc.',
                quiz: { question: 'Dữ liệu nào nhanh nhất để phát hiện chương trình dùng < thay vì <=?', choices: ['Giá thấp hơn ngân sách 1 đồng', 'Giá đúng bằng ngân sách', 'Giá cao hơn ngân sách 1 đồng'], correct: 1, explanation: 'Hai toán tử cho kết quả khác nhau ở trường hợp bằng nhau.' },
            },
        ],
    },
    {
        id: 'ai',
        title: 'Hiểu AI, sử dụng có trách nhiệm',
        category: 'Trí tuệ nhân tạo',
        description: 'Dùng AI để lấy gợi ý, kiểm tra nguồn và xử lý dữ liệu phù hợp trước khi chia sẻ.',
        image: '/images/silicon.webp',
        preparation: 'Có thể làm bài bằng tình huống mẫu và giấy bút.',
        source: { label: 'Hướng dẫn của UNESCO về AI tạo sinh trong giáo dục', url: 'https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research' },
        lessons: [
            {
                id: 'ai-0', title: 'AI có thể sai ở đâu?', minutes: 12,
                goal: 'Phân biệt gợi ý có thể thử với khẳng định cần bằng chứng.',
                sections: [
                    { title: 'Tách phần gợi ý và phần sự thật', paragraphs: [
                        'Câu trả lời có thể chứa ý tưởng hữu ích xen lẫn con số, tên tài liệu hoặc tính năng thiết bị cần kiểm tra. Hãy đánh dấu những khẳng định có thể ảnh hưởng đến quyết định của bạn.',
                    ] },
                    { title: 'Kiểm tra theo đúng bối cảnh', paragraphs: [
                        'Một dòng máy có thể có nhiều phiên bản. Khi đối chiếu tính năng, dùng mã máy đầy đủ và phiên bản tài liệu. Nếu bằng chứng chưa đủ, ghi “chưa xác minh” trong ghi chú của bạn.',
                    ] },
                ],
                example: { title: 'AI tư vấn nâng RAM', text: 'Câu “hãy kiểm tra khả năng nâng RAM” là gợi ý có thể thực hiện. Câu “máy này có hai khe RAM” cần đối chiếu tài liệu đúng mã máy trước khi mua linh kiện.' },
                practice: ['Với câu “Laptop A chạy được hai màn hình 4K, bạn nên thử với màn hình của mình”, gạch chân khẳng định cần kiểm tra.', 'Ghi lại thông tin bạn cần hỏi thêm để xác minh.'],
                check: 'Cần kiểm tra việc hỗ trợ hai màn hình 4K. Tìm đúng mã máy, loại cổng, cách kết nối và cấu hình màn hình dự kiến.',
                quiz: { question: 'Chứng cứ nào phù hợp nhất để kiểm tra số khe RAM?', choices: ['AI lặp lại câu trả lời', 'Bình luận về một máy cùng hãng', 'Tài liệu kỹ thuật đúng mã máy'], correct: 2, explanation: 'Đúng mã thiết bị giúp tránh nhầm cấu hình giữa các phiên bản trông giống nhau.' },
            },
            {
                id: 'ai-1', title: 'Viết yêu cầu rõ ràng', minutes: 15,
                goal: 'Viết yêu cầu có mục tiêu, bối cảnh, giới hạn và kết quả dễ kiểm tra.',
                sections: [
                    { title: 'Bối cảnh giúp câu trả lời đúng trình độ', paragraphs: [
                        'Cho biết bạn đã học gì, đang vướng ở đâu và có bao nhiêu thời gian. Nếu muốn tự giải, yêu cầu từng gợi ý nhỏ và để lời giải ở phần riêng.',
                    ] },
                    { title: 'Mô tả đầu ra có thể kiểm tra', paragraphs: [
                        'Yêu cầu một ví dụ nhỏ, đầu ra dự kiến và một bài tập tương tự. Giới hạn số ví dụ để dành thời gian tự làm.',
                    ] },
                ],
                example: { title: 'Nhờ giải thích vòng for trong Python', text: 'Yêu cầu mẫu: “Tôi biết biến và danh sách, mới học vòng for. Dùng một danh sách ba giá sản phẩm để giải thích. Hãy cho đầu ra dự kiến và một bài tập tương tự. Để đáp án sau phần bài tập.”' },
                practice: ['Viết yêu cầu học một khái niệm khác trong 15 phút.', 'Đọc lại và đánh dấu mục tiêu, trình độ, giới hạn thời gian và dạng đầu ra.'],
                check: 'Một người khác đọc yêu cầu có thể mô tả được bạn muốn học gì, ở mức nào và sẽ kiểm tra kết quả ra sao.',
                quiz: { question: 'Chi tiết nào giúp AI chọn ví dụ phù hợp hơn?', choices: ['“Tôi biết danh sách, chưa học vòng lặp”', '“Trả lời thật hay”', '“Hãy đề cập mọi khái niệm Python”'], correct: 0, explanation: 'Thông tin về kiến thức hiện có giúp giới hạn ví dụ ở mức người học theo được.' },
            },
            {
                id: 'ai-2', title: 'Kiểm chứng & quyền riêng tư', minutes: 16,
                goal: 'Chuẩn bị dữ liệu giả lập và kiểm tra một kết quả trước khi sử dụng.',
                sections: [
                    { title: 'Giữ lại cấu trúc dữ liệu cần thiết', paragraphs: [
                        'Khi chỉ cần học cách nhóm đơn hàng theo trạng thái, tạo vài dòng giả với mã đơn và trạng thái. Loại tên, số điện thoại, email, khóa API và ghi chú nội bộ khỏi dữ liệu đưa vào công cụ.',
                    ] },
                    { title: 'Thử bằng bộ dữ liệu tự đếm được', paragraphs: [
                        'Viết trước kết quả kỳ vọng, sau đó so từng nhóm. Nếu AI tạo mã, chạy với dữ liệu giả trong môi trường của bạn và kiểm tra cả trường hợp có nhóm rỗng hoặc giá trị lạ.',
                    ] },
                ],
                example: { title: 'Ba đơn hàng giả lập', text: 'DH001 và DH003 có trạng thái “Đã giao”, DH002 có trạng thái “Đang xử lý”. Kết quả đối chiếu là 2 đơn đã giao và 1 đơn đang xử lý.' },
                practice: ['Thêm DH004 giả có trạng thái “Chưa rõ”.', 'Viết quy tắc xử lý trạng thái lạ và đối chiếu tổng số đơn sau khi phân nhóm.'],
                check: 'Tổng các nhóm phải giữ đủ 4 đơn. Có thể dùng nhóm “Cần kiểm tra” cho DH004 để tránh bỏ sót.',
                quiz: { question: 'Bạn cần kiểm tra cách đếm số đơn theo trạng thái. Dữ liệu nào đủ dùng?', choices: ['Bản xuất chứa tên và số điện thoại', 'Mã đơn giả và trạng thái mẫu', 'Danh sách mật khẩu của tài khoản thử'], correct: 1, explanation: 'Mã giả và trạng thái đủ để thử quy tắc phân nhóm mà không cần dữ liệu cá nhân.' },
            },
            {
                id: 'ai-3', title: 'Rà và chia sẻ bản nháp AI', minutes: 14,
                goal: 'Chỉnh một bản nháp thành nội dung cộng đồng có căn cứ.',
                sections: [
                    { title: 'Đọc theo từng khẳng định', paragraphs: [
                        'Với mỗi con số hoặc lời khẳng định, ghi rõ nguồn, điều kiện đo và phần cần kiểm tra. Xóa chi tiết chưa có căn cứ nếu nó không cần thiết cho thông điệp chính.',
                    ] },
                    { title: 'Gắn kết quả với tình huống thực tế', paragraphs: [
                        'Khi chia sẻ trải nghiệm, ghi phiên bản thiết bị, cách thử và giới hạn. Người đọc sẽ biết khi nào nhận xét có thể áp dụng vào trường hợp của họ.',
                    ] },
                ],
                example: { title: 'Sửa nhận xét về thời lượng pin', text: 'Thay “Pin luôn dùng được 10 giờ” bằng một ghi chú có điều kiện. Ví dụ giả lập: “Trong một lần soạn văn bản và duyệt web ở độ sáng 50%, máy thử dùng được 7 giờ.”' },
                practice: ['Sửa câu “Máy này đủ mạnh cho mọi sinh viên” cho một bạn học lập trình web cơ bản.', 'Bổ sung một giới hạn của phép thử mà người đọc cần biết.'],
                check: 'Bản sửa có tác vụ cụ thể, điều kiện đã quan sát và giới hạn, chẳng hạn chưa thử dựng video hoặc chạy nhiều máy ảo.',
                quiz: { question: 'Thông tin nào làm nhận xét về pin dễ kiểm tra hơn?', choices: ['Tên người tạo bản nháp', 'Điều kiện sử dụng và cách đo', 'Một lời khẳng định mạnh hơn'], correct: 1, explanation: 'Cùng một máy có thể cho thời lượng khác nhau theo độ sáng, tải công việc và cách đo.' },
            },
        ],
    },
    {
        id: 'hardware',
        title: 'Chọn thiết bị theo nhu cầu',
        category: 'Thiết bị',
        description: 'So cấu hình, tính đủ chi phí và tự đo trước khi quyết định nâng cấp.',
        image: '/images/laptop.webp',
        preparation: 'Chọn hai cấu hình mẫu. Bạn có thể làm bài trước khi mua bất kỳ thiết bị nào.',
        source: { label: 'Microsoft Support · Cải thiện hiệu năng Windows', url: 'https://support.microsoft.com/en-gb/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows' },
        lessons: [
            {
                id: 'hardware-0', title: 'Bắt đầu từ công việc', minutes: 12,
                goal: 'Lập danh sách tiêu chí có thể dùng để loại và so sánh máy.',
                sections: [
                    { title: 'Mô tả cách dùng trước khi xem cấu hình', paragraphs: [
                        'Ghi ba tác vụ thường gặp, ứng dụng cần dùng và những món đã có. Chẳng hạn học web có thể cần trình duyệt, trình soạn thảo và công cụ chạy dự án, theo đúng phần mềm khóa học yêu cầu.',
                    ] },
                    { title: 'Tính chi phí cả bộ', paragraphs: [
                        'Tổng chi gồm giá máy và các món bắt buộc, ví dụ bộ chuyển cổng, chuột hoặc bản quyền phần mềm. Ghi riêng khoản có thể mua sau để dễ so sánh.',
                    ] },
                ],
                example: { title: 'Ngân sách 16 triệu đồng', text: 'Máy A giá 15,5 triệu và cần bộ chuyển 400.000 đ, tổng 15,9 triệu. Máy B giá 15,9 triệu và cần chuột 300.000 đ, tổng 16,2 triệu. Với giả định cả hai phụ kiện đều cần ngay, chỉ A vừa ngân sách.' },
                practice: ['Liệt kê ba tác vụ của bạn và một tiêu chí cần cho mỗi tác vụ.', 'So hai máy bằng ngân sách toàn bộ và ghi rõ phụ kiện nào bắt buộc.'],
                check: 'Bảng có tổng giá và ít nhất một tiêu chí loại trừ, chẳng hạn phần mềm khóa học không chạy trên hệ điều hành của máy.',
                quiz: { question: 'Khi áp ngân sách cố định, con số nào cần so trước?', choices: ['Giá niêm yết cao nhất', 'Tổng giá máy và các món cần ngay', 'Chỉ giá máy'], correct: 1, explanation: 'Chi phí cần để bắt đầu công việc có thể cao hơn giá máy.' },
            },
            {
                id: 'hardware-1', title: 'Hiểu cấu hình', minutes: 16,
                goal: 'Biết nên xem CPU, RAM, SSD hay GPU trước cho từng tác vụ.',
                sections: [
                    { title: 'Mỗi thành phần giữ một vai trò', paragraphs: [
                        'CPU xử lý lệnh, RAM giữ dữ liệu ứng dụng đang dùng, SSD lưu tệp và phần mềm, GPU xử lý đồ họa và một số tác vụ tính toán có hỗ trợ. Dung lượng RAM và dung lượng SSD là hai thông số riêng.',
                    ] },
                    { title: 'Đọc cùng mã máy và cách dùng', paragraphs: [
                        'Với nhiều trình duyệt và ứng dụng mở cùng lúc, theo dõi RAM trong đúng tác vụ đó. Khi so máy cho một phần mềm đồ họa, xem yêu cầu GPU của phần mềm và phép đo phù hợp với dự án của bạn.',
                    ] },
                ],
                example: { title: 'Hai máy cùng ghi SSD 512 GB', text: 'Máy A có RAM 8 GB, máy B có RAM 16 GB. Hai máy có cùng dung lượng lưu trữ theo cấu hình mẫu. Dung lượng RAM khác nhau có thể ảnh hưởng khi bạn mở nhiều ứng dụng cùng lúc.' },
                practice: ['Chọn hai cấu hình có cùng SSD và ghi rõ dung lượng RAM.', 'Liệt kê hai điều cần hỏi thêm để so khả năng dùng lâu dài.'],
                check: 'Các câu hỏi có thể là RAM có nâng cấp được không và hệ thống hỗ trợ tối đa bao nhiêu. Xác nhận theo tài liệu đúng mã máy.',
                quiz: { question: 'Khi cần thêm chỗ giữ video đã lưu, bộ phận nào liên quan trực tiếp?', choices: ['CPU', 'RAM', 'SSD'], correct: 2, explanation: 'SSD giữ tệp sau khi tắt máy. RAM phục vụ dữ liệu đang được sử dụng.' },
            },
            {
                id: 'hardware-2', title: 'Đánh giá minh bạch', minutes: 15,
                goal: 'Viết một đánh giá có thể đọc hiểu và kiểm tra lại.',
                sections: [
                    { title: 'Ghi rõ phép thử', paragraphs: [
                        'Ghi đúng mã máy, ứng dụng và cài đặt ảnh hưởng đến kết quả. Nếu đo thời lượng, nêu điểm bắt đầu, kết thúc và tác vụ diễn ra giữa hai mốc.',
                    ] },
                    { title: 'Gắn giới hạn với nhận xét', paragraphs: [
                        'Tách kết quả đã đo khỏi cảm nhận như gõ thoải mái hay quạt nghe rõ. Khi có tài trợ, quà tặng hoặc liên kết tiếp thị, nói rõ mối quan hệ trong bài đánh giá.',
                    ] },
                ],
                example: { title: 'Một cách ghi kết quả theo dõi pin', text: 'Ví dụ giả lập: “Máy thử dùng từ 100% đến 20% trong 4 giờ, chủ yếu xem bài và soạn văn bản, độ sáng 50%. Tôi chưa thử tải nặng.”' },
                practice: ['Chọn một đặc điểm để đánh giá, ví dụ pin, bàn phím hoặc độ ồn.', 'Viết 4 câu gồm bối cảnh, cách thử, kết quả và giới hạn.'],
                check: 'Người đọc có đủ dữ kiện để lặp lại cách thử. Nếu kết quả là cảm nhận, bạn ghi rõ đó là cảm nhận của mình.',
                quiz: { question: 'Chi tiết nào giúp người khác thử lại thời lượng pin?', choices: ['Mức pin đầu, cuối và loại tác vụ', 'Chỉ màu vỏ máy', 'Chỉ số sao chung'], correct: 0, explanation: 'Mốc pin và tác vụ mô tả cách đo, giúp so sánh các kết quả có điều kiện tương tự.' },
            },
            {
                id: 'hardware-3', title: 'Đọc dấu hiệu máy chạy chậm', minutes: 16,
                goal: 'Dùng một quan sát lặp lại để hình thành giả thuyết trước khi nâng cấp.',
                sections: [
                    { title: 'Đo lúc bình thường và lúc có vấn đề', paragraphs: [
                        'Trên Windows, mở Task Manager bằng Ctrl + Shift + Esc và xem mục Performance. Quan sát CPU, Memory và Disk khi máy nghỉ, sau đó lặp lại khi thực hiện đúng tác vụ thấy chậm.',
                    ] },
                    { title: 'Thay một thứ rồi đo lại', paragraphs: [
                        'Ghi mức sử dụng khoảng 30 giây, thay một yếu tố như số tab và lặp lại. Xem mục Processes để biết ứng dụng nào đang dùng nhiều tài nguyên. Dùng kết quả này để chọn bước kiểm tra tiếp theo.',
                    ] },
                ],
                example: { title: 'So sánh 20 tab với 5 tab', text: 'Ví dụ giả lập: RAM từ 92% xuống 68% và thao tác đỡ giật khi giảm số tab. Đây là dữ kiện để kiểm tra tác động của số tab và ứng dụng nền trong cùng tác vụ.' },
                practice: ['Ghi CPU, RAM và Disk lúc máy nghỉ và lúc ứng dụng bạn dùng chạy chậm.', 'Đóng một ứng dụng không cần, đo lại cùng tác vụ và viết một giả thuyết.'],
                check: 'Ghi được hai lần đo có thể đối chiếu. Kết luận nêu thay đổi quan sát được và một điều cần thử lại.',
                quiz: { question: 'CPU lên 100% đúng một giây. Bạn nên làm gì tiếp theo?', choices: ['Mua CPU mới ngay', 'Theo dõi lại trong tác vụ chậm và kiểm tra ứng dụng đang dùng CPU', 'Đổi SSD ngay'], correct: 1, explanation: 'Một lần tăng ngắn chưa đủ để xác định nguyên nhân. Lặp lại phép quan sát trong đúng bối cảnh sẽ cho thông tin tốt hơn.' },
            },
        ],
    },
    {
        id: 'iot',
        title: 'Điện tử & IoT nhập môn',
        category: 'Điện tử & IoT',
        description: 'Đọc tín hiệu, xử lý số đo và mô phỏng thiết bị báo nhiệt độ bằng Python.',
        image: '/images/prototype.webp',
        preparation: 'Thực hành bằng dữ liệu mô phỏng trên giấy hoặc Python 3.',
        source: { label: 'Arduino · Ví dụ đọc tín hiệu và cảm biến', url: 'https://docs.arduino.cc/built-in-examples/' },
        lessons: [
            {
                id: 'iot-0', title: 'Đầu vào, xử lý và đầu ra', minutes: 11,
                goal: 'Mô tả đường đi của dữ liệu trong một thiết bị IoT đơn giản.',
                sections: [
                    { title: 'Xác định ba phần của thiết bị', paragraphs: [
                        'Đầu vào có thể là nút bấm hoặc số đo cảm biến. Bộ xử lý áp dụng quy tắc. Đầu ra có thể là đèn báo, màn hình hoặc một bản ghi gửi đến hệ thống khác.',
                    ] },
                    { title: 'Viết quy tắc trước khi làm', paragraphs: [
                        'Với mô hình báo nhiệt độ, hãy nêu rõ đơn vị và ngưỡng. Quy tắc “báo từ 30 °C trở lên” bao gồm cả số đo đúng 30 °C.',
                    ] },
                ],
                example: { title: 'Mô hình theo dõi phòng học', text: 'Đầu vào là 29,5 °C, bộ xử lý so sánh với ngưỡng 30 °C, đầu ra là “Bình thường”. Khi đầu vào đổi thành 30,0 °C, đầu ra chuyển sang “Cảnh báo”.' },
                practice: ['Vẽ ba ô cho thiết bị nhắc tắt đèn khi phòng đủ sáng.', 'Viết ví dụ cụ thể cho đầu vào và đầu ra của hai trường hợp.'],
                check: 'Sơ đồ có số đo hoặc tín hiệu rõ ràng, quy tắc quyết định và thông báo đầu ra cho cả hai trường hợp.',
                quiz: { question: 'Trong mô hình theo dõi phòng, số đo 29,5 °C thuộc phần nào?', choices: ['Đầu ra', 'Đầu vào', 'Quy tắc xử lý'], correct: 1, explanation: 'Số đo là dữ liệu được đưa vào để quy tắc xử lý quyết định cách phản hồi.' },
            },
            {
                id: 'iot-1', title: 'Tín hiệu số và số đo', minutes: 14,
                goal: 'Phân biệt tín hiệu hai trạng thái với đại lượng có nhiều mức đo.',
                sections: [
                    { title: 'Hai trạng thái của nút bấm', paragraphs: [
                        'Trong mô phỏng này, quy ước 1 là đang nhấn và 0 là đã thả. Quy ước thực tế phụ thuộc phần cứng và cách cấu hình. Bộ xử lý có thể theo dõi thời điểm trạng thái đổi.',
                    ] },
                    { title: 'Số đo cần đơn vị', paragraphs: [
                        'Nhiệt độ có thể nhận nhiều giá trị. Một số đo 28,5 có ý nghĩa khi biết đơn vị là °C. Cảm biến có thể gửi số đo dưới dạng dữ liệu số dù đại lượng được đo biến đổi liên tục.',
                    ] },
                ],
                example: { title: 'So hai chuỗi dữ liệu', text: 'Nút mô phỏng đọc 0, 1, 1, 0. Nhiệt độ đọc 28,0 °C, 28,5 °C và 29,1 °C. Với nút bấm, hai mẫu 1 liên tiếp có thể biểu thị cùng một lần giữ nút.' },
                practice: ['Đếm lần nút chuyển từ thả sang nhấn trong chuỗi 0, 1, 1, 0, 1.', 'Viết đơn vị cho ba số đo nhiệt độ và chọn một ngưỡng minh họa để so.'],
                check: 'Có 2 lần chuyển từ 0 sang 1. Mỗi lần chuyển đánh dấu một lần bắt đầu nhấn trong mô phỏng này.',
                quiz: { question: 'Muốn đếm lượt bắt đầu nhấn khi nút có thể được giữ, hãy đếm gì?', choices: ['Mọi mẫu có giá trị 1', 'Mọi mẫu có giá trị 0', 'Các lần chuyển từ 0 sang 1'], correct: 2, explanation: 'Đếm thay đổi trạng thái để một lần giữ nút không tạo nhiều lượt nhấn.' },
            },
            {
                id: 'iot-2', title: 'Loại số đo lỗi và làm mượt', minutes: 17,
                goal: 'Bỏ qua mẫu bị thiếu và hiểu độ trễ khi lấy trung bình.',
                sections: [
                    { title: 'Ghi riêng dữ liệu thiếu', paragraphs: [
                        'Dùng None trong Python cho mẫu bị thiếu. Số 0 là một giá trị có thể hợp lệ, nên giữ lại khi quy tắc cho phép. Nếu không có mẫu hợp lệ, trả trạng thái “Thiếu dữ liệu”.',
                    ] },
                    { title: 'Trung bình có đánh đổi', paragraphs: [
                        'Trung bình vài mẫu giúp nhìn xu hướng rõ hơn khi số đo dao động. Cửa sổ có nhiều mẫu phản ứng chậm hơn với thay đổi đột ngột. Ghi lại cửa sổ bạn dùng khi so sánh kết quả.',
                    ] },
                ],
                example: { title: 'Trung bình ba mẫu hợp lệ', text: 'Dữ liệu giả có một mẫu bị thiếu. Biểu thức is not None vẫn giữ giá trị 0 nếu có.',
                    code: 'mau = [28.0, None, 29.0, 30.0]\nhop_le = [x for x in mau if x is not None]\nif hop_le:\n    print(f"{sum(hop_le) / len(hop_le):.1f} °C")\nelse:\n    print("Thiếu dữ liệu")',
                    output: '29.0 °C' },
                practice: ['Chạy lại với toàn None.', 'Thay danh sách bằng [0.0, 2.0, None] và tính trung bình bằng tay.'],
                check: 'Toàn None cho “Thiếu dữ liệu”. Với [0.0, 2.0, None], trung bình là 1.0 °C.',
                quiz: { question: 'Tại sao dùng None để đánh dấu mẫu thiếu?', choices: ['Để phân biệt mẫu thiếu với số 0 hợp lệ', 'Để tự động đổi sang 0', 'Để bỏ mọi số dưới ngưỡng'], correct: 0, explanation: 'Giữ riêng dữ liệu thiếu giúp phép tính không bị sai vì bỏ nhầm số 0 hoặc coi mẫu thiếu là 0.' },
            },
            {
                id: 'iot-3', title: 'Dự án nhỏ: cảnh báo nhiệt độ', minutes: 20,
                goal: 'Viết quy tắc cảnh báo có thể thử bằng một chuỗi số đo mô phỏng.',
                sections: [
                    { title: 'Báo khi có đủ mẫu liên tiếp', paragraphs: [
                        'Quy tắc mô phỏng yêu cầu hai mẫu liên tiếp từ 30 °C trở lên. Mẫu thấp hoặc thiếu dữ liệu đặt bộ đếm về 0. Nhờ vậy một mẫu cao đơn lẻ chưa kích hoạt cảnh báo.',
                    ] },
                    { title: 'Thử rõ đường đi của bộ đếm', paragraphs: [
                        'Ghi giá trị bộ đếm sau từng lượt. Thử một mẫu đúng ngưỡng, hai mẫu cao liền nhau và một mẫu thiếu giữa hai lần đo cao.',
                    ] },
                ],
                example: { title: 'Báo từ mẫu cao thứ hai', text: 'Ví dụ có bốn lượt đo và in một dòng kết quả cho từng lượt.',
                    code: 'lien_tiep = 0\nfor nhiet_do in [29, 30, 31, None]:\n    if nhiet_do is not None and nhiet_do >= 30:\n        lien_tiep += 1\n    else:\n        lien_tiep = 0\n    if nhiet_do is None:\n        print("Thiếu dữ liệu")\n    elif lien_tiep >= 2:\n        print("Cảnh báo")\n    else:\n        print("Chưa cảnh báo")',
                    output: 'Chưa cảnh báo\nChưa cảnh báo\nCảnh báo\nThiếu dữ liệu' },
                practice: ['Dự đoán rồi chạy với [31, None, 31, 30].', 'Điều chỉnh quy tắc để cần ba mẫu liền nhau. Thử [31, 30, 32].'],
                check: 'Chuỗi đầu chỉ cảnh báo ở mẫu thứ tư. Với yêu cầu ba mẫu, chuỗi thứ hai chỉ cảnh báo ở mẫu cuối.',
                quiz: { question: 'Với [31, None, 32], quy tắc hai mẫu liên tiếp cho bao nhiêu cảnh báo?', choices: ['Hai cảnh báo', 'Một cảnh báo', 'Không có cảnh báo'], correct: 2, explanation: 'Mẫu thiếu đặt bộ đếm về 0, nên hai mẫu cao thuộc hai chuỗi khác nhau.' },
            },
        ],
    },
    {
        id: 'phone-repair',
        title: 'Sửa chữa điện thoại cơ bản',
        category: 'Sửa chữa điện thoại',
        description: 'Nhận biết linh kiện, chuẩn bị dụng cụ, chẩn đoán lỗi nguồn, sạc, pin, màn hình và kiểm tra thiết bị sau sửa chữa.',
        image: '/images/prototype.webp',
        preparation: 'Chuẩn bị điện thoại của bạn đang hoạt động, khăn mềm và cáp sạc phù hợp. Thực hành tháo lắp trên mô hình huấn luyện dưới sự hướng dẫn của kỹ thuật viên.',
        source: { label: 'Apple · Tài liệu sửa chữa theo từng model', url: 'https://support.apple.com/self-service-repair' },
        lessons: [
            {
                id: 'phone-repair-0', title: 'Cấu tạo và dụng cụ sửa chữa', minutes: 15,
                goal: 'Xác định các cụm linh kiện chính và chọn dụng cụ phù hợp với công việc.',
                sections: [
                    { title: 'Các cụm chức năng', paragraphs: [
                        'Bo mạch chính chứa bộ xử lý, bộ nhớ và các mạch điều khiển. Pin lưu trữ năng lượng. Cụm màn hình hiển thị hình ảnh và nhận thao tác chạm. Cụm cổng sạc, camera, loa, micrô và mô-tơ rung có chức năng riêng.',
                        'Nhiều cụm kết nối với bo mạch bằng cáp mềm (flex). Cách bố trí, kiểu đầu nối và linh kiện tương thích thay đổi theo model. Xác định đúng mã máy trước khi tra tài liệu hoặc đặt linh kiện.',
                    ] },
                    { title: 'Dụng cụ và bàn làm việc', paragraphs: [
                        'Bộ dụng cụ cơ bản gồm đèn soi, khăn microfiber, khay phân loại ốc, tua vít đúng loại, dụng cụ nhựa chuyên dùng và trang bị chống tĩnh điện. Cáp và củ sạc tương thích đã kiểm tra hoạt động giúp chẩn đoán lỗi sạc.',
                        'Làm việc trên mặt bàn sạch, khô, đủ sáng. Không dùng pin phồng, máy nóng bất thường hoặc máy vỡ nặng để thực hành. Đối với thao tác bên trong thiết bị, cần đọc tài liệu sửa chữa của hãng và có người hướng dẫn.',
                    ] },
                ],
                example: { title: 'Phân biệt lỗi theo cụm', text: 'Máy vẫn rung khi có cuộc gọi nhưng màn hình không hiển thị. Đây là dấu hiệu để kiểm tra màn hình và hệ thống hiển thị, còn nguyên nhân chính xác cần được xác minh.' },
                practice: ['Tra mã model trên hộp máy hoặc phần Giới thiệu điện thoại.', 'Tìm sơ đồ linh kiện trong tài liệu của đúng model và ghi chức năng của sáu cụm.', 'Chuẩn bị khay ốc và phân nhóm dụng cụ theo quan sát, tháo lắp, chẩn đoán.'],
                check: 'Phân biệt được bo mạch, pin, màn hình, camera, cổng sạc và cụm âm thanh. Ghi đúng model trước khi chọn linh kiện.',
                quiz: { question: 'Thông tin nào cần có trước khi mua cụm màn hình thay thế?', choices: ['Màu ốp lưng hiện tại', 'Mã model chính xác và mã linh kiện tương thích', 'Chỉ kích thước màn hình'], correct: 1, explanation: 'Các máy có kích thước tương tự vẫn có thể dùng đầu nối, giá đỡ hoặc linh kiện khác nhau.' },
                sources: [{ label: 'Apple · Quy trình tự sửa chữa và tài liệu model', url: 'https://support.apple.com/self-service-repair' }],
            },
            {
                id: 'phone-repair-1', title: 'Tiếp nhận máy, sao lưu và khoanh vùng lỗi', minutes: 16,
                goal: 'Lập phiếu hiện trạng và kiểm tra có phương pháp trước khi sửa.',
                sections: [
                    { title: 'Ghi hiện trạng thiết bị', paragraphs: [
                        'Hỏi lỗi xuất hiện khi nào, có rơi, vào nước, thay phụ kiện hay cập nhật phần mềm trước đó không. Ghi model, tình trạng vỏ và các chức năng đang hoạt động.',
                        'Kiểm tra từng yếu tố: phụ kiện bên ngoài, cài đặt và ứng dụng, rồi mới cân nhắc phần cứng. Mỗi lần chỉ thay đổi một yếu tố để biết thao tác nào tác động đến triệu chứng.',
                    ] },
                    { title: 'Bảo vệ dữ liệu trước khi sửa', paragraphs: [
                        'Nếu máy còn hoạt động ổn định, sao lưu ảnh, danh bạ, tệp quan trọng và kiểm tra bản sao lưu. Hỏi chủ máy trước khi xóa dữ liệu hay đặt lại thiết bị.',
                        'Khi gửi máy đi sửa, có thể bật chế độ bảo trì hoặc chế độ sửa chữa nếu model hỗ trợ. Sử dụng hướng dẫn của hãng cho việc sao lưu và bảo vệ thông tin cá nhân.',
                    ] },
                ],
                example: { title: 'Lỗi xuất hiện sau khi cập nhật', text: 'Máy mới cập nhật hệ điều hành rồi một ứng dụng bị treo. Kiểm tra lỗi có xảy ra ở các ứng dụng khác hay không, sau đó thử khởi động lại và kiểm tra bản cập nhật của ứng dụng trước khi đề xuất thay linh kiện.' },
                practice: ['Tạo phiếu gồm model, triệu chứng, thời điểm phát sinh, hiện trạng và kết quả kiểm tra.', 'Thực hiện sao lưu trên điện thoại cá nhân đang hoạt động, sau đó xác nhận có bản sao.', 'Lập danh sách ba giả thuyết và cách kiểm tra từng giả thuyết.'],
                check: 'Phiếu ghi rõ hiện trạng, quyền cho phép thao tác và bước kiểm tra ít rủi ro nhất.',
                quiz: { question: 'Máy cần sửa nhưng có ảnh quan trọng chưa lưu. Bạn nên làm gì trước?', choices: ['Khôi phục cài đặt gốc ngay', 'Thay bo mạch thử', 'Sao lưu nếu máy hoạt động an toàn và xác nhận với chủ máy'], correct: 2, explanation: 'Sao lưu giúp giảm nguy cơ mất dữ liệu trong quá trình chẩn đoán và sửa chữa.' },
                sources: [{ label: 'Samsung Việt Nam · Chế độ bảo trì', url: 'https://www.samsung.com/vn/support/mobile-devices/maintenance-mode/' }, { label: 'Google · Sao lưu điện thoại Android', url: 'https://support.google.com/android/answer/12760783?hl=en' }],
            },
            {
                id: 'phone-repair-2', title: 'Không lên nguồn, không nhận sạc và sạc chậm', minutes: 20,
                goal: 'Phân biệt các nguyên nhân thường gặp ở nguồn sạc, cáp, pin và thiết bị.',
                sections: [
                    { title: 'Kiểm tra từ bên ngoài', paragraphs: [
                        'Quan sát cáp, củ sạc, cổng kết nối và vỏ máy. Nếu thấy hư hỏng, dấu hiệu vào nước, pin phồng hoặc nhiệt độ bất thường, dừng kiểm tra có cấp điện và chuyển kỹ thuật viên.',
                        'Với máy nguyên vẹn, thử nguồn điện và bộ sạc tương thích đã biết hoạt động. Quan sát biểu tượng sạc hoặc phản hồi rung; nếu pin cạn sâu, cho máy thời gian sạc theo hướng dẫn của đúng model. Thử khởi động lại theo hướng dẫn của hãng.',
                    ] },
                    { title: 'Đọc công suất sạc', paragraphs: [
                        'Một đồng hồ USB thương mại tương thích có thể hiển thị điện áp và dòng điện khi đặt giữa bộ sạc và máy. Công suất điện đầu vào xấp xỉ P = U × I. Ví dụ 5 V × 0,8 A = 4 W.',
                        'Dòng sạc thay đổi theo mức pin, nhiệt độ và giao thức sạc. So sánh nhiều lần trong điều kiện gần giống nhau. Một số đo thấp chưa đủ để kết luận pin hỏng hoặc lỗi IC sạc.',
                    ] },
                ],
                example: { title: 'Đổi cáp để khoanh vùng lỗi', text: 'Bộ sạc và điện thoại vẫn nguyên vẹn. Khi dùng cáp A máy không nhận sạc; đổi sang cáp B phù hợp thì máy báo sạc. Kết quả này ưu tiên kiểm tra cáp A và tiếp xúc đầu nối trước.' },
                practice: ['Kiểm tra tình trạng cáp và củ sạc ngay khi chưa kết nối.', 'Với điện thoại khỏe mạnh của bạn, thử hai cáp tương thích còn tốt và ghi trạng thái.', 'Tính công suất lý thuyết khi đồng hồ USB hiện 9 V và 1,5 A.'],
                check: 'Công suất đầu vào minh họa là 13,5 W. Ghi được cáp, bộ sạc, mức pin và kết quả quan sát.',
                quiz: { question: 'Điện thoại không nhận sạc, bước ưu tiên sau kiểm tra an toàn là gì?', choices: ['Thử bộ sạc và cáp tương thích đã biết hoạt động', 'Kết luận hỏng IC nguồn', 'Thay pin ngay'], correct: 0, explanation: 'Kiểm tra phụ kiện trước giúp loại trừ nguyên nhân bên ngoài mà ít tác động tới thiết bị.' },
                sources: [{ label: 'Samsung Việt Nam · Khắc phục sự cố sạc', url: 'https://www.samsung.com/vn/support/mobile-devices/what-to-do-when-mobile-device-has-problem-with-charging-turning-on-or-boot-loop/' }, { label: 'Apple · Khi iPhone không sạc', url: 'https://support.apple.com/vi-vn/108805' }],
            },
            {
                id: 'phone-repair-3', title: 'Pin nhanh hết, nhiệt độ và pin phồng', minutes: 15,
                goal: 'Theo dõi mức tiêu thụ pin và nhận biết trường hợp cần thay pin chuyên nghiệp.',
                sections: [
                    { title: 'Đánh giá thời lượng hoạt động', paragraphs: [
                        'Xem thống kê sử dụng pin trong cài đặt. Ghi mức pin trước và sau một khoảng sử dụng, độ sáng, kết nối mạng và ứng dụng đang chạy. Thông tin tình trạng pin có thể nằm ở mục khác nhau tùy hãng và model.',
                        'So sánh trong điều kiện tương tự. Pin hao nhanh có thể liên quan đến ứng dụng, sóng yếu, nhiệt độ hoặc pin suy giảm. Kiểm tra từng khả năng trước khi kết luận.',
                    ] },
                    { title: 'Nhận biết dấu hiệu bất thường', paragraphs: [
                        'Nếu vỏ máy hoặc màn hình bị đội lên, máy nóng bất thường hay nghi pin hư hỏng, hãy ngừng sử dụng và ngừng sạc. Liên hệ cơ sở sửa chữa phù hợp để được xử lý.',
                        'Không ép, chọc thủng, tháo hoặc gia nhiệt pin bị biến dạng. Thay pin bên trong cần dụng cụ đúng model và người có năng lực thực hiện. Xử lý pin thải theo quy định địa phương.',
                    ] },
                ],
                example: { title: 'Phân tích hai lần sử dụng', text: 'Cùng một điện thoại, một lần giảm 8% pin trong 30 phút xem video qua Wi-Fi; lần khác giảm 17% trong 30 phút ở nơi sóng yếu. Cần kiểm tra mức sáng, ứng dụng và điều kiện mạng trước khi đánh giá tuổi thọ pin.' },
                practice: ['Trên máy hoạt động bình thường, xem mục sử dụng pin và ghi ba ứng dụng tiêu thụ nhiều nhất.', 'So sánh hai khoảng sử dụng giống nhau và lập giả thuyết nếu hao pin tăng.', 'Nhận diện tình huống nào phải dừng sạc trong các bài tập.'],
                check: 'Đưa ra được ít nhất hai yếu tố để kiểm tra và biết dừng sử dụng khi có dấu hiệu pin hỏng.',
                quiz: { question: 'Khi thấy màn hình bị đội lên nghi do pin phồng, cần làm gì?', choices: ['Ép màn hình xuống cho kín', 'Ngừng sử dụng, ngừng sạc và liên hệ kỹ thuật viên', 'Tiếp tục sạc để kiểm tra'], correct: 1, explanation: 'Pin biến dạng cần được xử lý phù hợp để tránh làm pin bị tác động vật lý hoặc quá nhiệt.' },
                sources: [{ label: 'Google Pixel · Tình trạng pin và pin phồng', url: 'https://support.google.com/pixelphone/answer/15738128?hl=en' }, { label: 'Apple · Thông tin an toàn cho iPhone', url: 'https://support.apple.com/en-asia/guide/iphone/iph301fc905/27/ios/27' }],
            },
            {
                id: 'phone-repair-4', title: 'Màn hình, cảm ứng và kính bảo vệ', minutes: 17,
                goal: 'Phân biệt lỗi hiển thị với lỗi cảm ứng và thực hành thay kính bảo vệ ngoài trên thiết bị an toàn.',
                sections: [
                    { title: 'Phân loại triệu chứng', paragraphs: [
                        'Lỗi hiển thị có thể gồm sọc, đốm, màu bất thường hoặc màn hình tối. Lỗi cảm ứng gồm không nhận chạm, nhận sai vị trí hoặc vùng chạm không phản hồi. Hai nhóm lỗi có thể xảy ra cùng nhau.',
                        'Nếu máy nguyên vẹn, tháo ốp cản trở, lau bề mặt bằng khăn mềm và thử nhiều vùng chạm. Kiểm tra cài đặt trợ năng và ứng dụng, khởi động lại theo hướng dẫn model. Màn hình kính vỡ hoặc bị đội lên cần chuyển kỹ thuật viên.',
                    ] },
                    { title: 'Thay tấm bảo vệ ngoài', paragraphs: [
                        'Trên máy có màn hình nguyên vẹn, chọn tấm dán phù hợp model. Tắt màn hình, tháo ốp, tháo tấm cũ còn nguyên theo hướng dẫn phụ kiện và lau bụi bằng khăn mềm. Dùng bộ căn chỉnh đi kèm để đặt tấm mới theo đúng vị trí.',
                        'Kiểm tra các cạnh, camera trước và cảm ứng sau khi dán. Nếu chọn kính cường lực, cần kiểm tra khả năng tương thích với cảm biến vân tay dưới màn hình. Thay kính bảo vệ ngoài khác với thay cụm màn hình bên trong.',
                    ] },
                ],
                example: { title: 'Cảm ứng bị lỗi khi dùng tấm dán mới', text: 'Sau khi dán kính mới, một cạnh màn hình phản hồi kém. Thử kiểm tra căn chỉnh và độ tương thích của phụ kiện trước khi kết luận hỏng màn hình.' },
                practice: ['Trên điện thoại nguyên vẹn, mở ứng dụng ghi chú và thử vẽ lưới bao phủ vùng màn hình.', 'Nếu có sẵn bộ dán đúng model, thực hành thay tấm bảo vệ ngoài theo hướng dẫn bộ phụ kiện.', 'Lặp lại kiểm tra cảm ứng và camera trước, ghi nhận kết quả.'],
                check: 'Xác định được triệu chứng là lỗi hiển thị hay cảm ứng. Nếu đã dán, tấm bảo vệ cần đúng vị trí và thao tác chạm hoạt động bình thường.',
                quiz: { question: 'Cụm màn hình không phản hồi ở một góc ngay sau khi dán kính bảo vệ. Việc nào ưu tiên?', choices: ['Mua bo mạch mới', 'Kiểm tra độ tương thích và vị trí của tấm dán', 'Thực hiện khôi phục cài đặt gốc ngay'], correct: 1, explanation: 'Phụ kiện mới là một yếu tố có thể kiểm tra trước khi can thiệp phần cứng.' },
                sources: [{ label: 'Samsung Việt Nam · Khắc phục cảm ứng', url: 'https://www.samsung.com/vn/support/mobile-devices/galaxy-device-touchscreen-issue/' }],
            },
            {
                id: 'phone-repair-5', title: 'Loa, micrô, camera và kết nối', minutes: 16,
                goal: 'Dùng các phép thử đơn giản để khoanh vùng lỗi chức năng.',
                sections: [
                    { title: 'Kiểm tra âm thanh', paragraphs: [
                        'Kiểm tra âm lượng, chế độ im lặng và thiết bị Bluetooth đang kết nối. Phát một tệp âm thanh đã biết rõ để thử loa. Dùng ứng dụng ghi âm thử micrô, rồi so với chức năng gọi và quay video.',
                        'Tháo phụ kiện ngoài nếu che khe loa, micrô hoặc camera. Quan sát và làm sạch bề mặt theo hướng dẫn hãng. Không chọc vật nhọn vào các lỗ.',
                    ] },
                    { title: 'Camera và mạng', paragraphs: [
                        'Thử camera trước và sau ở nơi đủ sáng, so ảnh và video, kiểm tra cài đặt quyền truy cập camera. Với lỗi Wi-Fi, thử kết nối một mạng được phép dùng và đối chiếu với thiết bị khác.',
                        'Ghi rõ chức năng nào lỗi trong ứng dụng nào. Nếu nhiều ứng dụng cùng có triệu chứng hoặc có dấu hiệu hư hỏng vật lý, cần tiếp tục kiểm tra theo tài liệu model.',
                    ] },
                ],
                example: { title: 'Không nghe thấy người gọi', text: 'Máy ghi âm và phát nhạc bình thường nhưng cuộc gọi không nghe rõ. Kiểm tra thiết bị Bluetooth và âm lượng cuộc gọi, thử cuộc gọi thông thường trong điều kiện mạng tốt để thu hẹp nguyên nhân.' },
                practice: ['Ghi một đoạn nói ngắn, nghe lại và quay video bằng camera trước/sau.', 'Thử âm thanh qua loa máy và tai nghe phù hợp.', 'Lập bảng đạt hoặc chưa đạt cho loa, micrô, camera, Wi-Fi.'],
                check: 'Mỗi chức năng có phép thử và kết quả riêng, tránh khẳng định lỗi linh kiện khi chưa đủ bằng chứng.',
                quiz: { question: 'Muốn kiểm tra micrô độc lập với chất lượng cuộc gọi, dùng gì?', choices: ['Ứng dụng ghi âm có sẵn', 'Chỉ tăng độ sáng màn hình', 'Chỉ đổi hình nền'], correct: 0, explanation: 'Ghi âm và phát lại giúp thu hẹp phạm vi kiểm tra mà không cần mạng di động.' },
                sources: [{ label: 'Apple · Kiểm tra micrô iPhone', url: 'https://support.apple.com/vi-vn/101600' }],
            },
            {
                id: 'phone-repair-6', title: 'Xử lý khi điện thoại vào nước', minutes: 12,
                goal: 'Biết ưu tiên xử lý ban đầu và nhận ra khi cần chuyển sửa chữa.',
                sections: [
                    { title: 'Các việc cần làm ngay', paragraphs: [
                        'Nếu thiết bị tiếp xúc chất lỏng hoặc báo có độ ẩm ở cổng, ngừng kết nối sạc và phụ kiện có dây. Nếu có thể tắt máy an toàn, hãy tắt nguồn. Lau khô bề mặt bằng khăn mềm và đặt ở nơi khô, thoáng.',
                        'Làm theo hướng dẫn về độ ẩm của hãng và đúng model. Khi máy đã ngập nước, chất lỏng có muối hoặc đường, hay xuất hiện dấu hiệu bất thường, đưa máy đến kỹ thuật viên để đánh giá.',
                    ] },
                    { title: 'Tránh làm hỏng thêm', paragraphs: [
                        'Không cố cắm sạc để thử, không dùng máy sấy, súng nhiệt, khí nén, gạo hoặc đưa vật vào cổng kết nối. Chỉ nối lại phụ kiện khi thiết bị và đầu nối đã khô theo hướng dẫn hãng.',
                        'Ghi thời gian, loại chất lỏng và tình trạng trước khi gửi sửa. Tình trạng máy chạy lại không tự khẳng định linh kiện bên trong còn tốt.',
                    ] },
                ],
                example: { title: 'Cảnh báo độ ẩm khi cắm cáp', text: 'Một điện thoại báo phát hiện chất lỏng ở đầu nối. Dừng sạc qua cổng, thực hiện hướng dẫn làm khô của hãng và liên hệ kỹ thuật viên nếu cảnh báo kéo dài.' },
                practice: ['Viết các bước phản ứng cho tình huống đổ nước lên điện thoại và tình huống báo ẩm tại cổng.', 'Tra hướng dẫn của hãng cho model đang sử dụng. Thực hành bằng tình huống giả lập, không làm ướt điện thoại.'],
                check: 'Thứ tự xử lý ưu tiên dừng nguồn sạc, tránh gia nhiệt, bảo vệ thiết bị và tra hướng dẫn phù hợp.',
                quiz: { question: 'Khi cổng sạc đang báo có chất lỏng, lựa chọn phù hợp là gì?', choices: ['Thử cắm sạc liên tục', 'Dùng máy sấy nóng', 'Rút cáp và làm theo hướng dẫn làm khô của hãng'], correct: 2, explanation: 'Kết nối hoặc gia nhiệt khi còn chất lỏng có thể làm hư hỏng thiết bị thêm.' },
                sources: [{ label: 'Apple · Cảnh báo phát hiện chất lỏng', url: 'https://support.apple.com/vi-vn/102643' }],
            },
            {
                id: 'phone-repair-7', title: 'Quy trình thay linh kiện và nghiệm thu', minutes: 20,
                goal: 'Chuẩn bị một ca thay thế cụm linh kiện và lập phiếu kiểm tra sau sửa.',
                sections: [
                    { title: 'Chuẩn bị thay cụm linh kiện', paragraphs: [
                        'Thực hiện theo quy trình: xác định model, nhận diện lỗi, tra tài liệu sửa chữa, kiểm tra linh kiện thay thế, bố trí dụng cụ và lập phiếu hiện trạng. Có thể dùng mô hình thiết bị không hoạt động để luyện nhận diện cáp mềm và vị trí ốc.',
                        'Thao tác tháo lắp thực tế cần người hướng dẫn, phải theo đúng thứ tự ngắt nguồn và yêu cầu an toàn trong tài liệu của hãng. Linh kiện tương thích, keo và ốc đúng vị trí rất quan trọng. Một số model cần bước hiệu chỉnh hoặc xác nhận linh kiện sau thay thế.',
                    ] },
                    { title: 'Kiểm tra sau sửa chữa', paragraphs: [
                        'Đối chiếu lại phiếu trước sửa, kiểm tra khởi động, sạc, màn hình, cảm ứng, nút bấm, camera, loa, micrô, mạng và rung. Ghi kết quả từng mục để phát hiện lỗi phát sinh.',
                        'Nêu rõ những chức năng chưa kiểm tra được. Sau tháo lắp, khả năng chống nước có thể thay đổi. Không thử ngâm nước để nghiệm thu tại nhà.',
                    ] },
                ],
                example: { title: 'Phiếu sau thay cụm màn hình', text: 'Kỹ thuật viên xác nhận model và linh kiện, hoàn tất theo tài liệu của hãng. Sau đó kiểm tra hiển thị, cảm ứng toàn vùng, độ sáng, camera trước, cảm biến và các chức năng liên quan. Mỗi mục được ghi đạt, chưa đạt hoặc chưa kiểm tra.' },
                practice: ['Tìm tài liệu sửa chữa đúng model và lập danh sách dụng cụ, linh kiện cho một ca thay cụm màn hình.', 'Trên mô hình không có pin và dưới sự hướng dẫn, luyện phân loại ốc và nhận diện đầu nối.', 'Lập phiếu nghiệm thu ít nhất tám chức năng; thử các chức năng trên máy đang hoạt động của bạn.'],
                check: 'Hồ sơ gồm mã thiết bị, tài liệu, linh kiện phù hợp, hiện trạng, phép thử và kết quả sau sửa. Có căn cứ rõ cho đề xuất khắc phục.',
                quiz: { question: 'Sau khi thay một cụm linh kiện, nên kiểm tra thế nào?', choices: ['Kiểm tra chức năng được sửa và các chức năng liên quan theo phiếu', 'Chỉ thấy máy bật lên là hoàn thành', 'Ngâm máy trong nước thử độ kín'], correct: 0, explanation: 'Kiểm tra có hệ thống giúp phát hiện lỗi mới và đối chiếu với tình trạng ban đầu.' },
                sources: [{ label: 'Apple · Tài liệu và quy trình sửa chữa theo model', url: 'https://support.apple.com/self-service-repair' }],
            },
        ],
    },
];
