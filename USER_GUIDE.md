# Hướng Dẫn Sử Dụng Hệ Thống Rice ERP v1.2

Chào mừng bạn đến với hệ thống quản trị và phân phối gạo thông minh. Tài liệu này cung cấp hướng dẫn chi tiết cho từng vai trò trong hệ sinh thái.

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

Rice ERP là nền tảng quản lý chuỗi cung ứng gạo kết hợp mô hình tiếp thị liên kết (Affiliate MLM) 3 cấp.
- **Admin**: Quản trị toàn hệ thống.
- **Agency (Đại lý)**: Quản lý kho địa phương và vận chuyển.
- **Partner (Đối tác)**: Phát triển mạng lưới bán hàng.
- **Customer (Khách hàng)**: Người mua sắm trực tiếp.

---

## 2. Hướng Dẫn Cho Quản Trị Viên (ADMIN)

### 2.1 Quản lý Sản phẩm & POS
- **Thêm sản phẩm**: Truy cập `Inventory` -> `Products`. Hình ảnh gạo có thể được tạo bằng AI để đảm bảo tính thẩm mỹ cao.
- **POS (Bán lẻ)**: Sử dụng trang [Bán hàng tại quầy](file:///src/app/(admin)/pos/page.tsx) để tạo đơn nhanh cho khách vãng lai.

### 2.2 Quản trị Tài chính & Thuế
- **Duyệt Payout**: Tại mục `Finance` -> `Payouts`, Admin duyệt yêu cầu rút tiền của Partner. Tiền sẽ được trừ vào số dư (`balance`) của họ.
- **Quản lý Thuế (PIT)**: Hệ thống tự động khấu trừ 10% thuế TNCN cho các khoản chi trả trên 2,000,000đ. Admin theo dõi quỹ thuế tại trang [Thuế](file:///src/app/(admin)/finance/tax/page.tsx).

### 2.3 Quản lý Thành viên & Mạng lưới (CTV & Đại lý)
- **Duyệt Định danh (KYC)**: Admin quản lý danh sách người dùng mới đăng ký tại trang [Duyệt KYC](file:///src/app/(admin)/admin/kyc/page.tsx). Tại đây, Admin có thể:
    - Kiểm tra tính xác thực của CCCD/Mã số thuế.
    - Phê duyệt và chỉ định vai trò cụ thể: **Partner (CTV)** hoặc **Agency (Đại lý)**.
- **Quản lý Đại lý & Công nợ**: Tại trang [Agencies](file:///src/app/(admin)/admin/agencies/page.tsx), Admin kiểm soát:
    - Hạn mức tín dụng mua hàng nợ.
    - Theo dõi tổng nợ hiện tại của từng đại lý để ra quyết định cấp hàng.
- **Giám sát Mạng lưới**: Admin có quyền xem sơ đồ cây toàn hệ thống để phát hiện các nhánh kinh doanh bất thường.

### 2.4 Cấu hình Hệ thống
- Truy cập [Cài đặt](file:///src/app/(admin)/settings/page.tsx) để điều chỉnh:
    - % Hoa hồng F1, F2, F3.
    - Hạn mức rút tiền tối thiểu.
    - Bật/Tắt chế độ bảo trì.

---

## 3. Hướng Dẫn Cho Đối Tác (PARTNER)

### 3.1 Phát triển Mạng lưới & Hồ sơ Tài chính
- **Mã giới thiệu**: Lấy mã cá nhân tại trang [Tài khoản](file:///src/app/(auth)/account/page.tsx). Chia sẻ link này để tuyển dụng F1.
- **Cài đặt Ngân hàng**: Partners và Đại lý bắt buộc phải cập nhật **Số tài khoản ngân hàng** và **Căn cước công dân (KYC)** tại mục cài đặt tài khoản để có thể nhận hoa hồng/payout.
- **Sơ đồ cây (Network Tree)**: Xem cấu trúc đội nhóm 3 cấp tại [Mạng lưới](file:///src/app/(partner)/network/page.tsx) để theo dõi hiệu quả kinh doanh của từng nhánh.

### 3.2 Thu nhập & Marketing
- **Hoa hồng**: Tự động ghi nhận khi đơn hàng của downline được thanh toán. Sau khi đơn hàng hoàn thành, hoa hồng chuyển từ `Pending` sang `Available`.
- **Creative Hub**: Sử dụng các tài nguyên hình ảnh và nội dung có sẵn tại trang [Creative Hub](file:///src/app/(partner)/creative/page.tsx) để đăng bài mạng xã hội.

---

## 4. Hướng Dẫn Cho Đại Lý (AGENCY)

### 4.1 Quản lý Kho (Inventory)
- **Nhập hàng (Batching)**: Mỗi lô hàng nhập về phải có `Batch Code` và `Expiry Date`. Hệ thống sử dụng quy tắc **FEFO** (Hàng hết hạn trước xuất trước).
- **Hạn mức Tín dụng (Credit)**: Đại lý có thể mua nợ từ kho tổng. Admin sẽ thiết lập `Credit Limit`. Nếu vượt hạn mức, đại lý không thể nhập thêm hàng.

### 4.2 Xử lý Đơn hàng & Logistics
- Khi có đơn hàng trong khu vực, đại lý vào mục `Shipments`.
- Quy trình: `PROCESSING` (Chuẩn bị hàng) -> `SHIPPING` (Đang giao) -> `COMPLETED` (Giao thành công).

### 4.3 Quản lý Cộng tác viên (CTV) của Đại lý
- **Tuyển dụng**: Đại lý sử dụng Mã giới thiệu (tại trang Tài khoản) để mời CTV tham gia mạng lưới của mình.
- **Quản lý Đội nhóm**: Các CTV đăng ký qua link của đại lý sẽ tự động nằm trong nhánh F1 của đại lý đó.
- **Theo dõi Hiệu quả**: Đại lý xem danh sách và năng suất bán hàng của các CTV cấp dưới tại trang [Mạng lưới](file:///src/app/(partner)/network/page.tsx) (Giao diện này dùng chung cho cả Đại lý và Partner có downline).

---

## 5. Hướng Dẫn Cho Khách Hàng (CUSTOMER)

### 5.1 Mua hàng & Thanh toán
- **Thanh toán VietQR**: Tại trang Checkout, chọn thanh toán qua Ngân hàng. Quét mã QR code tự động sinh ra. Hệ thống sẽ **tự động xác nhận sau 2-5 giây** nhờ Webhook.
- **Hủy đơn**: Khách hàng có thể hủy đơn tại lịch sử mua hàng nếu đơn chưa được thanh toán hoặc đại lý chưa xử lý.

### 5.2 Trợ lý Gemini & Dự báo Refill AI
- Sử dụng widget chat ở góc màn hình để:
    - Hỏi về tính chất các loại gạo.
    - **Dự báo Refill AI**: Hệ thống tự động phân tích cân nặng và ngày mua của các đơn hàng trước để nhắc bạn: "Gia đình bạn sắp hết Gạo ST25, hãy đặt thêm để nhận ưu đãi!"
- **Thông báo**: Luôn chú ý biểu tượng **Chuông thông báo** để cập nhật trạng thái đơn hàng và hoa hồng mới.

---

## 6. Lưu Ý Kỹ Thuật cho Kỹ Thuật Viên

- **Webhook**: Đảm bảo endpoint `/api/webhooks/vietqr` luôn hoạt động để nhận thông báo thanh toán.
- **Cron Jobs**: Cần thiết lập cron chạy hàng ngày để cập nhật trạng thái `EXPIRED` cho các lô hàng gạo quá hạn.
- **Audit Logs**: Mọi tác động thay đổi giá, duyệt tiền đều được lưu tại bảng `AuditLog` để truy vết.

---

## 7. Xử Lý Sự Cố (Troubleshooting)

Dưới đây là các tình huống thường gặp khi khởi chạy hệ thống và cách xử lý nhanh:

### 7.1 Lỗi trên macOS / Linux
- **Lỗi: "Permission Denied" khi chạy `./run-agri.sh`**
    - *Nguyên nhân*: File chưa có quyền thực thi.
    - *Khắc phục*: Chạy lệnh `chmod +x run-agri.sh` rồi thử lại.
- **Lỗi: "command not found: brew"**
    - *Nguyên nhân*: Máy chưa cài Homebrew.
    - *Khắc phục*: Cài tại [brew.sh](https://brew.sh) hoặc cài Docker thủ công từ trang chủ.

### 7.2 Lỗi trên Windows
- **Lỗi: "Execution of scripts is disabled" trong PowerShell**
    - *Khắc phục*: Mở PowerShell với quyền Admin và chạy: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.
- **Lỗi: Docker cài xong nhưng script vẫn báo không thấy**
    - *Khắc phục*: Hãy khởi động ứng dụng **Docker Desktop** từ Start Menu và đợi icon cá voi ở góc màn hình báo "Running".

### 7.3 Lỗi Chung (Cả Windows & Mac)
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

---
*Chúc bạn có trải nghiệm tuyệt vời cùng Rice ERP!*
