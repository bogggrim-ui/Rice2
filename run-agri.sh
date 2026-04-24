#!/bin/bash
clear
echo "=========================================="
echo "   ĐANG KHỞI ĐỘNG HỆ THỐNG NÔNG NGHIỆP"
echo "=========================================="
echo ""

# 1. Kiểm tra Docker
if ! command -v docker &> /dev/null
then
    echo "[!] Không tìm thấy Docker."
    if command -v brew &> /dev/null
    then
        echo "[>] Đang thử tự động cài đặt Docker qua Homebrew..."
        brew install --cask docker
        echo "[OK] Đã cài đặt xong. Vui lòng MỞ ứng dụng Docker trong Launchpad trước khi chạy lại script này."
    else
        echo "[X] Vui lòng tải Docker tại: https://www.docker.com/products/docker-desktop/"
    fi
    exit
fi

# 2. Chạy Database
echo "[+] Đang khởi động Database..."
npm run db:up

if [ $? -ne 0 ]; then
    echo ""
    echo "[!] Có lỗi xảy ra. Hãy chắc chắn Docker Desktop đang mở."
    read -p "Nhấn Enter để thoát..."
    exit 1
fi

# 3. Chạy App
echo ""
echo "[+] Đang khởi động Giao diện (Next.js)..."
echo ""
npm run dev
