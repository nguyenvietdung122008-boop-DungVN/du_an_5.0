# TECHHUB VN v5.10.0 trên server riêng

Gói này chứa mã nguồn TECHHUB VN v5.10.0, cấu hình Docker Compose và các câu lệnh để vận hành trên một VPS Linux. Bản tự lưu trữ dùng Next.js, SQLite và Caddy. Dữ liệu mẫu của ứng dụng có sẵn trong mã nguồn.

Bản server riêng tạo cơ sở dữ liệu mới khi khởi động. Bài viết, tài khoản đăng nhập và ảnh trên website ChatGPT Sites cần được di chuyển riêng nếu bạn muốn mang sang. Gói này dành cho cộng đồng riêng tư. Quản trị viên tạo tài khoản cho từng thành viên. Giỏ hàng và đơn hàng vẫn là chức năng trải nghiệm.

## Tính năng quản lý bài viết

Trong **Cộng đồng**, tác giả có thể sửa tiêu đề, nội dung và ẩn bài viết hoặc câu hỏi của mình. Để hiện lại, vào **Hồ sơ của tôi → Bài viết và hoạt động của tôi**. Phản hồi trước đây hiển thị trở lại cùng bài. Quản trị viên có thể ẩn bài vi phạm kèm lý do và khôi phục trong mục **Quản trị**.

## Thông báo phản hồi

Chuông ở đầu trang hiển thị số thông báo chưa đọc. Bạn nhận thông báo khi thành viên khác bình luận trên bài viết hoặc câu hỏi của bạn, hoặc khi họ trả lời trực tiếp bình luận của bạn. Bấm vào từng thông báo để mở đúng bình luận và đánh dấu đã đọc. Nút **Đánh dấu tất cả đã đọc** áp dụng cho toàn bộ hộp thông báo. Số chưa đọc tự làm mới định kỳ trong tab đang mở. Tính năng hoạt động trong website.

Khi nâng cấp từ v5.1, sao lưu theo bước 5 rồi giữ cùng volume dữ liệu. Ứng dụng tự tạo bảng thông báo khi khởi động. Phản hồi được gửi sau khi nâng cấp mới tạo thông báo.

## Thư viện học tập

Trong **Học tập** có 24 bài tiếng Việt thuộc năm lộ trình Python, AI, Thiết bị, Điện tử & IoT và Sửa chữa điện thoại cơ bản. Mỗi bài có mục tiêu, kiến thức chính, ví dụ, bài thực hành và câu hỏi tự kiểm tra có giải thích. Mở **Xem cách tự đối chiếu** sau khi thực hành, rồi bấm **Hoàn thành bài học** để lưu tiến độ trên tài khoản. Các ví dụ Python chạy trong môi trường Python 3 của người học.

Khi nâng cấp từ v5.2, dùng cùng volume dữ liệu để duy trì tiến độ học tập hiện có. Phần Học tập dùng lại mã của chín bài trước.

Lộ trình **Sửa chữa điện thoại cơ bản** gồm 8 bài về cấu tạo, dụng cụ, sao lưu và chẩn đoán, lỗi nguồn/sạc, pin, màn hình/cảm ứng, loa và micrô, vào nước, thay cụm linh kiện và nghiệm thu. Các bài kèm tình huống thực hành và tài liệu tham khảo của nhà sản xuất. Thao tác bên trong máy được học từ tài liệu đúng model và có người hướng dẫn.

Khi nâng cấp từ v5.8, dữ liệu tiến độ của 16 bài cũ được giữ nguyên. Quản trị viên có thể bổ sung ảnh, video cho cả tám bài mới.

## Hình ảnh và video

