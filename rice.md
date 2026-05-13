# 🌾 Hệ Thống ERP Quản Lý Kinh Doanh Gạo & Mạng Lưới CTV (PWA + Vercel)

Đây là hệ thống quản trị trung tâm (ERP Mini) toàn diện, được thiết kế đặc biệt cho **Chủ Doanh Nghiệp (Admin)**, **Đại lý (Agency)** và **Cộng tác viên (Partner/CTV)**. Hệ thống đã được triển khai thực tế dưới dạng Progressive Web App (PWA) trên Vercel, cung cấp trải nghiệm mượt mà trên cả mobile và desktop.

## 1. Mục Tiêu Trọng Tâm Của Hệ Thống

Hệ thống giải quyết triệt để 5 bài toán quản trị cốt lõi:
- **Quản lý Kho Gạo (Inventory):** Giám sát tồn kho đa điểm (Admin/Agency) theo thời gian thực, áp dụng FIFO, cảnh báo tồn kho tối thiểu và quản lý lô hàng (Batch Processing).
- **Quản lý Kênh Bán Hàng & CTV (MLM):** Cây hệ thống đa tầng với cơ chế hoa hồng chênh lệch (Gap Commission), Affiliate Tracking vĩnh viễn (Lifetime Binding).
- **Quản lý Chính Sách Linh Hoạt:** Thiết lập bảng giá, % hoa hồng, chương trình thưởng và khuyến mãi (Subscription/Loyalty) tập trung.
- **Quản lý Dòng Tiền & Thuế:** Bút toán đối ứng (Double-entry), đối soát ví hoa hồng tự động, và hỗ trợ khấu trừ thuế TNCN/GTGT chuyên nghiệp.
- **Trợ lý AI (AI-Powered):** Tích hợp Gemini AI để phân tích dữ liệu, dự báo nhu cầu và hỗ trợ quyết định quản trị ngay trên dashboard.

## 2. Kiến Trúc Công Nghệ Hiện Tại (Live Stack)

> [!IMPORTANT]
> Stack **đang khóa trong repo** (tham chiếu `package.json`):
> - **Framework:** **Next.js 15** (App Router) & **React 19**.
> - **Cơ sở dữ liệu:** **PostgreSQL** với **Prisma 6** (client generate trong build). Có sẵn adapter Neon/pg cho triển khai serverless; **Redis/Upstash** chỉ xuất hiện ở mức *placeholder* trong middleware (rate limit), chưa phải dependency bắt buộc của toàn app.
> - **Trí tuệ nhân tạo:** **Google Gemini API** (`@google/generative-ai`) cho AI Assistant / phân tích (khi cấu hình API key).
> - **Xác thực:** **Auth.js v5** (`next-auth` beta): **JWT session** + **Credentials** (email/SĐT + mật khẩu). Cấu hình OAuth bổ sung có thể thêm qua `auth.config` / providers — không ghi nhận cố định Google/Zalo/Apple trong code nền nếu chưa bật.
> - **Thanh toán:** Luồng **VietQR** / webhook (ví dụ `src/app/api/webhooks/vietqr`, `src/app/api/payments/webhook`) — tích hợp cụ thể phụ thuộc biến môi trường và nhà cung cấp.
> - **Hạ tầng:** Thường **Node** (Vercel hoặc host tương đương); **middleware** Edge cho vài nhóm route (admin/owner/agency/partner).

### 2.1. Tài liệu đồng bộ trong repo

| Tài liệu | Nội dung |
| :--- | :--- |
| [`DESIGN.md`](DESIGN.md) | Token CSS, theme portal, badge, biến `globals.css` / `owner.css`. |
| [`USER_GUIDE.md`](USER_GUIDE.md) | Thao tác theo vai trò, cài đặt, xử lý sự cố thường gặp. |
| [`CONTEXT-MAP.md`](CONTEXT-MAP.md) | Chỉ dẫn `CONTEXT.md`, ADR, Prisma context. |
| [`AGENTS.md`](AGENTS.md) | Issue tracker GitHub, nhãn triage. |

**Tên sản phẩm UI:** codebase dùng nhãn **AgriSystem** / Rice ERP tùy ngữ cảnh; domain vận hành có thể triển khai trên hostname riêng (ví dụ staging/production).

## 3. Các Phân Hệ Cốt Lõi (Implemented Modules)

### Phân hệ 0: Owner (chủ nền tảng)

- **Khu vực route:** `/owner/*` (layout riêng, sidebar Owner), xác thực role **`OWNER`**.
- **Ví dụ chức năng:** quản trị admin hệ thống (`/owner/admins`), analytics tổng quan, luồng xác minh thành viên (`/owner/verifications`) — chi tiết theo từng PR triển khai.

### Phân hệ 1: Admin Command Center
- **Dashboard Tổng Lực:** Biểu đồ tài chính (Recharts), bản đồ nhiệt (Heatmap) doanh số khu vực.
- **Network Management:** Sơ đồ cây hệ thống (MLM Tree) tương tác, quản lý cấp bậc và duyệt e-KYC.
- **Inventory Control:** Quản lý kho tổng, điều phối thông minh (Smart Routing) dựa trên tọa độ GPS.
- **Risk Center:** Phát hiện rủi ro (gian lận đơn hàng, phá giá) bằng AI.

### Phân hệ 2: Agency & Fulfillment (POS)
- **POS Dashboard:** Giao diện bán lẻ tại quầy cho đại lý, tích hợp in vận đơn.
- **Local Warehouse:** Quản lý xuất/nhập/tồn tại kho đại lý, theo dõi tuổi nợ (Debt Aging) và hạn mức tín dụng (Credit Limit).
- **Fulfillment Engine:** Nhận đơn từ hệ thống Affiliate, xác nhận đóng gói và kết nối vận chuyển.

### Phân hệ 3: Partner Workspace (CTV/KOL)
- **Wallet & Payout:** Ví hoa hồng Real-time, quản lý rút tiền tự động sau khi khấu trừ thuế.
- **Affiliate & Creative Hub:** Lấy link Affiliate, kho tài liệu Marketing (Creative Assets) và ảnh QR cá nhân hóa.
- **Academy (E-Learning):** Hệ thống khóa học, bài kiểm tra (Quiz) và huy hiệu (Badge) nâng cao năng lực.
- **Shoppable Video:** Tích hợp video ngắn để bán hàng trực tiếp (Video Commerce).

