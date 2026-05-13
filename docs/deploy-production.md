# Triển khai production (chạy thật)

Tài liệu này mô tả các bước **bắt buộc** sau khi đã push code lên GitHub. Push code **không** tự tạo database, **không** chạy migration, **không** cấu hình biến môi trường trên host.

## 1. Chuẩn bị Postgres

- Tạo database PostgreSQL (Neon, Supabase, RDS, Docker self-host, …).
- Ghi lại connection string (ví dụ `postgresql://user:pass@host:5432/db?sslmode=require`).

## 2. Biến môi trường trên host deploy (Vercel / Docker / …)

Sao chép từ [`.env.example`](../.env.example) và điền giá trị thật. Tối thiểu cần:

| Biến | Mô tả |
|------|--------|
| `DATABASE_URL` | URL kết nối app runtime (có thể là pooled). |
| `DIRECT_URL` | Thường trùng hoặc “direct” nếu nhà cung cấp yêu cầu cho migration. |
| `AUTH_SECRET` | Sinh bằng `npx auth secret` hoặc `openssl rand -base64 32`. |
| `AUTH_TRUST_HOST` | `true` trên nhiều PaaS. |
| `NEXT_PUBLIC_BASE_URL` | URL công khai của site (vd `https://your-app.vercel.app`). |
| `BANK_*`, webhooks | Chỉ khi bạn dùng VietQR / webhook thanh toán / cron — xem `.env.example`. |

**Không** commit file `.env` lên Git.

## 3. Áp schema lên database (migration)

Trên máy có quyền truy cập DB (CI hoặc máy local với env trỏ production):

```bash
npm ci
npx prisma migrate deploy
```

Hoặc:

```bash
npm run db:migrate:deploy
```

Lần đầu sẽ chạy migration trong `prisma/migrations/`. Nếu database đã tồn tại schema cũ từ `db push` trước đây, cần xử lý drift (backup → reset hoặc baseline) — liên hệ DBA nếu có dữ liệu quan trọng.

## 4. Tạo tài khoản OWNER lần đầu (tùy chọn)

Seed **không** tạo sản phẩm/kho demo. Để có một OWNER đăng nhập Credentials:

1. Trên host có `DATABASE_URL`, đặt tạm:
   - `BOOTSTRAP_OWNER=1`
   - `OWNER_EMAIL`, `OWNER_PASSWORD`
   - (tuỳ chọn) `OWNER_NAME`, `OWNER_PHONE`, `OWNER_FORCE_PASSWORD_CHANGE=1`
2. Chạy:

```bash
npm run seed
```

3. Gỡ `BOOTSTRAP_OWNER` và `OWNER_PASSWORD` khỏi env production; đổi mật khẩu sau khi đăng nhập.

## 5. Build & chạy app

```bash
npm ci
npm run build
npm start
```

Trên Vercel: build command mặc định `npm run build` (đã gồm `prisma generate`). Thêm bước `prisma migrate deploy` bằng một trong các cách:

- **Vercel** — Build Command: `prisma migrate deploy && npm run build` (cần `DATABASE_URL` có sẵn lúc build), hoặc chạy migrate trong GitHub Action / job riêng trước khi deploy.
- **Docker** — ENTRYPOINT chạy `migrate deploy` rồi `node server.js`.

## 6. GitHub Actions (tuỳ chọn)

Repo có workflow [`.github/workflows/prisma-migrate.yml`](../.github/workflows/prisma-migrate.yml) chạy `prisma migrate deploy` khi bạn cấu hình secrets `DATABASE_URL` và (tuỳ chọn) `DIRECT_URL`. Có thể bật `workflow_dispatch` để chạy tay sau mỗi lần merge migration.

## Checklist nhanh

- [ ] Postgres tạo xong, firewall cho phép host app (nếu cần).
- [ ] `DATABASE_URL` / `DIRECT_URL` / `AUTH_SECRET` / `NEXT_PUBLIC_BASE_URL` set trên production.
- [ ] `prisma migrate deploy` chạy thành công ít nhất một lần trên DB production.
- [ ] OWNER bootstrap (hoặc tạo user OWNER bằng cách khác).
- [ ] Điền `BANK_ACCOUNT_*` nếu dùng VietQR; cấu hình `PAYMENT_WEBHOOK_KEY` / `CRON_SECRET` nếu dùng các route tương ứng.

Sau đó mới coi là **chạy được thật** (đăng nhập, CRUD qua UI phụ thuộc dữ liệu bạn nhập trong admin).
