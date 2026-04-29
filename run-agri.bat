@echo off
setlocal enabledelayedexpansion

title AgriSystem Starter
echo ==========================================
echo    DANG KHOI DONG HE THONG NONG NGHIEP
echo ==========================================
echo.

:: 0. Kiem tra Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong tim thay Node.js.
    echo [>] Dang tu dong tai va cai dat Node.js qua winget...
    winget install OpenJS.NodeJS.LTS
    if %ERRORLEVEL% NEQ 0 (
        echo [X] Khong the tu dong cai dat Node.js. Vui long tai thu cong tai: https://nodejs.org/
        pause
        exit /b
    )
    echo [+] Da cai dat xong Node.js. Vui long MO LAI file nay de tiep tuc.
    pause
    exit /b
)

:: Tu dong sua loi Execution Policy cho PowerShell (de chay npx khong bi chan)
powershell -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force" >nul 2>&1

:: Lua chon Repair (Sua loi)
if "%1"=="repair" goto :repair_mode

echo [?] Ban muon lam gi?
echo [1] Khoi dong ung dung (Mac dinh)
echo [2] SUA LOI (Xoa cache va cai lai moi thu)
echo.
set /p start_choice="Nhap lua chon (1/2): "
if "!start_choice!"=="2" goto :repair_mode
goto :normal_start

:repair_mode
call node scripts/repair.js
pause
exit /b

:normal_start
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
where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong tim thay Docker Desktop tren may nay.
    echo.
    echo [LUA CHON]:
    echo [1] Tu dong tai va cai dat Docker Desktop (Yeu cau quyen Admin)
    echo [2] Bo qua Docker (Dung Cloud Database nhu Neon/Supabase)
    echo.
    set /p docker_choice="Nhap lua chon cua ban (1/2): "
    
    if "!docker_choice!"=="1" (
        echo [>] Dang khoi chay trinh cai dat Docker...
        powershell -Command "Start-Process -FilePath 'powershell' -ArgumentList 'winget install -e --id Docker.DockerDesktop --accept-package-agreements' -Verb RunAs"
        echo [!] Sau khi cai xong Docker, hay chay lai file nay.
        pause
        exit /b
    ) else (
        echo [+] Ban da chon dung Cloud Database.
        echo [!] Hay chac chan DATABASE_URL trong .env da duoc cau hinh dung.
        set SKIP_DOCKER=true
        goto :prisma_gen
    )
)

:: 3. Khoi dong Database (Docker)
if not "!SKIP_DOCKER!"=="true" (
    echo [+] Dang kiem tra va khoi dong Database (Docker)...
    call npm run db:up
    if !ERRORLEVEL! NEQ 0 (
        echo [!] Khong thể chay Docker. Co the do Docker Desktop chua mo hoac bi loi.
        set /p skip_docker_after="Ban co muon bo qua Docker va dung Cloud DB khong? (y/n): "
        if /i "!skip_docker_after!"=="y" (
            goto :prisma_gen
        ) else (
            pause
            exit /b
        )
    )
)

:prisma_gen
:: 4. Prisma Generate & DB Sync
echo [+] Dang cap nhat Database Client (Prisma)...
call npx prisma generate
if !ERRORLEVEL! NEQ 0 (
    echo [!] Loi khi chay prisma generate.
    pause
    exit /b
)

echo [+] Dang dong bo hoa cau truc Database (Prisma DB Push)...
call npx prisma db push --skip-generate
if !ERRORLEVEL! NEQ 0 (
    echo.
    echo [!] CANH BAO: Khong the ket noi den Database de dong bo hoa.
    echo [!] Hay chac chan DATABASE_URL trong .env da dung va Database dang chay.
    echo.
    set /p ignore_db="Ban co muon tiep tuc chay App ma khong can DB khong? (y/n): "
    if /i "!ignore_db!"=="n" (
        pause
        exit /b
    )
) else (
    :: 5. Seed Data (Optional)
    echo.
    set /p run_seed="Ban co muon nap du lieu mau (Seed Data) khong? (y/n): "
    if /i "!run_seed!"=="y" (
        echo [+] Dang nap du lieu mau...
        call npm run seed
    )
)

:: 6. Chay App
echo.
echo [+] MOI THU DA SAN SANG!
echo [+] Dang khoi dong Giao dien tai http://localhost:3000
echo.
call npm run dev
if !ERRORLEVEL! NEQ 0 (
    echo [X] App bi dung dot ngot.
    pause
)
pause