### Phân hệ 4: Customer Store & Subscriptions
- **Smart Storefront:** Giao diện mua hàng tối ưu chuyển đổi, gợi ý sản phẩm theo AI.
- **Rice Subscription:** Đăng ký mua gạo định kỳ, tự động tạo đơn và nhắc lịch giao.
- **Loyalty Program:** Tích điểm đổi quà (Loyalty Points) và theo dõi chu kỳ tái mua.

## 4. Chi Tiết Kỹ Thuật (Technical Implementation)

### 4.1. Máy trạng thái Kho (Inventory State Machine)
Hệ thống sử dụng cơ chế khóa dòng và trạng thái để đảm bảo tính nhất quán:
- **Trạng thái (Inventory States):** 
    - `AVAILABLE`: Sẵn sàng bán.
    - `RESERVED`: Đã vào giỏ hàng hoặc đang chờ thanh toán (Hold thời gian thực).
    - `SOLD`: Đã xuất kho.
    - `DAMAGED/EXPIRED`: Hàng lỗi/hết hạn.
- **Xử lý Race Condition:** Sử dụng Prisma Transaction kết hợp với Optimistic Locking để đảm bảo không xảy ra tình trạng "Over-sell".

### 4.2. Cây hệ thống MLM & Hoa hồng
Hệ thống hỗ trợ phân cấp đa tầng với thuật toán tối ưu:
- **Cơ chế Duyệt cây:** Sử dụng In-memory tree building cho tốc độ phản hồi nhanh. Hỗ trợ Recursive CTE cho quy mô lớn.
- **Logic Gap Commission (Hoa hồng chênh lệch):** 
    - `Commission = (Rate_Upline - Rate_Downline) * Net_Revenue`.
    - Hoa hồng được tính toán ngay khi đơn hàng chuyển sang trạng thái `PAID` và giải phóng về ví khả dụng khi `COMPLETED`.

### 4.3. Quy trình e-KYC & Định danh
- **Tự động hóa:** Tích hợp AI OCR để trích xuất thông tin từ CCCD/CMND.
- **Phê duyệt:** Luồng phê duyệt 3 bước (User Upload -> AI Verify -> Admin Approve).
- **Tuân thủ:** Dữ liệu nhạy cảm được mã hóa AES-256-GCM.

### 4.4. Smart Routing & Logistics
- **Geocoding:** Sử dụng OpenStreetMap (OSM) để xác định tọa độ khách hàng và đại lý.
- **Smart Routing:** Tự động điều hướng đơn hàng cho Kho/Đại lý gần nhất để tối ưu phí vận chuyển và thời gian giao hàng.

## 5. Các Tính Năng Cao Cấp (Premium Features)

- **AI-Assistant System:** Truy vấn dữ liệu bằng ngôn ngữ tự nhiên qua Gemini 1.5. Hỗ trợ dự báo doanh thu và phân tích hành vi khách hàng.
- **Creative Hub CMS:** Quản lý tập trung tài liệu Marketing. CTV có thể sao chép nội dung kèm link Affiliate cá nhân chỉ với 1-click.
- **Academy System:** Nền tảng học tập nội bộ với tính năng cấp chứng chỉ số (Badge) để mở khóa các quyền lợi bán hàng cao cấp.
- **Shoppable Video:** Trải nghiệm mua sắm qua video ngắn (Short-form commerce) tương tự TikTok Shop.
- **Multi-channel Notifications:** Thông báo đồng bộ qua App Push, Zalo ZNS và Email.

## 6. Quản trị Tài Chính & Tuân Thủ (Financial & Compliance)

### 6.1. Chính sách Thuế
- **Khấu trừ TNCN (10%):** Tự động khấu trừ tại nguồn cho các khoản chi trả hoa hồng đạt ngưỡng quy định.
- **Báo cáo Thuế:** Xuất dữ liệu chứng từ quyết toán thuế TNCN tự động hàng năm.

### 6.2. Hạn mức Tín dụng (Credit Management)
- **Agency Credit:** Mỗi đại lý được thiết lập một `Credit Limit` (Hạn mức nợ).
- **Auto-lock:** Hệ thống tự động khóa tính năng xuất kho nếu công nợ vượt hạn mức hoặc quá hạn thanh toán.

### 6.3. Chỉ số Tài chính (Financial Settings)

| Chỉ số | Giá trị | Ghi chú |
| :--- | :---: | :--- |
| **Max Commission Limit** | 25% | Tổng hoa hồng tối đa cho một đơn hàng |
| **Min Withdrawal** | 100.000 VNĐ | Hạn mức rút tiền tối thiểu |
| **Tax Rate (TNCN)** | 10% | Theo quy định pháp luật Việt Nam |
| **Payment Fee** | 1.5% - 2.0% | Tùy phương thức ZaloPay/VietQR |

## 7. Giao diện & Trải nghiệm (UI/UX Blueprint)

- **Design Language:** Glassmorphism trên nền sáng (marketplace, account) và shell tối cho Agency/Partner; chi tiết token trong [`DESIGN.md`](DESIGN.md).
- **Typography (runtime):** **Inter** & **Manrope** (import trong `globals.css`); các tài liệu thiết kế “Luminous Agronomy” có thể dùng **Be Vietnam Pro** làm hướng editorial — khi đồng bộ font, ưu tiên quyết định trong `DESIGN.md` + `globals.css`.
- **Gamification:** Thanh tiến trình thăng hạng CTV, hiệu ứng Confetti khi chốt đơn thành công.
- **Responsive:** Hoạt động hoàn hảo dưới dạng PWA (Installable) trên mọi thiết bị.

## 8. Cấu trúc Thực thể (ERD Summary)

```mermaid
erDiagram
    User ||--o{ Order : "affiliate"
    User ||--o{ Commission : "earns"
    User ||--o{ User : "upline/downline"
    User ||--o{ Verification : "e-KYC"
    Agency ||--o{ Warehouse : "owns"
    Warehouse ||--o{ Inventory : "contains"
    Product ||--o{ Inventory : "stocked_as"
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ Commission : "triggers"
    Order }o--|| Agency : "fulfilled_by"
    User ||--o{ CourseEnrollment : "learns"
    Course ||--o{ Lesson : "contains"
    Lesson ||--o{ Quiz : "evaluates"
```

---

## 9. Định Hướng Kiến Trúc Phát Triển (Clean Architecture)

