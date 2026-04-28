#!/bin/bash
clear
echo "=========================================="
echo "   ĐANG KHỞI ĐỘNG HỆ THỐNG NÔNG NGHIỆP"
echo "=========================================="
echo ""

# 0. Kiểm tra .env
if [ ! -f ".env" ]; then
    echo "[!] Không tìm thấy file .env."
    echo "[>] Đang tạo file .env từ .env.example..."
    cp .env.example .env
    echo "[!] VUI LÒNG MỞ FILE .env ĐỂ CẤU HÌNH CÁC KEY CẦN THIẾT."
    echo ""
fi

# 1. Kiểm tra node_modules
if [ ! -d "node_modules" ]; then
    echo "[!] Không tìm thấy node_modules."
    echo "[>] Đang cài đặt thư viện (npm install)..."
    npm install
    if [ $? -ne 0 ]; then
        echo "[X] Lỗi khi cài đặt thư viện."
        exit 1
    fi
fi

# 2. Kiểm tra Docker
SKIP_DOCKER=false
if ! command -v docker &> /dev/null; then
    echo "[!] Không tìm thấy Docker trên máy này."
    echo ""
    echo "LỰA CHỌN:"
    echo "[1] Cài đặt Docker (Yêu cầu Homebrew)"
    echo "[2] Bỏ qua Docker (Dùng Cloud Database như Neon/Supabase)"
    echo ""
    read -p "Nhập lựa chọn của bạn (1/2): " choice
    
    if [ "$choice" == "1" ]; then
        if command -v brew &> /dev/null; then
            brew install --cask docker
            echo "[!] Vui lòng MỞ ứng dụng Docker từ Launchpad sau đó chạy lại script này."
        else
            echo "[X] Không tìm thấy Homebrew. Vui lòng cài đặt Docker thủ công."
        fi
        exit 1
    else
        echo "[+] Bạn đã chọn dùng Cloud Database."
        SKIP_DOCKER=true
    fi
fi

# 3. Khởi động Database
if [ "$SKIP_DOCKER" = false ]; then
    echo "[+] Đang khởi động Database (Docker)..."
    npm run db:up
    if [ $? -ne 0 ]; then
        echo "[!] Lỗi khi chạy Docker."
        read -p "Bạn có muốn bỏ qua Docker và dùng Cloud DB không? (y/n): " skip_choice
        if [ "$skip_choice" != "y" ]; then
            exit 1
        fi
    fi
fi

# 4. Prisma Generate
echo "[+] Đang cập nhật Database Client (Prisma)..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "[X] Lỗi khi chạy prisma generate. Hãy kiểm tra DATABASE_URL trong .env"
    exit 1
fi

# 5. Chạy App
echo ""
echo "[+] MỌI THỨ ĐÃ SẴN SÀNG!"
echo "[+] Đang khởi động Giao diện tại http://localhost:3000"
echo ""
npm run dev
