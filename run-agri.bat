@echo off
setlocal enabledelayedexpansion

:: 1. Chuyen vao thu muc dự án
cd /d "%~dp0"

title AgriSystem Starter - Robust Edition
echo ==========================================
echo    DANG KHOI DONG HE THONG NONG NGHIEP
echo ==========================================
echo.

:: 2. Tu dong fix PATH neu thieu Node.js
where node >nul 2>nul
if !ERRORLEVEL! EQU 0 goto :check_power_shell

echo [!] Khong tim thay Node.js trong PATH. Dang thu tim trong cac thu muc mac dinh...
if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=%PATH%;C:\Program Files\nodejs"
    echo [+] Da tim thay Node.js tai C:\Program Files\nodejs
    goto :check_power_shell
)

echo [!] Node.js chua duoc cai dat. Dang thu tai qua winget...
winget install OpenJS.NodeJS.LTS
if !ERRORLEVEL! NEQ 0 (
    echo [X] Khong the tu dong cai dat Node.js. Vui long tai thu cong tai: https://nodejs.org/
    pause
    exit /b
)
echo [+] Da cai dat xong Node.js. VUI LONG MO LAI FILE NAY.
pause
exit /b

:check_power_shell
:: Tu dong sua loi Execution Policy cho PowerShell
powershell -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force" >nul 2>&1

:: 3. Menu Lua chon
echo [?] Ban muon lam gi?
echo [1] Khoi dong ung dung (Mac dinh)
echo [2] SUA LOI (Xoa cache va cai lai moi thu)
echo.
set /p start_choice="Nhap lua chon (1/2) roi nhan Enter: "
if "!start_choice!"=="2" goto :repair_mode
goto :check_env

:repair_mode
echo [>] Dang vao che do SUA LOI...
call node scripts/repair.js
pause
exit /b

:check_env
echo [+] Dang kiem tra file .env...
if exist ".env" goto :check_node_modules
echo [!] Khong tim thay file .env. Dang tao tu file mau...
if not exist ".env.example" (
    echo [X] LOI: Khong tim thay file .env.example!
    pause
    exit /b
)
copy .env.example .env
echo [!] DA TAO FILE .env. HAY KIEM TRA CAC THAM SO TRONG DO.

:check_node_modules
echo [+] Dang kiem tra thu vien (node_modules)...
if exist "node_modules\" goto :check_docker
echo [!] Khong tim thay node_modules. Dang cai dat (npm install)...
call npm install
if !ERRORLEVEL! NEQ 0 (
    echo [X] Loi khi cai dat thu vien.
    pause
    exit /b
)

:check_docker
echo [+] Dang kiem tra Docker...
where docker >nul 2>nul
if !ERRORLEVEL! EQU 0 goto :check_db_up

echo [!] Khong tim thay Docker Desktop.
echo [1] Tu dong tai Docker Desktop (Winget)
echo [2] Bo qua Docker (Dung Cloud DB)
set /p docker_choice="Chon (1/2): "
if "!docker_choice!"=="1" (
    powershell -Command "Start-Process -FilePath 'powershell' -ArgumentList 'winget install -e --id Docker.DockerDesktop --accept-package-agreements' -Verb RunAs"
    echo [!] Vui long chay lai sau khi cai xong Docker.
    pause
    exit /b
)
set SKIP_DOCKER=true
goto :prisma_steps

:check_db_up
if "!SKIP_DOCKER!"=="true" goto :prisma_steps
echo [+] Dang khoi dong Database (Docker)...
call npm run db:up
if !ERRORLEVEL! NEQ 0 (
    echo [!] Docker bi loi hoac chua mo.
    set /p skip_db="Dung Cloud DB thay the? (y/n): "
    if /i "!skip_db!"=="y" set SKIP_DOCKER=true
)

:prisma_steps
echo [+] Dang cap nhat Prisma Client...
call cmd /c npx prisma@6.4.1 generate
if !ERRORLEVEL! NEQ 0 (
    echo [X] Loi prisma generate.
    pause
    exit /b
)

echo [+] BUOC TIEP THEO: Dong bo hoa Database...
echo [!] Neu cua so bi dong ngay sau buoc nay, vui long bao cho toi.
pause

echo [+] Dang dong bo hoa Database (Prisma DB Push)...
:: Dung cmd /c de cach ly lenh, tranh lam sap script chinh
call cmd /c npx prisma@6.4.1 db push
set DB_ERROR=!ERRORLEVEL!

echo.
echo [+] Ket qua dong bo Database: !DB_ERROR! (0 la thanh cong)
echo [!] Dung lai de kiem tra log...
pause

:: Chuyen sang dung GOTO thay vi IF de dam bao on dinh tuyet doi
if !DB_ERROR! NEQ 0 goto :db_failed

echo.
set /p seed_data="Ban co muon nap du lieu mau (Seed Data) de tao tai khoan OWNER/ADMIN khong? (y/n): "
if /i "!seed_data!"=="y" (
    echo [+] Dang nap du lieu mau...
    call cmd /c npx prisma@6.4.1 db seed
)
goto :start_app

:db_failed
echo [!] LOI: Khong the ket noi den Database (Local hoac Cloud).
echo.
echo [?] BAN CO MUON TU DONG CHUYEN SANG DUNG SQLITE KHONG?
echo     (SQLite se dung file noi bo, khong can Docker, khong can Internet)
set /p use_sqlite="Chuyen sang SQLite? (y/n) roi nhan Enter: "
if /i "!use_sqlite!"=="y" goto :do_sqlite_switch

:ask_ignore
set /p ignore_db="Tiep tuc chay App ma khong co DB? (y/n): "
if /i "!ignore_db!"=="y" goto :start_app
exit /b

:do_sqlite_switch
echo [+] Dang thuc hien phau thuat chuyen sang SQLite...
call node scripts/switch-to-sqlite.js
echo [!] DA CHUYEN DOI XONG. Dang thu dong bo lai...
pause
call cmd /c npx prisma@6.4.1 db push
goto :start_app

:start_app
echo.
echo [+] MOI THU DA SAN SANG!
echo [+] Dang khoi dong App tai http://localhost:3000
echo.
pause
call cmd /c npm run dev
if !ERRORLEVEL! NEQ 0 (
    echo [X] App dung dot ngot.
    pause
)
pause
exit /b