Để đảm bảo hệ thống Rice ERP có thể mở rộng tính năng và duy trì bền vững trong tương lai, source code ứng dụng bắt buộc phải tuân thủ chuẩn **Clean Architecture** (Kiến trúc Sạch). Việc tách biệt rõ ràng giữa Business Logic (nghiệp vụ cốt lõi) và Infrastructure (Database, UI Framework như Next.js) giúp mã nguồn dễ dàng unit test và bảo trì.

### Cấu trúc Thư Mục (thực tế trong repo)

```text
src/
├── app/                    # Next.js App Router: pages, layouts, route groups (auth), (admin), (agency), (partner), (owner), …
├── application/            # Use cases & services đăng ký qua registry (Order, Commission, Owner, Analytics, …)
├── domain/                 # Entities, validation, domain types
├── infrastructure/         # Auth, database client, repositories, tích hợp ngoài (AI, email, VietQR, …)
├── components/             # UI tái sử dụng
└── app/actions/            # Server Actions gọi vào application layer
```

### Nguyên tắc Tuân thủ (hướng tới):

- Ưu tiên gọi **services / use cases** từ Server Actions thay vì nhồi logic nặng trực tiếp trong page — tuy nhiên một số page vẫn có thể dùng Prisma trực tiếp cho thao tác đơn giản; khi refactor nên gom về lớp application/repository.
- Giữ **Auth.js** và **cookie session token** đồng bộ giữa `auth.config` (middleware Edge) và `auth.ts` (full providers).

---

## 10. Tiêu Chuẩn Dữ Liệu & Giao Dịch (ACID Compliance)

Đối với hệ thống ERP & MLM, thất thoát dòng tiền (Balance lệch) hay xuất vượt quá kiểm kê (Over-sell inventory) là thảm họa. Tất cả các luồng Database phải tuân thủ nguyên tắc **ACID**.

### 10.1. Atomicity (Tính Nguyên tử) & C - Consistency (Tính Nhất Quán)
> Mọi thay đổi về ví tiền và hoa hồng phải được coi là một **Giao dịch trọn vẹn (All-or-Nothing)**. Lỗi một khâu, lập tức Rollback (Hoàn tác) tất cả.

**Quy tắc:** Bắt buộc áp dụng Double-entry bookkeeping (Bút toán sổ kép) trong một khối `prisma.$transaction`.
```typescript
// Mẫu Code: Duyệt trả hoa hồng cho CTV
await prisma.$transaction(async (tx) => {
  // 1. Chuyển trạng thái Commission (Pending -> Completed)
  await tx.commission.update({ 
     where: { id }, data: { status: 'COMPLETED' } 
  });
  
  // 2. Chuyển tiền vào Ví Người nhận (Balance increment)
  await tx.user.update({ 
     where: { id: userId }, data: { balance: { increment: amount } }
  });
  
  // 3. (Bút toán sổ kép) Ghi chú lại luồng tiền
  await tx.transaction.create({
     data: { amount, type: 'COMMISSION_PAYOUT', ... }
  });
});
```

### 10.2. Isolation (Tính Cô lập) - Xử Lý Kẹt Kho (Race Conditions)
> Khi hàng chục CTV cùng kéo nhau vào giỏ hàng chốt 1 bao gạo ST25 cuối cùng, tránh trường hợp số lượng tồn kho giảm xuống âm (< 0).

**Quy tắc:** Áp dụng **Optimistic Locking** hoặc Transaction chặn truy cập đọc.
- Bổ sung trường `@version` vào bảng Inventory hoặc check `$assert` khi update (Prisma where query). 
- Code `updateMany`: Thay vì `quantity: newQty`, phải dùng `{ quantity: { decrement: 1 } }` kèm điều kiện phụ `{ quantity: { gte: 1 } }`.

### 10.3. Durability (Tính Bền vững)
Mọi thay đổi nhạy cảm (Cộng/Trừ tiền, Chuyển cấp bậc) sẽ kích hoạt một bản ghi trong bảng `AuditLog` (Write-only, Immutable). Ngay cả admin cũng không được quyền UPDATE/DELETE bản ghi từ AuditLog.

---

## 11. Sổ Tay Triển Khai Từng Bước (Implementation Playbook)

Dưới đây là đặc tả chi tiết thứ tự ưu tiên nhằm rà soát và xây dựng lại code nền tảng chuẩn xác để chạy production.

### Phase 1: Móng Tầng Cơ Sở (Infrastructure & Auth)
1. **Khởi tạo Prisma Schema:** Review lại file `schema.prisma`. Reset và apply DB (`npx prisma migrate dev`).
2. **Cấu hình Repo Pattern:** Viết các Class thực thi (Repositories) để CRUD `User`, `Inventory`, `Order`.
3. **Cấu hình Auth.js:** 
   - Tích hợp CredentialsProvider (SĐT/Password) và OAuth (Zalo).
   - Middleware Authentication: Middleware chặn và phân tuyến (Ví dụ /admin cho ROLE=ADMIN, /pos cho ROLE=AGENCY).

### Phase 2: Máy Trạng Thái Tồn Kho (Inventory Engine)
1. **API Điều chuyển hàng:** Tạo use-case quản lý hàng hóa (Nhập kho tổng, Xuất kho chuyển Đại lý).
2. **Hold logic (Giữ chỗ giỏ hàng):** Viết CRON Job Edge function (hoặc dùng Upstash Redis TTL) giải phóng lượng gạo bị "Giữ" sau 15 phút khách không thanh toán. Nâng cấp trạng thái `AVAILABLE` -> `RESERVED` an toàn.

### Phase 3: Thuật Toán Hoa Hồng MLM (The Core Engine)
1. Bóc tách logic **Build Tree (Duyệt cây Affiliate)** thành một helper độc lập (In-memory recursion).
2. Xây dựng Use Case `CalculateCommission`: Đầu vào là `orderAmount` và `user Tree`. Tự động dùng thuật toán Gap để gán `%` cho từng upline. (Áp đặt **Hard Limit 25%** tại đây).

### Phase 4: Thanh toán đối ứng & Ghi nhận Đơn Hàng (Orders + Payments)
1. Cấu hình **ZaloPay SDK** / Tạo Webhook Listener. Xây dựng Controller hứng Webhook. Đảm bảo tính Idempotent (Một Webhook chỉ chạy logic thanh toán đúng 1 lần).
2. Triển khai ACID transaction cho hành động: *Order -> PAID, Inventory -> SOLD, Tạo các records Pending Commissions*.

