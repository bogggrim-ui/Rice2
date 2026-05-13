# Hướng Dẫn Sử Dụng Hệ Thống Rice ERP / AgriSystem v1.3

Chào mừng bạn đến với hệ thống quản trị và phân phối gạo thông minh. Tài liệu này cung cấp hướng dẫn chi tiết cho từng vai trò trong hệ sinh thái.

**Tham chiếu thêm:** [`rice.md`](rice.md) (kiến trúc & nghiệp vụ), [`DESIGN.md`](DESIGN.md) (token giao diện), [`CONTEXT-MAP.md`](CONTEXT-MAP.md) (domain), [GitHub Issues](https://github.com/bogggrim-ui/Rice2) (theo [`AGENTS.md`](AGENTS.md)).
---

## 0. Hướng Dẫn Cài Đặt & Khởi Chạy (Dành cho Dev/Triển Khai)

Để chạy hệ thống ổn định trên **Windows, Mac hoặc Linux**, vui lòng làm theo các bước sau:

### 0.1 Yêu Cầu Cần Thiết

- **Node.js**: Phiên bản 18 trở lên.
- **Docker & Docker Desktop**: Dùng để chạy Cơ sở dữ liệu (PostgreSQL) cục bộ.

### 0.2 Khởi Chạy "Một-Click" (Khuyên dùng)

Hệ thống đã tích hợp sẵn kịch bản tự động kiểm tra môi trường, cài đặt thư viện và khởi động database.

- **Trên Windows**:
    1. Chuột phải vào file `run-agri.bat` và chọn **Run as Administrator**.
    2. Chờ hệ thống tự động thiết lập (nếu là lần đầu).
- **Trên Mac / Linux**:
    1. Mở Terminal tại thư mục dự án.
    2. Chạy lệnh: `chmod +x run-agri.sh` (chỉ cần làm 1 lần duy nhất).
    3. Chạy lệnh: `./run-agri.sh`

### 0.3 Trường hợp KHÔNG cài được Docker

Nếu máy tính của bạn không thể cài đặt Docker, hãy làm theo các bước sau để dùng Database trên Cloud (Miễn phí):

1. Truy cập [Neon.tech](https://neon.tech) hoặc [Supabase.com](https://supabase.com) để tạo một Database PostgreSQL miễn phí.

2. Lấy đường dẫn kết nối (Connection String), ví dụ: `postgresql://user:password@host/dbname`.
3. Mở file `.env` trong thư mục dự án.
4. Tìm dòng `DATABASE_URL` và `DIRECT_URL`, dán đường dẫn bạn vừa lấy vào đó.
5. Chạy lại file `run-agri` và chọn **Lựa chọn 2 (Bỏ qua Docker)**.

### 0.4 Lưu Ý Sau Khi Chạy Lần Đầu

- Nếu bạn chưa có file `.env`, hệ thống sẽ tự động tạo từ mẫu `.env.example`. Hãy mở file `.env` để điền các mã khóa (API Keys) như Google Client ID, Gemini Key, Firebase... để các tính năng AI và Đăng nhập hoạt động.
- Database mặc định sẽ chạy qua Docker tại: `localhost:5432`.
- Giao diện quản trị pgAdmin (để xem dữ liệu): `http://localhost:5050` (Tài khoản: `admin@agrisystem.local` / `admin123`).

### 0.5 Kiểm Tra Bản Build Production (Local)

Trước khi đẩy code lên môi trường production thật, bạn nên chạy thử "Bản Build" ngay tại máy cá nhân để đảm bảo mọi thứ hoàn thiện (kiểm tra lỗi Type, lỗi Static Generation, v.v.):

- **Trên Windows**: Chạy file `test-local.bat`.
- **Trên Mac / Linux**:
    1. Chạy lệnh: `chmod +x test-local.sh`
    2. Chạy lệnh: `./test-local.sh`

*Lưu ý: Quá trình build có thể mất 1-2 phút tùy vào cấu hình máy.*

---

## 1. Tổng Quan Hệ Thống

Rice ERP / **AgriSystem** là nền tảng quản lý chuỗi cung ứng gạo kết hợp mô hình tiếp thị liên kết (Affiliate MLM) đa cấp.
- **Owner**: Chủ nền tảng — quản trị admin hệ thống, phân tích tổng quan, duyệt xác minh thành viên (`/owner/*`).
- **Admin**: Quản trị vận hành toàn hệ thống (`/admin/*`).
- **Agency (Đại lý)**: Quản lý kho địa phương và vận chuyển (`/agency/*`).
- **Partner (Đối tác / CTV)**: Phát triển mạng lưới bán hàng (`/partner/*`).
- **Customer (Khách hàng)**: Người mua sắm trực tiếp (marketplace, tài khoản công khai `/account` khi đã đăng nhập).

### 1.1 Trang chủ, đăng nhập và nút «Tài khoản»

- Trên **`/`**, nút **«Tài khoản»** chỉ xuất hiện khi server xác nhận **đã có phiên đăng nhập**. Nếu bạn đã **đăng xuất** mà vẫn thấy nút này: thử **tải lại trang** (hoặc tải cứng), hoặc mở trang chủ ở **cửa sổ ẩn danh** để kiểm tra — tránh tab cũ chưa kịp xóa cookie.
- **`/logout`**: đợi vài giây để trang «Đang đăng xuất…» chạy xong; đóng tab quá sớm có thể để lại cookie session.
- **`/account`**: cần đăng nhập; nếu không có session sẽ chuyển về **`/login`**. Lỗi màn hình «Hệ thống gặp sự cố» (Next.js `error.tsx`) là **lỗi kỹ thuật khi tải trang**, không phải màn hình «chưa đăng nhập» — báo admin kèm **mã lỗi (digest)** hiển thị trên UI.
- **Hỗ trợ:** Admin dùng `/admin/support`; các vai trò khác thường dùng **`/help`** (liên kết trên trang tài khoản phụ thuộc role).

> **Đường dẫn trong tài liệu:** dùng dạng `/đường/dẫn` trên cùng domain ứng dụng (ví dụ `https://your-host/...`), không dùng `file:///`.

---

## 2. Hướng Dẫn Cho Quản Trị Viên (ADMIN)

### 2.1 Quản lý Sản phẩm & POS

- **Thêm sản phẩm**: Truy cập `Inventory` -> `Products`. Hình ảnh gạo có thể được tạo bằng AI để đảm bảo tính thẩm mỹ cao.
- **POS (Bán lẻ)**: Sử dụng trang [POS](/admin/pos) để tạo đơn nhanh cho khách vãng lai.

### 2.2 Quản trị Tài chính & Thuế

- **Duyệt Payout**: Tại mục `Finance` -> `Payouts`, Admin duyệt yêu cầu rút tiền của Partner. Tiền sẽ được trừ vào số dư (`balance`) của họ.
- **Quản lý Thuế (PIT)**: Hệ thống tự động khấu trừ 10% thuế TNCN cho các khoản chi trả trên 2,000,000đ. Admin theo dõi quỹ thuế tại trang [Thuế](/admin/finance/tax).

### 2.3 Quản lý Thành viên & Mạng lưới (CTV & Đại lý)

- **Duyệt Định danh (KYC)**: Admin quản lý danh sách người dùng tại [KYC](/admin/kyc). Kiểm tra thông tin định danh (CCCD/MST) và phê duyệt vai trò **Partner** hoặc **Agency** theo quy trình nội bộ.
- **Quản lý Đại lý & Công nợ**: Tại [Agencies](/admin/agencies), kiểm soát hạn mức tín dụng và tổng nợ từng đại lý.
- **Giám sát Mạng lưới**: Xem sơ đồ cây / báo cáo mạng để phát hiện nhánh bất thường (theo module đã bật trên môi trường của bạn).

### 2.4 Cấu hình Hệ thống

- Truy cập [Cài đặt](/admin/settings) để điều chỉnh:
  - % Hoa hồng F1, F2, F3.
  - Hạn mức rút tiền tối thiểu.
  - Bật/Tắt chế độ bảo trì.


---

## 3. Hướng Dẫn Cho Owner (OWNER)

Owner là vai trò **chủ nền tảng** (tách biệt Admin vận hành hàng ngày). Đăng nhập bằng luồng riêng nếu triển khai có bật (ví dụ **`/owner-login`**).

- **Bảng điều khiển:** `/owner` — tổng quan và liên kết nhanh.
- **Quản lý Admin hệ thống:** `/owner/admins` — tạo / khóa tài khoản admin (theo `OwnerService`).
- **Xác minh thành viên:** `/owner/verifications` — duyệt yêu cầu xác minh thành viên (Membership verification).
- **Phân tích:** `/owner/analytics` — báo cáo tổng hợp (nếu được cấu hình trên môi trường).

> Route `/owner/*` yêu cầu role **OWNER** trong session; middleware chuyển hướng nếu không đủ quyền.

---

## 4. Hướng Dẫn Cho Đối Tác (PARTNER)

### 4.1 Phát triển Mạng lưới & Hồ sơ Tài chính

- **Mã giới thiệu**: Lấy mã cá nhân tại [Tài khoản](/account). Chia sẻ link giới thiệu để tuyển F1.
- **Cài đặt Ngân hàng**: Partners và Đại lý bắt buộc phải cập nhật **Số tài khoản ngân hàng** và **Căn cước công dân (KYC)** tại mục cài đặt tài khoản để có thể nhận hoa hồng/payout.
- **Sơ đồ cây (Network Tree)**: Xem cấu trúc đội nhóm tại [Mạng lưới](/network) để theo dõi hiệu quả kinh doanh của từng nhánh.

### 4.2 Thu nhập & Marketing

- **Hoa hồng**: Tự động ghi nhận khi đơn hàng của downline được thanh toán. Sau khi đơn hàng hoàn thành, hoa hồng chuyển từ `Pending` sang `Available`.
- **Creative Hub**: Sử dụng tài nguyên marketing tại [Creative Hub](/creative) để đăng bài mạng xã hội.

---

## 5. Hướng Dẫn Cho Đại Lý (AGENCY)

### 5.1 Quản lý Kho (Inventory)

- **Nhập hàng (Batching)**: Mỗi lô hàng nhập về phải có `Batch Code` và `Expiry Date`. Hệ thống sử dụng quy tắc **FEFO** (Hàng hết hạn trước xuất trước).
- **Hạn mức Tín dụng (Credit)**: Đại lý có thể mua nợ từ kho tổng. Admin sẽ thiết lập `Credit Limit`. Nếu vượt hạn mức, đại lý không thể nhập thêm hàng.

### 5.2 Xử lý Đơn hàng & Logistics

- Khi có đơn hàng trong khu vực, đại lý vào mục `Shipments`.
- Quy trình: `PROCESSING` (Chuẩn bị hàng) -> `SHIPPING` (Đang giao) -> `COMPLETED` (Giao thành công).

### 5.3 Quản lý Cộng tác viên (CTV) của Đại lý

- **Tuyển dụng**: Đại lý sử dụng Mã giới thiệu (tại trang Tài khoản) để mời CTV tham gia mạng lưới của mình.
- **Quản lý Đội nhóm**: Các CTV đăng ký qua link của đại lý sẽ tự động nằm trong nhánh F1 của đại lý đó.
- **Theo dõi Hiệu quả**: Xem danh sách và năng suất tại [Mạng lưới](/network) (dùng chung cho Partner/Agency khi có quyền xem downline).


---

## 6. Hướng Dẫn Cho Khách Hàng (CUSTOMER)

### 6.1 Mua hàng & Thanh toán

- **Thanh toán VietQR**: Tại trang Checkout, chọn thanh toán qua Ngân hàng. Quét mã QR code tự động sinh ra. Hệ thống sẽ **tự động xác nhận sau 2-5 giây** nhờ Webhook.
- **Hủy đơn**: Khách hàng có thể hủy đơn tại lịch sử mua hàng nếu đơn chưa được thanh toán hoặc đại lý chưa xử lý.

### 6.2 Trợ lý Gemini & Dự báo Refill AI

- Sử dụng widget chat ở góc màn hình để:
  - Hỏi về tính chất các loại gạo.
  - **Dự báo Refill AI**: Hệ thống tự động phân tích cân nặng và ngày mua của các đơn hàng trước để nhắc bạn: "Gia đình bạn sắp hết Gạo ST25, hãy đặt thêm để nhận ưu đãi!"
- **Thông báo**: Luôn chú ý biểu tượng **Chuông thông báo** để cập nhật trạng thái đơn hàng và hoa hồng mới.


---

## 7. Lưu Ý Kỹ Thuật cho Kỹ Thuật Viên

- **Webhook thanh toán:** `/api/webhooks/vietqr` và (nếu dùng) `/api/payments/webhook` — cấu hình URL công khai và secret trên nhà cung cấp thanh toán.
- **Cron Jobs**: Cần thiết lập cron chạy hàng ngày để cập nhật trạng thái `EXPIRED` cho các lô hàng gạo quá hạn (theo job đã triển khai trong repo).
- **Audit Logs**: Mọi tác động thay đổi giá, duyệt tiền đều được lưu tại bảng `AuditLog` để truy vết.
- **Build production (CLI):** `npm run build` (tương đương quy trình CI); script `test-local.bat` / `test-local.sh` nếu có trong repo.

---

## 8. Xử Lý Sự Cố (Troubleshooting)

Dưới đây là các tình huống thường gặp khi khởi chạy hệ thống và cách xử lý nhanh:

### 8.1 Lỗi trên macOS / Linux

- **Lỗi: "Permission Denied" khi chạy `./run-agri.sh`**
  - *Nguyên nhân*: File chưa có quyền thực thi.
  - *Khắc phục*: Chạy lệnh `chmod +x run-agri.sh` rồi thử lại.
- **Lỗi: "command not found: brew"**
  - *Nguyên nhân*: Máy chưa cài Homebrew.
  - *Khắc phục*: Cài tại [brew.sh](https://brew.sh) hoặc cài Docker thủ công từ trang chủ.

### 8.2 Lỗi trên Windows

- **Lỗi: "Execution of scripts is disabled" trong PowerShell**
    - *Khắc phục*: Mở PowerShell với quyền Admin và chạy: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.
- **Lỗi: Docker cài xong nhưng script vẫn báo không thấy**
    - *Khắc phục*: Hãy khởi động ứng dụng **Docker Desktop** từ Start Menu và đợi icon cá voi ở góc màn hình báo "Running".

### 8.3 Lỗi Chung (Cả Windows & Mac)
- **Lỗi: "Port 3000 (hoặc 5432) is already in use"**
    - *Nguyên nhân*: Có một ứng dụng khác đang chiếm cổng này.
    - *Khắc phục*: 
        - Đóng các cửa sổ Terminal cũ đang chạy app.
        - Đổi cổng trong file `package.json` (phần `next dev -p 3001`) nếu cần.
- **Lỗi: "Prisma Client could not connect to database"**
    - *Nguyên nhân*: Database chưa chạy hoặc `DATABASE_URL` trong `.env` bị sai.
    - *Khắc phục*: 
        - Kiểm tra xem Docker có đang chạy container `agri_system_db` không.
        - Nếu dùng Cloud DB, hãy kiểm tra lại mật khẩu trong URL.
- **Lỗi: Giao diện bị vỡ (Trắng trang hoặc không có CSS)**
    - *Khắc phục*: Chạy lệnh `npm install` để đảm bảo tất cả thư viện đã được cài đặt, sau đó xóa thư mục `.next` và chạy lại.

### 8.4 Trang `/account` — «Không tải được tài khoản» / lỗi kết nối DB

- **Ý nghĩa:** Ứng dụng **không kết nối được PostgreSQL** (`DATABASE_URL` / pool `pg`). Phiên đăng nhập (JWT cookie) có thể vẫn còn nên bạn không được đẩy về `/login` ngay.
- **Người dùng:** bấm **Đăng xuất** trên màn hình lỗi (hoặc mở `/logout`), đợi vài giây, rồi thử `/login` lại. Nếu DB vẫn lỗi, **đăng nhập cũng sẽ lỗi** — cần admin/host sửa cấu hình.
- **Admin / DevOps:**
  - Trên Vercel (hoặc host tương đương): kiểm tra **Environment Variables** — `DATABASE_URL` trỏ đúng instance Postgres đang chạy; với Neon dùng chuỗi **pooled** cho runtime; `DIRECT_URL` (non-pooled) cho migrate nếu có.
  - Bật **SSL** đúng cách (`sslmode=require` trong URL nếu nhà cung cấp yêu cầu).
  - Kiểm tra firewall / allowlist IP (một số DB chỉ cho IP cố định).
  - Xem log runtime (Vercel Functions logs) tìm `P1001`, `ETIMEDOUT`, `ECONNREFUSED`.

### 8.5 Đăng nhập Owner — «Lỗi cấu hình xác thực (Callback)»

- **Nguyên nhân thường gặp:** Auth.js không gọi được callback nội bộ vì thiếu / sai **`AUTH_URL`** so với URL trên trình duyệt (vd production phải là `https://agrisystem.2cmarketing.vn`), hoặc thiếu **`AUTH_SECRET`**, hoặc lỗi trong chuỗi JWT/DB khiến callback vỡ.
- **Khắc phục:** Trên Vercel/host, đặt `AUTH_URL` **đúng origin công khai** (có `https://`), `AUTH_SECRET` khớp build, `DATABASE_URL` kết nối được; redeploy. Bật `AUTH_DEBUG=1` tạm thời để xem log chi tiết.
- **Lưu ý:** Sau khi sửa code, thông báo lỗi trên UI có thể nhắc trực tiếp các biến này.

### 8.6 Trang `/account` hoặc nút «Tài khoản» (khác)

- **Đã đăng xuất mà trang chủ vẫn hiện «Tài khoản»:** tải lại trang (Ctrl+F5), hoặc kiểm tra cửa sổ ẩn danh; xem mục **§1.1** phía trên.
- **`/account` báo «Hệ thống gặp sự cố» (error.tsx):** ghi lại **mã lỗi (digest)** và log server.

---
*Chúc bạn có trải nghiệm tốt cùng Rice ERP / AgriSystem!*
