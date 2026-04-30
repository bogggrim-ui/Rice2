@echo off
setlocal enabledelayedexpansion

title AgriSystem Production Test (Local)
echo ==========================================
echo    AGRISYSTEM - KIEM TRA BAN BUILD LOCAL
echo ==========================================
echo.
echo [+] Dang chuan bi moi truong san xuat (Production)...
echo.

:: 1. Kiem tra Node Modules
if not exist "node_modules\" (
    echo [>] Dang cai dat thu vien...
    call npm install
)

:: 2. Prisma Generate
echo [>] Dang cap nhat Database Client...
call npx prisma@6.4.1 generate

:: 3. Build App
echo.
echo [!] BAT DAU BUILD UNG DUNG (Vui long doi trong giay lat)...
echo.
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [X] LOI TRONG QUA TRINH BUILD.
    echo [!] Vui long kiem tra cac loi Type hoac logic o tren.
    pause
    exit /b
)

:: 4. Start App
echo.
echo [+] BUILD THANH CONG!
echo [+] Dang khoi dong server Production tai: http://localhost:3000
echo.
echo [TIP]: Ban dang chay ban "Build" - giong het khi push len server.
echo.
call npm run start
pause