### Phase 5: Giao Diện Module Vận Hành (Admin & ERP)
1. **Dashboards:** Phân tích Next.js Server Components. Các query nặng (thống kê doanh thu tháng) được đẩy vào Server Actions thay vì lấy qua fetch API.
2. Quản lý Danh sách CTV & KYC validation AI.

### Phase 6: PWA End-User (Affiliate Space)
1. Layout theo chuẩn UI Premium (Glassmorphism, Dark mode token).
2. App manifest + Route Handler offline fallback.
3. Tích hợp E-Learning modules (xem Video ngắn, hoàn thành Quiz).

---

## 12. Đặc Tả Nghiệp Vụ Chuyên Sâu (Business Logic Deep-Dive)

Để đảm bảo lập trình viên có thể triển khai hệ thống một cách chính xác tuyệt đối mà không gặp sự cố logic (Logical Bugs), dưới đây là đặc tả chi tiết về cách hoạt động của các nghiệp vụ phức tạp nhất trong Rice ERP.

### 12.1. Nghiệp Vụ Kho Bãi & Phân Phối (Inventory & Routing)
- **Thuật toán Xuất Kho (FEFO - First Expired, First Out):** Không sử dụng FIFO (Nhập trước xuất trước). Hệ thống tự động ưu tiên xuất các Batch (lô gạo) có `expiryDate` (Hạn sử dụng) gần nhất để giảm thiểu hao hụt nông sản.
- **Smart Routing (Điều phối Đơn hàng Tự động):**
  - Khi khách hàng xác nhận địa chỉ, hệ thống gọi API Geocoding (VD: OpenStreetMap) để lấy tọa độ `Lat/Lon`.
  - Hệ thống truy vấn (Tính khoảng cách dùng công thức Haversine PostGIS) tìm các Kho Đại lý gần khách hàng nhất (Ví dụ: Bán kính < 10km).
  - Kiểm tra `quantity` (Tồn kho): Nếu Đại lý A cách 2km nhưng hết hàng ST25, đơn tự động trỏ sang Đại lý B cách 4km. Nếu không đại lý nào có, điều chuyển về trạng thái Fulfillment tại Kho Tổng.
- **Auto-Restock Alert:** Khi tồn kho của Đại lý tụt xuống dưới `minThreshold`, hệ thống sinh ra `Notification` khẩn cấp để Đại lý lên yêu cầu nhập hàng (Purchase Order) từ kho Tổng.

### 12.2. Chính Sách Bán Hàng & Hoa Hồng (Sales Policy & Commission)
- **Mô Hình Bán Hàng Trực Tiếp (POS) & Trực Tuyến (O2O):** 
  - Khách lẻ quét QR Code của Đại lý A để mua hàng tại quầy, nhưng SĐT khách đã bị "gắn chặt" (Lifetime Binding) với CTV B từ trước.
  - **Logic:** Đơn hàng do xuất từ quầy Đại lý A, Đại lý A nhận chiết khấu bán lẻ vật lý. Hệ thống song song truy quét người giới thiệu, tự động sinh `gap_commission` cho CTV B (CTV được bảo vệ quyền lợi trọn đời).
- **Khuyến Mãi Chồng Chéo (Stackable Promos):** Phải xử lý giảm giá trên giỏ hàng theo trình tự ưu tiên cực ngặt: 
  1. Giảm giá Subscriptions (Giao định kỳ tệp khách VIP giảm cứng 5%).
  2. Áp dụng Voucher/Coupon (Mã giảm giá chiến dịch).
  3. Trừ điểm Loyalty Points (Giới hạn tối đa 50% giá trị còn lại của đơn hàng).
- **Hard Limit Tỷ Lệ Hoa Hồng:** Để chống hiện tượng "Vỡ Quỹ Bán Hàng", tổng mức chi trả hoa hồng các cấp (Doanh số x Tổng % chênh lệch đệ quy) **tuyệt đối không được vượt quá 25%** tổng doanh thu đơn hàng. API sẽ rollback ngay lập tức nếu test case nhảy vọt khỏi 25%.

### 12.3. Nghiệp Vụ Kế Toán & Thuế (Accounting & Tax Rules)
- **Kế Toán Kép (Double-entry Bookkeeping):** Mọi luồng tiền đi/đến đều tạo ra cặp Ghi Nợ (Debit) và Ghi Có (Credit). Khi chi trả hoa hồng CTV, hệ thống tạo 1 dòng `- Nợ` vào Ví Tổng Doanh Nghiệp và 1 dòng `+ Có` vào Ví CTV (`balance` tăng).
- **Khấu Trừ Thuế TNCN (10%):** 
  - Dựa trên quy định pháp luật: Cắt 10% tại nguồn đối với các khoản thanh toán từ 2.000.000 VNĐ.
  - Khi CTV tạo lệnh Rút tiền (`WithdrawalRequest`), hệ thống quét lịch sử: Nếu khoản tiền thỏa điều kiện phải nộp thuế, thuật toán tự ép trừ 10% chuyển vào Quỹ Thuế (Tax Pool) để Admin nộp hộ. CTV chỉ nhận `netAmount` = 90%.
  - Trạng thái e-KYC: Bắt buộc CTV phải có `kycStatus == VERIFIED`. Nếu tài khoản từ chối KYC/Mã Số Thuế cá nhân, bị khóa nút Rút tiền tạm thời.

### 12.4. Quản Trị Đại Lý & Công Nợ (Agency Management)
- **Hạn Mức Tín Dụng (Credit Limit):** Đại lý vật lý (Agency) thường nhập hàng trả sau. Mỗi Đại lý có 1 `creditLimit` (VD: 50,000,000đ).
- **Thước Đo Rủi Ro:** 
  - `currentDebt` (Dư nợ hiện tại) = Giá trị các lô hàng đã nhập từ kho Tổng - Số tiền đã thanh toán cho Tổng.
  - Nếu Đại lý request nhập hàng làm `currentDebt` > `creditLimit`, API trả về HTTP `403 FORBIDDEN` (Làm đầy công nợ), kho Tổng block lệnh xuất xe.
- **Tuổi Nợ (Debt Aging):** Trigger tự chạy ban đêm quét ngày nhập hàng. Quá hạn 30 ngày (`debtLockedAt`) -> Chuyển account Đại lý sang trạng thái `SUSPENDED` (Khóa ứng dụng POS).