- **Cộng đồng** — khi viết bài hoặc đặt câu hỏi, chọn ảnh và video trong biểu mẫu. Có thể xem trước, tải lên và phát video trong bài. Tác giả mở **Chỉnh sửa** để thay hoặc bỏ tệp đính kèm.
- **Học tập** — đăng nhập bằng tài khoản quản trị, mở một bài học, chọn **Quản lý hình ảnh & video** và **Lưu nội dung bài học**. Mọi thành viên đăng nhập đều xem được tệp đã lưu.
- Mỗi bài nhận tối đa một ảnh PNG/JPEG/WebP (2 MB) và một video MP4/WebM (20 MB). Nên dùng MP4 với H.264 để dễ phát trên nhiều thiết bị. Video dài có thể cần nén trước khi tải lên.
- Tệp được lưu trong cơ sở dữ liệu của server riêng. Giới hạn dung lượng của Caddy đã được điều chỉnh. Ảnh và video có trong bản sao lưu SQLite, kể cả các tệp cũ đã bỏ khỏi bài. Giữ volume hiện tại và sao lưu theo bước 5 khi nâng cấp từ v5.3.

## Đăng nhập và đăng ký

Trang đăng nhập dùng màu tím, logo và phông chữ Be Vietnam Pro của TECHHUB VN. Chọn **Đăng ký** để chuyển sang biểu mẫu tạo tài khoản bằng mã mời. Người dùng tự chọn mật khẩu tối thiểu 12 ký tự, sau đó đăng nhập với tài khoản mới. Mã mời chỉ dùng một lần và chỉ tạo tài khoản thành viên.

Mỗi lần quản trị viên muốn mời một người mới, chạy lệnh sau trên VPS trong thư mục có compose.yaml:

```bash
sudo docker compose exec app node deployment/accounts.mjs invite 7
```

Lệnh in mã mời dùng trong 7 ngày. Có thể chọn thời hạn từ 1 đến 30 ngày. Cung cấp mã và địa chỉ website riêng cho người được mời.

Khi nâng cấp từ v5.4, giữ volume dữ liệu theo bước 5. Tài khoản và mật khẩu hiện có vẫn dùng được. Tính năng cấp tài khoản và đặt lại mật khẩu bằng dòng lệnh ở bước 4 vẫn có sẵn.

## AI tra cứu và bản tin công nghệ

Tại **Tìm kiếm**, nhập câu hỏi hoặc từ khóa tiếng Việt để tìm bài viết, sản phẩm, doanh nghiệp và lộ trình học trong TECHHUB VN. Bấm **Tra cứu câu hỏi này với AI** để tổng hợp thông tin từ Internet. Có thể đặt câu hỏi dài hơn ở **Trợ lý công nghệ**. Kết quả AI hiển thị nguồn có thể bấm mở.

Trong **Tin công nghệ**, AI tự tổng hợp các sự kiện có nguồn trong 7 ngày gần nhất vào **07:00 và 19:00 hằng ngày (giờ Việt Nam, UTC+7)**. Hệ thống chạy ngay trên server, kể cả khi không có người mở website. Mỗi kỳ chỉ gửi tối đa một yêu cầu tổng hợp tới OpenAI. Bản tin đã lưu được dùng chung cho tất cả thành viên. Trang hiển thị thời gian cập nhật và lịch tiếp theo. Không còn nút cập nhật thủ công.

Server cần đang chạy và API hoạt động tại thời điểm cập nhật. Nếu server tắt trong phút đã định, hoặc API lỗi/hết giới hạn lượt gọi, bản tin cũ vẫn hiển thị và hệ thống chờ kỳ tiếp theo. Tính năng tra cứu AI trong mục Tìm kiếm và Trợ lý công nghệ vẫn hoạt động theo yêu cầu của người dùng.

### Kích hoạt OpenAI API trên VPS

