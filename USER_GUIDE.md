# Hướng Dẫn Sử Dụng Hệ Thống Rice ERP v1.2

Chào mừng bạn đến với hệ thống quản trị và phân phối gạo thông minh. Tài liệu này cung cấp hướng dẫn chi tiết cho từng vai trò trong hệ sinh thái.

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
*Chúc bạn có trải nghiệm tuyệt vời cùng Rice ERP!*