### 12.5. Bản Đồ Dòng Chảy Hàng Hóa (Flow of Goods)
Sự dịch chuyển vật lý của một bao gạo luôn đi song song với sự thay đổi trạng thái kỹ thuật (Inventory Status) trên database. Luồng di chuyển chuẩn như sau:

1. **[Nhập Kho Tổng]:** Có 1 xe tải từ miền Tây chở gạo lên. Hàng được nhập vào Hệ thống, sinh ra một phân vùng định danh (Ví dụ lô gạo `Batch_ST25_01`). Trạng thái 1.000 bao gạo này là `AVAILABLE` (Sẵn sàng bán) tại Database `Kho Tổng`.
2. **[Điều Chuyển Xuống Đại Lý]:** Đại lý Quận 7 làm lệnh xin nhập 100 bao. Sau khi xe của công ty chở tới, App Đại lý quét mã nhận hàng. Trên DB: Chuyển 100 bao `AVAILABLE` từ Kho Tổng sang thuộc sở hữu của `Kho Đại Lý Q7` (Đồng thời `currentDebt` của Đại lý Q7 tăng lên).
3. **[Khách Kéo Vào Giỏ Hàng]:** Khách xem qua App, bỏ 1 bao tải gạo vào giỏ. Hệ thống quét thấy `Kho Đại Lý Q7` gần nhất (Smart Routing). Lập tức, 1 bao gạo tại kho Q7 bị khóa cứng lại dưới trạng thái `RESERVED` (Sản phẩm bị "Giữ chỗ", không có khách khác hay đại lý nào khác được lấy bao này nữa dù hàng vẫn nằm trên kệ kho).
4. **[Lệnh Đóng Gói Pos]:** Đơn hàng thanh toán xong, rớt về máy POS của Đại lý Q7. Đại lý in vận đơn, móc bao gạo ra giao cho Shipper. Đại lý bấm nút báo "Giao hàng". 
5. **[Kết Thúc Luồng Hàng]:** Khách nhận hàng thành công. App đổi trạng thái bao gạo từ `RESERVED` thành `SOLD` và chính thức xóa sổ sự tồn tại của bao gạo đó trên sàn thương mại.

### 12.6. Bản Đồ Dòng Tiền & Cổng Thanh Toán (Cash Flow & Payments)
Ví dụ minh họa chi tiết bằng một đơn hàng gạo trị giá **1.000.000 VNĐ** thanh toán qua QR Code tự động:

1. **[Khởi tạo Giao dịch]:** Khách bấm nút thanh toán. Mã QR VietQR hoặc ZaloPay hiện ra. Đơn hàng lúc này mang trạng thái `PENDING` (Chờ xử lý). Dòng tiền thật vẫn nằm trong túi cá nhân của khách hàng.
2. **[Tiền Vào Túi Công Ty - Webhook Run]:**
   - Khách dùng App Ngân hàng quét QR và thanh toán thành công 1.000.000 VNĐ.
   - Tiền thật sẽ bay **trực tiếp 100% vào Tài Khoản Ngân Hàng của Công Ty (Admin)**.
   - ZaloPay/Ngân hàng bắn một dải mã `Webhook` mật về máy chủ Rice ERP báo: "Giao dịch mã số XYZ_123 đã thành công".
   - API của ta hứng Webhook này, lập tức đổi trạng thái đơn sang `PAID` mà không cần con người nhúng tay vào xác nhận.
3. **[Phân Bổ Dòng Tiền "Ảo" Cho Mạng Lưới]:**
   - Tiền thật (1 Triệu) công ty giữ. Nhưng lúc này Động cơ Hoa hồng (Commission Engine) mới bắt đầu chạy ngầm để chia "Tiền ảo" lên App của Đối tác.
   - Giả sử: Đại lý (Fulfillment) được 15% (150k), CTV C (Trực tiếp) được 10% (100k), Tuyến trên D được 5% gap (50k).
   - Hệ thống tự động đẩy số tiền trên vào ví tạm giữ `pendingBalance` của 3 người đó. Tất cả số trên App của họ đều báo "+ Tiền" để tạo động lực, nhưng cấm không cho rút.
4. **[Công Nhận Tiền Thật - Hoàn Tất Vòng Đời]:**
   - Khách ăn gạo và bấm "Đã nhận hàng" / Hoặc sau 3 ngày hệ thống tự động chốt đơn thành `COMPLETED`.
   - Tiền từ ví chờ `pendingBalance` tự động tràn sang ví khả dụng `balance`. (Hệ thống chạy Bút toán kép ghi Nợ - Có rõ ràng cho sổ sách kế toán của Công ty).
5. **[Kết Toán Cuối Kì - Dòng Tiền Rời Công Ty]:**
   - Đến ngày 15, CTV C có 100k trong `balance` và báo "Rút Tiền".
   - Thuật toán Thuế xem xét khoản này, cắt lại 10% (Tùy điều kiện lũy kế như mô tả ở phần 12.3).
   - Admin duyệt lệch chi trên ERP. Hệ thống có thể gọi **API Chi Hộ của Ngân hàng** để hệ thống Bank tự động chuyển "Tiền Thật" ngược lại số TK của CTV. Ví ảo trên App của CTV bị Reset về 0 đồng.

### 12.7. Ma Trận Quản Lý Con Người & Tuyến Bán Hàng (CRM & People Management)
Hệ thống không đánh đồng tất cả network. Vận hành con người được bóc tách làm 3 tệp đối tượng riêng biệt với các cơ chế giám sát (Monitor) và kích cầu (Motivate) khác nhau:

1. **[Quản Lý Đại Lý - Agency/Hub]: Đối tác Phân phối Vật lý (B2B)**
   - **Định danh & Onboarding:** Bắt buộc có Giấy phép kinh doanh, Hợp đồng pháp lý và đóng tiền cọc (Deposit). Admin cấp quyền tạo `Warehouse` trực thuộc.
   - **Giám sát Hiệu suất (SLA - Service Level Agreement):**
     - Thuật toán không chỉ định tuyến đơn hàng dựa vào "Khoảng cách địa lý", mà còn dựa vào "Tốc độ đóng gói". 
     - Nếu Đại lý A liên tục để đơn hàng `PENDING` > 12 tiếng hoặc tỷ lệ khách hoàn hàng > 5%, hệ thống auto-phạt bằng cách: Hạ độ ưu tiên (Routing Penalty) - đẩy đơn xung quanh đó cho Đại lý B xử lý.
