#!/bin/bash
clear

echo "=========================================="
echo "   AGRISYSTEM - KIỂM TRA BẢN BUILD LOCAL"
echo "=========================================="
echo ""
echo "[+] Đang chuẩn bị môi trường sản xuất (Production)..."
echo ""

# 1. Kiểm tra Node Modules
if [ ! -d "node_modules" ]; then
    echo "[>] Đang cài đặt thư viện..."
    npm install
fi

# 2. Prisma Generate
echo "[>] Đang cập nhật Database Client..."
npx prisma@6.4.1 generate

# 3. Build App
echo ""
echo "[!] BẮT ĐẦU BUILD ỨNG DỤNG (Vui lòng đợi trong giây lát)..."
echo ""
npm run build
if [ $? -ne 0 ]; then
    echo ""
    echo "[X] LỖI TRONG QUÁ TRÌNH BUILD."
    echo "[!] Vui lòng kiểm tra các lỗi Type hoặc logic ở trên."
    exit 1
fi

# 4. Start App
echo ""
echo "[+] BUILD THÀNH CÔNG!"
echo "[+] Đang khởi động server Production tại: http://localhost:3000"
echo ""
echo "[TIP]: Bạn đang chạy bản 'Build' - giống hệt khi push lên server."
echo ""
npm run start
