#!/bin/bash
# AgriSystem Starter for macOS/Linux - Robust Edition
# Sync with run-agri.bat

# 1. Chuyen vao thu muc dự án
cd "$(dirname "$0")"

echo "=========================================="
echo "    DANG KHOI DONG HE THONG NONG NGHIEP"
echo "=========================================="
echo ""

# 2. Kiem tra Node.js
if ! command -v node &> /dev/null; then
    echo "[!] Khong tim thay Node.js."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        if ! command -v brew &> /dev/null; then
            echo "[>] Dang tai va cai dat Homebrew..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        fi
        echo "[>] Dang cai dat Node.js qua Homebrew..."
        brew install node
    else
        echo "[!] Vui long cai dat Node.js tai: https://nodejs.org/"
        read -p "Nhan Enter để thoát..."
        exit 1
    fi
fi

# 3. Menu Lua chon
echo "[?] Ban muon lam gi?"
echo "[1] Khoi dong ung dung (Mac dinh)"
echo "[2] SUA LOI (Xoa cache va cai lai moi thu)"
echo ""
read -p "Nhap lua chon (1/2) roi nhan Enter: " start_choice

if [ "$start_choice" == "2" ]; then
    echo "[>] Dang vao che do SUA LOI..."
    node scripts/repair.js
    read -p "Nhan Enter de tiep tuc..."
    exit 0
fi

# 4. Kiem tra .env
echo "[+] Dang kiem tra file .env..."
if [ ! -f .env ]; then
    echo "[!] Khong tim thay file .env. Dang tao tu file mau..."
    if [ ! -f .env.example ]; then
        echo "[X] LOI: Khong tim thay file .env.example!"
        read -p "Nhan Enter de thoat..."
        exit 1
    fi
    cp .env.example .env
    echo "[!] DA TAO FILE .env. HAY KIEM TRA CAC THAM SO TRONG DO."
fi

# 5. Kiem tra node_modules
echo "[+] Dang kiem tra thu vien (node_modules)..."
if [ ! -d "node_modules" ]; then
    echo "[!] Khong tim thay node_modules. Dang cai dat (npm install)..."
    npm install
    if [ $? -ne 0 ]; then
        echo "[X] Loi khi cai dat thu vien."
        read -p "Nhan Enter de thoat..."
        exit 1
    fi
fi

# 6. Kiem tra Docker
SKIP_DOCKER=false
if ! command -v docker &> /dev/null; then
    echo "[!] Khong tim thay Docker."
    echo ""
    echo "[LUA CHON]:"
    echo "[1] Tu dong tai Docker Desktop (Homebrew - macOS)"
    echo "[2] Bo qua Docker (Dung Cloud DB / SQLite)"
    echo ""
    read -p "Nhap lua chon cua ban (1/2): " docker_choice
    
    if [ "$docker_choice" == "1" ]; then
        if [[ "$OSTYPE" == "darwin"* ]]; then
            if ! command -v brew &> /dev/null; then
                echo "[X] Khong tim thay Homebrew. Vui long cai thu cong tai: https://brew.sh/"
                read -p "Nhan Enter de thoat..."
                exit 1
            fi
            brew install --cask docker
            echo "[!] Vui long mo Docker Desktop va chay lai file nay."
            read -p "Nhan Enter de tiep tuc..."
            exit 0
        else
            echo "[X] Tu dong cai dat chi ho tro macOS. Vui long cai Docker thu cong."
            SKIP_DOCKER=true
        fi
    else
        SKIP_DOCKER=true
    fi
fi

# 7. Start DB
if [ "$SKIP_DOCKER" = false ]; then
    echo "[+] Dang khoi dong Database (Docker)..."
    npm run db:up
    if [ $? -ne 0 ]; then
        echo "[!] Docker bi loi hoac chua mo."
        read -p "Dung Cloud DB/SQLite thay the? (y/n): " skip_db
        if [ "$skip_db" == "y" ]; then
            SKIP_DOCKER=true
        else
            exit 1
        fi
    fi
fi

# 8. Prisma Sync (Forced 6.4.1)
echo "[+] Dang cap nhat Prisma Client (v6.4.1)..."
npx prisma@6.4.1 generate
if [ $? -ne 0 ]; then
    echo "[X] Loi prisma generate."
    read -p "Nhan Enter de thoat..."
    exit 1
fi

echo "[+] BUOC TIEP THEO: Dong bo hoa Database..."
echo "[!] Neu cua so bi dong ngay sau buoc nay, vui long bao cho toi."
read -p "Nhan Enter de tiep tuc..."

echo "[+] Dang dong bo hoa Database (Prisma DB Push)..."
npx prisma@6.4.1 db push
DB_ERROR=$?

echo ""
echo "[+] Ket qua dong bo Database: $DB_ERROR (0 la thanh cong)"

if [ $DB_ERROR -ne 0 ]; then
    echo ""
    echo "[!] LOI: Khong the ket noi den Database (Local hoac Cloud)."
    echo "[?] BAN CO MUON TU DONG CHUYEN SANG DUNG SQLITE KHONG?"
    echo "    (SQLite se dung file noi bo, khong can Docker)"
    read -p "Chuyen sang SQLite? (y/n): " use_sqlite
    if [ "$use_sqlite" == "y" ]; then
        node scripts/switch-to-sqlite.js
        echo "[!] DA CHUYEN DOI XONG. Dang thu dong bo lai..."
        npx prisma@6.4.1 db push
        DB_ERROR=$?
    else
        read -p "Tiep tuc chay App ma khong co DB? (y/n): " ignore_db
        if [ "$ignore_db" != "y" ]; then
            exit 1
        fi
    fi
fi

# 9. Seed Data Prompt
if [ $DB_ERROR -eq 0 ]; then
    echo ""
    read -p "Ban co muon nap du lieu mau (Seed Data) de tao tai khoan OWNER/ADMIN khong? (y/n): " seed_data
    if [ "$seed_data" == "y" ]; then
        echo "[+] Dang nap du lieu mau..."
        npx prisma@6.4.1 db seed
    fi
fi

# 10. Start App
echo ""
echo "[+] MOI THU DA SAN SANG!"
echo "[+] Dang khoi dong App tai http://localhost:3000"
echo ""
npm run dev
if [ $? -ne 0 ]; then
    echo "[X] App dung dot ngot."
    read -p "Nhan Enter de tiep tuc..."
fi