2. **[Quản Lý KOL/KOC]: Tiếp thị tầm ảnh hưởng (Mega/Macro Influencers)**
   - **Đặc quyền Kênh bán:** Nhóm này không cần tự leo Rank 4-5 tầng. Admin set cứng mức % hoa hồng hạng `Platinum/Diamond` ngay từ đầu.
   - **Công cụ Tracking Độc Quyền:**
     - **Global Promo Code:** Thay vì bắt khách bấm link Affiliate phức tạp, KOL được cấp mã (VD: `TIENNGUYEN10`). Bất kỳ khách vãng lai nào vào thẳng Website tự nhập mã này đều giảm giá 10%, và người khách đó tự động bị "Khóa trọn đời" (Lifetime Binding) vào ID của KOL.
     - **Shoppable Video Management:** KOC up video review gạo lên hệ thống CMS, gắn Pop-up sản phẩm gạo ST25 rơi ra đúng giữa video lúc họ đang ăn thử. 
3. **[Quản Lý Cộng Tác Viên - Partner/CTV]: Đội ngũ vi mô (Micro-Affiliates)**
   - **Quản lý bằng Trò chơi hóa (Gamification):**
     - Dùng cơ chế kích thích tâm lý: CTV luôn nhìn thấy thanh "Bạn chỉ còn thiếu 1.500.000 VNĐ nữa để lên Hạng Vàng (+4% hoa hồng)". Doanh số bị Reset hoặc hạ bậc nếu 3 tháng liên tiếp không đạt KPI duy trì.
     - Ép buộc đào tạo: Dùng cụm Academy, CTV mới vào rank Đồng *bắt buộc* phải thi đậu bài Quiz "Kiến thức Phân Biệt Sạch Gạo Nếp" mới được mở khóa link Affiliate của dòng sản phẩm cao cấp (Gạo mầm, gạo ăn kiêng). Tránh việc tư vấn bậy bạ làm hỏng Brand.
   - **Hệ thống tái kích hoạt (Re-engagement Pipeline):** Đo đạc "Sức khỏe" của từng CTV:
     - Nhóm **Ngủ Đông (Churned):** Không sinh đơn > 30 ngày. CRON Job tự quét, gửi Zalo ZNS/Push Notification tự động: *"Rice tặng riêng bạn 5 Voucher Freeship, hãy gửi ngay cho khách hàng cũ để kích hoạt lại doanh số nhé!"*.

### 13. Xử Lý Ngoại Lệ & Quản Trị Rủi Ro (Exception & Risk Management)
Hệ thống Production không chỉ cần chạy đúng khi mọi thứ suôn sẻ (Happy Path) mà phải là tấm khiên thép bảo vệ tài sản doanh nghiệp trước các rủi ro hoàn tác và gian lận (thường rất phổ biến trong các mô hình Affiliate/MLM).

#### 13.1. Nghịch toán Dòng tiền khi Trả hàng (Clawback & Refund)
Ngành nông sản đặc thù dễ phát sinh rủi ro chất lượng (thủng bao/mối mọt). Khi khách hàng từ chối nhận hoặc trả hàng:
- **Xử lý Hàng hóa:** Bao gạo hoàn về sẽ bị gán trạng thái `DAMAGED` hoặc `PENDING_INSPECTION` (Chờ kiểm định tại đại lý) – tuyệt đối không tự động quay lại `AVAILABLE` để bán cho khách khác. Tránh tình trạng tồn kho ảo.
- **Xử lý Hoa hồng (Khấu trừ Clawback):** 
  - Nếu hoa hồng của CTV giới thiệu đang nằm ở `pendingBalance`: API tự động gạch bỏ (Void) chứng từ tạm tính này.
  - Vấn đề nghiêm trọng: Nếu đơn đã `COMPLETED`, CTV đã rút tiền ra thành `Tiền thật`, sau đó khách mới khiếu nại bóc phốt và công ty phải đền tiền. Hệ thống sẽ kích hoạt **Ví m (Negative Balance)**. Số dư khả dụng của CTV đó lập tức bị đẩy xuống số âm (VD: `-150.000 VNĐ`). Mọi khoản hoa hồng CTV này kiếm được về sau phải tự động đắp vào khoản nợ này cho đến khi dương trở lại mới được phép thao tác rút tiền tiếp.

#### 13.2. Hệ Thống Chống Gian Lận (Anti-Fraud Machine)
Để chặn đứng các chiêu trò cheater cày hoa hồng ảo hoặc đẩy rank giả mạo:
- **Khóa Định Danh Xuyên Thấu (Singular Identity):** Ràng buộc `1 CCCD == 1 Tài Khoản Ngân Hàng == 1 UserID`. API tạo tài khoản sẽ Hash một chiều các tham số này, hễ có Account clone thứ hai dùng chung số tài khoản bank sẽ lập tức bị đá văng và gắn cờ đỏ `FRAUD_ALERT`.
- **Rủi ro tự nâng Rank (Self-boosting Hack):** Thuật toán tự quét hành vi: Nếu phát hiện có 10 đơn hàng liên tục vận chuyển đến cùng một cụm tọa độ GPS (Cùng chung cư/xóm) trong 2 ngày, mang tên/SĐT người nhận khác biệt nhưng đều thụ hưởng hoa hồng cho 1 CTV duy nhất. => Trí tuệ AI tiền kiểm sẽ đóng băng các khoản tiền này ở trạng thái `ON_HOLD`, yêu cầu Admin dùng tay xác minh chéo trước khi cho tiền chảy về lưới.

#### 13.3. Thuật Toán Cấy Ghép Tái Mua (Automated Refill Prediction)
Gạo là sản phẩm tiêu hao có tính lặp lại (FMCG). **ERP tuyệt đối không bao giờ để khách hàng "tự nhớ" ra việc phải đi mua gạo.**
- Hệ thống đo đạc **Burn Rate (Tốc độ tiêu thụ)** thông qua lịch sử: (KG gạo mua / Tần suất mua lại). 
- **Luồng Hành Động Kích Thích:** 
  - **Ngày N-3 (Khách sắp hết gạo):** Hệ thống tự động PING xuống App Đại lý Fulfillment: *"Khách D sắp mua ST25, đại lý chuẩn hàng sẵn cho kho"*.
  - **Ngày N-2:** Auto-Push Notification qua App cho CTV bán: *"Gửi Voucher freeship T11_Z09 cho Cô khách hàng D ngay, nhà cô ấy chỉ còn ăn đủ 2 hôm nữa thôi!"*.
  - **Ngày N:** Server bắn Zalo ZNS thẳng tới khách hàng kèm Mẫu giỏ hàng được nạp sẵn. Khách chỉ cần bấm Xác Nhận và úp mặt vào FaceID / ZaloPay là xong hóa đơn. Tạo ra trải nghiệm mua sắm Seamless tuyệt đối.

