@echo off
setlocal enabledelayedexpansion

title AgriSystem Starter
echo ==========================================
echo    DANG KHOI DONG HE THONG NONG NGHIEP
echo ==========================================
echo.

:: 0. Kiem tra .env
if not exist ".env" (
    echo [!] Khong tim thay file .env.
    echo [>] Dang tao file .env tu .env.example...
    copy .env.example .env
    echo [!] VUI LONG MO FILE .env DE CAU HINH CAC KEY CAN THIET.
    echo.
)

:: 1. Kiem tra Node Modules
if not exist "node_modules\" (
    echo [!] Khong tim thay node_modules.
    echo [>] Dang cai dat cac thu vien (npm install)...
    call npm install
    if !ERRORLEVEL! NEQ 0 (
        echo [X] Loi khi cai dat thu vien.
        pause
        exit /b
    )
)

:: 2. Kiem tra Docker
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong tim thay Docker tren may nay.
    echo.
    echo [LUA CHON]:
    echo [1] Tu dong tai va cai dat Docker (Yeu cau quyen Admin)
    echo [2] Bo qua Docker (Dung Cloud Database nhu Neon/Supabase)
    echo.
    set /p choice="Nhap lua chon cua ban (1/2): "
    
    if "!choice!"=="1" (
        powershell -Command "Start-Process -FilePath 'powershell' -ArgumentList 'winget install -e --id Docker.DockerDesktop --accept-package-agreements' -Verb RunAs"
        echo [!] Sau khi cai xong Docker, hay chay lai file nay.
        pause
        exit /b
    ) else (
        echo [+] Ban da chon dung Cloud Database.
        echo [!] Hay chac chan DATABASE_URL trong .env da duoc cau hinh dung.
        goto :prisma_gen
    )
)

:: 3. Khoi dong Database (Docker)
echo [+] Dang kiem tra va khoi dong Database (Docker)...
call npm run db:up
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong the chay Docker. Co the do Docker Desktop chua mo hoac bi loi.
    set /p skip_docker="Ban co muon bo qua Docker va dung Cloud DB khong? (y/n): "
    if /i "!skip_docker!"=="y" (
        goto :prisma_gen
    ) else (
        pause
        exit /b
    )
)

:prisma_gen
:: 4. Prisma Generate
echo [+] Dang cap nhat Database Client (Prisma)...
call npx prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo [!] Loi khi chay prisma generate. Vui long kiem tra DATABASE_URL trong .env
    pause
    exit /b
)

:: 5. Chay App
echo.
echo [+] MOI THU DA SAN SANG!
echo [+] Dang khoi dong Giao dien tai http://localhost:3000
echo.
call npm run dev
pause
