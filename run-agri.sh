#!/bin/bash

# AgriSystem Starter for macOS
# This script ensures environment readiness and starts the application

echo "=========================================="
echo "    DANG KHOI DONG HE THONG NONG NGHIEP"
echo "=========================================="
echo ""

# 0. Check Node.js
if ! command -v node &> /dev/null; then
    echo "[!] Khong tim thay Node.js."
    if ! command -v brew &> /dev/null; then
        echo "[>] Dang tai va cai dat Homebrew..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    fi
    echo "[>] Dang cai dat Node.js qua Homebrew..."
    brew install node
fi

# 1. Repair Mode
if [ "$1" == "repair" ]; then
    echo "[>] Dang vao che do SUA LOI..."
    node scripts/repair.js
    read -p "Nhan Enter de thoat..."
    exit 0
fi

# 2. Check .env
if [ ! -f .env ]; then
    echo "[!] Khong tim thay file .env."
    echo "[>] Dang tao file .env tu .env.example..."
    cp .env.example .env
    echo "[!] VUI LONG MO FILE .env DE CAU HINH CAC KEY CAN THIET."
fi

# 3. Check node_modules
if [ ! -d "node_modules" ]; then
    echo "[!] Khong tim thay node_modules. Dang cai dat (npm install)..."
    npm install
    if [ $? -ne 0 ]; then
        echo "[X] Loi khi cai dat thu vien."
        read -p "Nhan Enter de thoat..."
        exit 1
    fi
fi

# 4. Check Docker
SKIP_DOCKER=false
if ! command -v docker &> /dev/null; then
    echo "[!] Khong tim thay Docker tren may nay."
    echo ""
    echo "[LUA CHON]:"
    echo "[1] Tu dong tai va cai dat Docker Desktop (Yeu cau quyen Admin)"
    echo "[2] Bo qua Docker (Dung Cloud Database nhu Neon/Supabase)"
    echo ""
    read -p "Nhap lua chon cua ban (1/2): " choice
    
    if [ "$choice" == "1" ]; then
        if ! command -v brew &> /dev/null; then
            echo "[X] Khong tim thay Homebrew. Vui long cai thu cong tai: https://brew.sh/"
            read -p "Nhan Enter de thoat..."
            exit 1
        fi
        brew install --cask docker
        echo "[!] Sau khi cai xong Docker, hay MO Docker Desktop va chay lai file nay."
        read -p "Nhan Enter de tiep tuc..."
        exit 0
    else
        echo "[+] Ban da chon dung Cloud Database."
        echo "[!] Hay chac chan DATABASE_URL trong .env da duoc cau hinh dung."
        SKIP_DOCKER=true
    fi
fi

# 5. Start DB
if [ "$SKIP_DOCKER" = false ]; then
    echo "[+] Dang kiem tra va khoi dong Database (Docker)..."
    npm run db:up
    if [ $? -ne 0 ]; then
        echo "[!] Khong the chay Docker. Co the do Docker Desktop chua mo."
        read -p "Ban co muon bo qua Docker va dung Cloud DB khong? (y/n): " skip_docker
        if [ "$skip_docker" != "y" ]; then
            read -p "Nhan Enter de thoat..."
            exit 1
        fi
    fi
fi

# 6. Prisma Sync
echo "[+] Dang cap nhat Database Client (Prisma)..."
npx prisma generate

echo "[+] Dang dong bo hoa cau truc Database (Prisma DB Push)..."
npx prisma db push --skip-generate
if [ $? -ne 0 ]; then
    echo ""
    echo "[!] CANH BAO: Khong the ket noi den Database de dong bo hoa."
    echo "[!] Hay chac chan DATABASE_URL trong .env da dung va Database dang chay."
    echo ""
    read -p "Ban co muon tiep tuc chay App ma khong can DB khong? (y/n): " ignore_db
    if [ "$ignore_db" == "n" ]; then
        read -p "Nhan Enter de thoat..."
        exit 1
    fi
fi

# 7. Start App
echo ""
echo "[+] MOI THU DA SAN SANG!"
echo "[+] Dang khoi dong Giao dien tai http://localhost:3000"
echo ""
npm run dev
if [ $? -ne 0 ]; then
    echo "[X] App bi dung dot ngot."
    read -p "Nhan Enter de thoat..."
fi