### 14. Phân Quyền & Kịch Bản Bán Hàng Thực Chiến (Role-Based Sales Workflows)
Hệ thống UI/UX và logic giỏ hàng được thiết kế "đo ni đóng giày" cho từng nhóm người dùng. Giao diện (Interface) và Cách thức tạo ra doanh thu (Sales Action) của Admin, Đại lý và CTV là hoàn toàn khác biệt:

#### 14.1. Dành cho Quản trị viên (Admin) - Bán sỉ B2B & Điều phối
Admin không đi bán từng bao gạo, nhiệm vụ của Admin là chốt các Hợp đồng phân phối lớn (Bếp ăn công nghiệp, Siêu thị, Trường học).
- **Thiết bị thao tác:** ERP Web Dashboard (Giao diện Desktop ngang).
- **Luồng bán hàng:**
  - **Tạo báo giá (Quotation):** Admin tạo báo giá 10 Tấn gạo ST25 áp dụng chiết khấu Volume Discount.
  - **Duyệt luồng công nợ:** Kích hoạt hợp đồng thanh toán gối đầu (NET30/NET45) cho khách B2B. Đơn hàng do Admin tạo sẽ bỏ qua bước "Thanh toán ngay" mà rơi thẳng vào luồng Xử lý Kho.
  - **Điều phối kho tổng:** Lệnh xuất kho không gọi Ahamove/Grab mà gọi luồng xe vận tải trọng tải lớn trực tiếp từ Kho Tổng (Core Hub).

#### 14.2. Dành cho Đại lý (Agency/Hub) - POS Bán lẻ Offline & Vận Hành O2O
Đại lý là "Trạm vệ tinh", thiết kế UI cho khu vực này phải đề cao Tốc độ thao tác (Speed-first).
- **Thiết bị thao tác:** Agency POS Mobile App / Web POS Tablet.
- **Kịch bản 1: Khách vãng lai tạt ngang kho mua (Offline POS)**
  - Đại lý mở App POS, dùng Camera quét vạch mã vạch lô (Batch Barcode) trên bao lúa.
  - Nhập SĐT khách hàng (để ERP tự tick điểm Loyalty Loyalty/Tích lũy).
  - Thu tiền mặt hoặc đưa QR Code quét Bank tĩnh sinh số tiền tự động. In hóa đơn qua máy in Bluetooth. Hệ thống tức thì trừ 1 Inventory tại kho đó.
- **Kịch bản 2: Vận hành đơn Online (O2O Fulfillment)**
  - Kho đại lý có Đơn nổ (Tiếng "Ting" đặc trưng trên App).
  - Nhân viên kho bấm "Nhận đơn" (Xác nhận sẽ đóng gói).
  - In phiếu dán, bấm API "Gọi Shipper". Giao hàng thành công, App nảy thông báo "Hoa hồng đại lý (15%) đã được cộng vào Ví".

#### 14.3. Dành cho Cộng tác viên (CTV/Partner) - Bán hàng Dropship 0 Đồng
CTV là người đi tiếp thị bằng "miệng" và "mạng xã hội", tuyệt đối không ôm hàng vật lý. Giao diện ưu tiên quản trị Hoa hồng, Link và Chiến dịch.
- **Thiết bị thao tác:** Rice Partner App (Mobile-first).
- **Kịch bản 1: Khách tự mua (Affiliate Passive Sales)**
  - CTV login App, vào thư viện hình ảnh/Content mẫu copy bài mẫu và copy "Link Tracking" riêng (vd: `rice.vn/p/st25?ref=ctv01`).
  - Khách hàng lướt TikTok/Facebook bấm vào link -> tự thao tác đặt hàng. CTV chỉ nằm xem thông báo Real-time: "Bạn vừa được +35.000đ từ đơn vị XYZ".
- **Kịch bản 2: Bán hộ (Sale on behalf - Active Sales)**
  - Chốt khách qua inbox (Khách già, lười thao tác trên Web).
  - CTV tự mở App của mình -> Chọn mục `Lên đơn cho khách`. Chọn 3 bao gạo, nhập thủ công SĐT + Địa chỉ của khách hàng đó.
  - Hệ thống ghi nhận đây là đơn của CTV bán, chuyển trạng thái cho Đại lý gần nhất bốc hàng đi giao COD. Đơn xong, Tiền ting về ví CTV.

#### 14.4. Dành cho Khách hàng cuối (End-User) - Kênh D2C
- **Thiết bị:** Mobile Web Application / Zalo Mini App.
- **Trải nghiệm:** Không áp lực tạo tài khoản phức tạp. Login nhanh qua OTP Zalo/SĐT.
- **Hành trình chốt sale:** Giao diện lướt mượt chuẩn High-end (Glassmorphism), giỏ hàng 1 bước tích hợp sẵn cổng thanh toán One-Click. Hệ thống tự áp dụng Voucher tối ưu nhất để kích thích khách bấm MUA nhanh nhất.

### 15. Bản Đồ Màn Hình & Trình Tự UX (Sitemap & UI/UX Hierarchy)
Để định hướng thiết kế giao diện (Figma/Frontend) một cách thực chiến nhất, dưới đây là sitemap và các thành phần trải nghiệm chức năng (Must-have UI Components) được móc nối theo quy trình sử dụng của từng nhóm:

#### 15.1. Lớp End-User (Customer Web app / Zalo Mini App)
- **Định hướng UX:** *E-commerce, Vivid, Glassmorphism, Mua sắm siêu tốc.*
- **`[Trang chủ - /]`**: 
  - Chứa Hero Carousel quảng cáo.
  - Component *Sản phẩm xung quanh bạn* (Hiển thị các bao gạo có sẵn dựa trên định vị GPS móc nối với Hub đại lý gần nhất).