1. Tạo khóa API trong [OpenAI Platform](https://platform.openai.com/api-keys) và thiết lập thanh toán API nếu cần. [ChatGPT và API tính phí riêng](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).
2. Vào thư mục có compose.yaml trên VPS. Mở tệp .env hiện có bằng `nano .env` và thêm ba dòng (thay chỗ giữ chỗ bằng khóa thật):

```dotenv
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-6-luna
AI_DAILY_LIMIT=100
```

3. Lưu tệp và chạy:

```bash
chmod 600 .env
sudo docker compose up -d --build
sudo docker compose ps
```

4. Đăng nhập website, mở **Trợ lý công nghệ**, đặt một câu hỏi công nghệ và kiểm tra liên kết nguồn. Mở **Tin công nghệ** để xem lịch 07:00 và 19:00. Bản tin sẽ xuất hiện khi kỳ cập nhật tự động đầu tiên thành công.

Model mặc định hỗ trợ công cụ web search trong [Responses API](https://developers.openai.com/api/docs/guides/tools-web-search). Có thể đặt OPENAI_MODEL theo model hỗ trợ web search mà tài khoản API của bạn được cấp quyền sử dụng. Khóa API chỉ nằm trên server. Khi chưa có khóa, website vẫn tìm kiếm nội bộ và học tập bình thường.

Có giới hạn 3 lượt gọi/phút và 10 lượt/24 giờ cho mỗi thành viên, 100 lượt/24 giờ dùng chung mặc định, tính cả hai kỳ bản tin. AI_DAILY_LIMIT chỉnh giới hạn dùng chung; số lượt gọi đã gửi vẫn được tính nếu dịch vụ trả lỗi. Giới hạn lượt gọi không phải mức trần tiền thanh toán. Chỉ câu hỏi được người dùng chủ động gửi và yêu cầu bản tin chung được chuyển tới OpenAI, không tự gửi dữ liệu bài viết, đơn hàng hoặc tài khoản. Yêu cầu xử lý AI dùng store=false. Khi nâng cấp từ v5.6, tiếp tục dùng volume dữ liệu hiện có. Các bản tin đã lưu vẫn được giữ.

## Danh mục sản phẩm

Từ v5.8, ứng dụng đã bỏ các sản phẩm và đánh giá minh họa đi kèm. Mục **Sản phẩm nổi bật** chỉ hiển thị sản phẩm đã đăng trên server. Khi danh mục trống, website hiển thị thông báo chờ bổ sung.

Để đăng sản phẩm, vào **Doanh nghiệp → Đăng ký người bán**. Quản trị viên xét duyệt hồ sơ trong mục Quản trị. Tài khoản đã được duyệt có thể vào **Sản phẩm → Đăng sản phẩm**. Sản phẩm mới sẽ xuất hiện tự động tại trang chủ.

Khi nâng cấp từ v5.7, giữ volume hiện tại. Các bài viết, sản phẩm đã đăng và lịch sử đơn trải nghiệm được giữ lại. Các sản phẩm minh họa cũ sẽ không còn trong danh mục hoặc giỏ hàng.

## Bước 1 — Chuẩn bị VPS

- Có quyền SSH vào VPS Linux. Hướng dẫn cài Docker bên dưới dành cho Ubuntu 24.04. VPS cần truy cập Internet để tải image Docker và gói npm.
- Để chạy qua HTTPS, trỏ bản ghi DNS **A** của tên miền hoặc tên miền con về IPv4 của VPS. Chỉ đặt **AAAA** nếu VPS thực sự phục vụ được qua IPv6.
- Cho phép kết nối đến VPS trên TCP **80** và **443** ở firewall của nhà cung cấp. Nếu VPS đã có firewall hệ điều hành, cho phép hai cổng này ở đó nữa. Cổng SSH cần tiếp tục truy cập được. Cổng ứng dụng 3000 nằm trong mạng Docker.
- Nếu bạn chưa có tên miền, dùng phần [Thử qua đường hầm SSH](#thử-qua-đường-hầm-ssh-khi-chưa-có-tên-miền).

Caddy dùng tên miền và DNS hợp lệ để cấp chứng chỉ HTTPS. Xem [yêu cầu HTTPS của Caddy](https://caddyserver.com/docs/automatic-https#overview).

### Cài Docker nếu VPS chưa có

Trên VPS Ubuntu, kiểm tra trước:

```bash
sudo docker version
sudo docker compose version
```

Nếu hai lệnh chạy được, chuyển sang bước 2. Trên Ubuntu mới chưa cài Docker, thêm kho chính thức rồi cài:

```bash
sudo apt update
sudo apt install -y ca-certificates curl unzip
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

cat <<SOURCES | sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
SOURCES

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker compose version
```

Với hệ điều hành khác hoặc máy đã có một bản Docker từ kho khác, dùng [hướng dẫn Docker Engine](https://docs.docker.com/engine/install/) phù hợp với hệ điều hành.

## Bước 2 — Tải và giải nén

Chạy lệnh sau từ thư mục gốc của kho `du_an_5.0` để đóng gói phiên bản hiện tại:

```bash
git archive --format=zip --output=TECHHUB-VN-v5.10.0-Server.zip HEAD TECHHUB-VN-v5.10-Server
```

Đổi `USER` và `IP_VPS` thành tài khoản SSH và địa chỉ VPS của bạn.

```bash
scp TECHHUB-VN-v5.10.0-Server.zip USER@IP_VPS:~/
ssh USER@IP_VPS
```

Sau khi SSH vào VPS:

```bash
sudo apt install -y unzip
unzip ~/TECHHUB-VN-v5.10.0-Server.zip -d ~/
cd ~/TECHHUB-VN-v5.10-Server
nano .env
```

Trong `.env`, đặt `SITE_DOMAIN` bằng tên miền thật, dạng `techhub.example.com`. Nhập tên miền thuần, không kèm giao thức hay dấu gạch cuối. Lưu trong Nano bằng **Ctrl+O**, **Enter**, rồi **Ctrl+X**.

## Bước 3 — Build và chạy

Chạy trong thư mục có `compose.yaml`:

```bash
sudo docker compose config --quiet
sudo docker compose up -d --build
sudo docker compose ps
```

Cột trạng thái của `app` cần báo **healthy**. Để xem log khởi động:

```bash
sudo docker compose logs --tail=100 app proxy
```

Tiếp theo, thử thay tên miền vào hai lệnh:

```bash
curl -fsS https://techhub.example.com/api/health
curl -I https://techhub.example.com/
```

Lệnh đầu trả `{"status":"ok"}`. Lệnh sau chuyển tới `/sign-in` khi chưa đăng nhập. Truy cập `https://techhub.example.com` trên trình duyệt sau khi tạo tài khoản ở bước 4.

## Bước 4 — Cấp tài khoản quản trị và đăng nhập

Email quản trị được dành riêng: **dvn122008@gmail.com**. Tài khoản chỉ được cấp bởi người vận hành server, không thể tự đăng ký qua mã mời. Đăng nhập bằng mật khẩu riêng của TECHHUB VN (không phải mật khẩu Gmail).

```bash
sudo docker compose exec app node deployment/accounts.mjs owner
```

Lần đầu, lệnh tạo tài khoản với vai trò `admin` và in một mật khẩu ngẫu nhiên. Chạy lại không đổi mật khẩu của tài khoản quản trị đã tồn tại. Các tài khoản cũ và vai trò hiện tại vẫn được giữ. Lưu mật khẩu vào trình quản lý mật khẩu rồi dùng email `dvn122008@gmail.com` và mật khẩu đó để đăng nhập. Để mời người thử, tạo cho họ một tài khoản riêng:

```bash
sudo docker compose exec app node deployment/accounts.mjs create thanhvien1 "Thành viên 1" member
```

Nếu quên mật khẩu, lệnh dưới tạo mật khẩu mới và kết thúc các phiên trước của tài khoản:

```bash
sudo docker compose exec app node deployment/accounts.mjs reset dvn122008@gmail.com
```

Kiểm tra bằng hai tài khoản. Tài khoản quản trị đăng một bài thử tại **Cộng đồng → Viết bài**. Tài khoản thành viên mở bài và bình luận. Tài khoản quản trị mở chuông, bấm vào thông báo rồi trả lời trực tiếp bình luận đó. Tài khoản thành viên mở chuông để kiểm tra thông báo trả lời.

## Bước 5 — Sao lưu và nâng cấp

Dữ liệu ứng dụng và tài khoản nằm trong volume Docker `techhub-vn_app-data`. Caddy lưu chứng chỉ trong volume riêng. Tạo bản sao SQLite trước mỗi đợt cập nhật:

```bash
mkdir -p -m 700 backups
sudo docker compose exec -T app node --input-type=module -e "import {DatabaseSync,backup} from 'node:sqlite';const db=new DatabaseSync('/app/data/techhub.sqlite',{readOnly:true});await backup(db,'/tmp/techhub-backup.sqlite');db.close()"
backup_file="backups/techhub-$(date +%Y%m%d-%H%M%S).sqlite"
sudo docker compose cp app:/tmp/techhub-backup.sqlite "$backup_file"
sudo chmod 600 "$backup_file"
sudo docker compose exec -T app rm /tmp/techhub-backup.sqlite
```

Giữ bản sao ở nơi bạn quản lý. File chứa cả tài khoản, phiên đăng nhập, ảnh và dữ liệu do thành viên nhập. Khi nâng cấp, giữ `.env` và tên dự án `techhub-vn`, cập nhật mã nguồn, rồi chạy lại `sudo docker compose up -d --build`. Kiểm tra `/api/health` và một bài đã đăng. Dùng `sudo docker compose stop` để dừng nếu cần. Lệnh `docker compose down -v` xóa cả volume dữ liệu.

## Thử qua đường hầm SSH khi chưa có tên miền

Đây là cách mở website riêng cho máy của bạn trước khi thiết lập DNS. Từ thư mục mã nguồn **trên VPS**:

```bash
sudo docker build -t techhub-vn:v5.10.0 .
sudo docker run -d --name techhub-vn-test \
  -p 127.0.0.1:3000:3000 \
  -e TECHHUB_ORIGIN=http://localhost:3000 \
  -v techhub-vn-test-data:/app/data \
  techhub-vn:v5.10.0
sudo docker exec techhub-vn-test node deployment/accounts.mjs owner
```

Ở một Terminal khác **trên máy bạn**:

```bash
ssh -N -L 3000:127.0.0.1:3000 USER@IP_VPS
```

Giữ cửa sổ SSH này mở và vào `http://localhost:3000`. Bản thử dùng volume riêng. Có thể dừng container thử bằng `sudo docker stop techhub-vn-test` trên VPS.

## Xử lý lỗi thường gặp

| Dấu hiệu | Kiểm tra |
|---|---|
| Chưa cấp được HTTPS | Kiểm tra DNS trỏ đúng VPS, cổng TCP 80 và 443 mở, rồi xem `sudo docker compose logs --tail=100 proxy`. |
| Cổng 80 hoặc 443 báo đã được sử dụng | Chạy `sudo ss -ltnp '( sport = :80 or sport = :443 )'` để xác định dịch vụ đang giữ cổng. Nếu VPS đang phục vụ website khác, cấu hình reverse proxy hiện có hoặc chọn VPS khác. |
| App không đạt trạng thái healthy | Chạy `sudo docker compose logs --tail=100 app`. Kiểm tra .env và dung lượng đĩa bằng `df -h`. |
| Đăng nhập báo nguồn không hợp lệ | Mở bằng đúng tên miền HTTPS đã đặt trong `.env`. Với bản thử qua SSH, dùng chính xác `http://localhost:3000`. |
| Build báo thiếu bộ nhớ hoặc npm mất kết nối | Đọc lỗi cuối của `sudo docker compose build app`. Kiểm tra RAM và kết nối từ VPS tới kho npm trước khi thử lại. |

Mã nguồn ứng dụng nằm trong `app/` và `lib/`. Phần tài khoản và lưu trữ của bản server riêng nằm trong `deployment/`. Tệp `package-lock.json` khóa các phiên bản phụ thuộc để cài lại bằng `npm ci`. Có thể chạy bộ kiểm thử nghiệp vụ bằng `npm test` sau khi cài các gói trên Node.js 24. Cách build standalone theo [tài liệu Next.js](https://nextjs.org/docs/app/getting-started/deploying#docker).