- **`[Trang Chi Tiết Sản Phẩm (PDP) - /product/[id]]`**: 
  - Hình ảnh 3D/Videos.
  - Component *Mã giới thiệu (Global Promo Code)*: Ô cho phép KH tự điền mã của KOL để được giá tốt. 
  - Nút Call-to-action dính đáy (Sticky Bottom) [MUA NGAY] (Skip giỏ hàng).
- **`[Trang Thanh Toán Checkout - /checkout]`**: 
  - Giao diện One-page Check-out (Tất cả thông tin từ địa chỉ đến Payment Method nằm trên 1 trang duy nhất không reload). Deep-link thẳng mở App ZaloPay/Momo.
  - Hỗ trợ Animation pháo hoa (Confetti) ngay khi Bank báo `-100k` thành công.

#### 15.2. Lớp Cộng Tác Viên (Partner Mobile App)
- **Định hướng UX:** *Gamification, Dashboard-centric, Kích thích kiếm tiền.*
- **`[Trang Tổng Quan Hub - /partner/dashboard]`**: 
  - Component đầu tiên đập vào mắt: **Ví Hoa Hồng** (Số tiền thực tế / Số tiền Pending) kèm nút `[Rút Tiền]` sáng màu.
  - Component Trò chơi hóa: **Thanh Tiến Trình (Rank Progress Bar)**. UX phải hiển thị: *"Đẩy ráng lên, bạn chỉ còn bán thêm 300.000đ để lên Hạng Bạc (Thêm +2% Hoa hồng)"*.
- **`[Trang Công Tác Bán Hàng - /partner/sales]`**:
  - Tab 1 **Lấy Link**: Cho phép Copy Link cá nhân + Bộ mẫu Copywriting (Text chèo kéo khách đã test A/B testing hiệu quả).
  - Tab 2 **Bán Hộ Khách**: Nút lớn để CTV tự tay lấy SĐT khách và đẩy địa chỉ gởi hàng lên thẳng kho công ty (Luồng Dropship).
- **`[Trang Học Viện - /partner/academy]`**: Màn hình xem Video dọc (như Reels/Tiktok) các bài học bán lúa gạo. Yêu cầu xem hết video 100% thời lượng bài thi Quiz trắc nghiệm mới hiện ra. Đậu Quiz sẽ hiện Animation Badge (Huy Hiệu Đồng/Bạc).

#### 15.3. Lớp Đại lý (Agency POS - Web Desktop/Tablet)
- **Định hướng UX:** *To/Rõ, Độ tương phản cao, Low-latency (Tốc độ nạp dữ liệu siêu nhanh), Dense Data.*
- **`[Màn Hình POS - /agency/pos]`**: Dành cho khách vãng lai.
  - Bố cục 2 cột truyền thống (Trái lưới SP, Phải Bill).
  - Component **Quét Mã Vạch (Barcode Input)**: Khung input luôn Auto-focus (sẵn sàng chờ máy quét tít tít là cộng item vào giỏ). Nút thanh toán gán phím tắt (VD: F12) để nhân sự kho thao tác không cần chuột.
- **`[Màn Hình Fulfillment (Đơn Online) - /agency/fulfillment]`**:
  - Giao diện lưới dạng **KanBan Board** (Cột 1: Đơn Mới đổ xuống -> Đang soạn -> Cục Ahamove đến rước).
  - UI Experience: Khi có đơn hàng từ Admin điều động xuống, máy POS tại kho Đại lý phải **đổ chuông Ping Cảnh báo to** (Audio notification) và nhấp nháy dòng đơn mới.
- **`[Màn Hình Quản Lý Tồn (Inventory) - /agency/inventory]`**: Hiển thị bảng chi tiết các Batch lúa gạo đang lưu kho. Dùng màu sắc cảnh báo: Đỏ (Còn 10 ngày hết hạn) / Vàng (Còn 30 ngày hêt hạn) -> Báo nhắc Đại Lý đẩy hàng trước theo chuẩn FEFO.

#### 15.4. Lớp Quản trị viên Max-level (ERP Admin Dashboard)
- **Định hướng UX:** *Analytical, Corporate, Multi-tab hỗ trợ Control Panel.*
- **`[Bảng Điều Khiển Master - /admin/dashboard]`**:
  - Giao diện **Geospatial Heatmap (Bản đồ nhiệt ngọn lửa)**: Hiển thị mảng màu khu vực nào (VD: Q7, HCM) đang nổ đơn hàng nhiều nhất trong 2h qua.
- **`[Mạng Lưới Đa Cấp MLM - /admin/network]`**:
  - Component dạng Đồ thị cây (Tree Graph dùng D3.js). Cho phép Admin dùng chuột Zoom In/Zoom out, Click vào Node con (Tên CTV) sẽ trượt ra một Drawer (Menu rút) bên phải thống kê toàn bộ "Hoa hồng + Nợ + Trả Hàng" của nhánh đó.
- **`[Báo Cáo Đối Soát Dòng Tiền - /admin/finance]`**:
  - Bảng Ledger (Sổ cái bút toán kép). Cột Ghi Nợ (Debit) và Khoản Có (Credit) tách biệt xanh đỏ rõ ràng. Hỗ trợ Export Excel vạn dòng tức thì bằng cơ chế Background Job.

---
### 16. Trang chủ, `/account` và phiên đăng nhập

- **Trang chủ `/`:** CTA **«Tài khoản»** chỉ hiển thị khi server đọc được **session đã đăng nhập** (`auth()`). Khách chưa đăng nhập thấy **«Đăng nhập ngay»** / **«Tạo tài khoản»** — không phải lỗi logic nếu hai trạng thái khác nhau giữa các tab/cookie.
- **`/account`:** Nếu không có session → chuyển **`/login`**. Nếu có session nhưng lỗi dữ liệu/DB → có thể thấy thông báo lỗi thân thiện hoặc `error.tsx` tùy tình huống; log server (và `error.digest` trên UI) dùng để truy vết.
- **`/logout`:** Gọi `signOut` phía client; nên đợi trang hoàn tất trước khi đóng tab để cookie session được xóa nhất quán.

---

*Tài liệu này đồng bộ với repo **Rice2 / AgriSystem** tính đến **05/2026**. Một số mục mô tả năng lực **mục tiêu / roadmap**; chi tiết triển khai từng màn hình lấy từ mã nguồn và `USER_GUIDE.md`.*




