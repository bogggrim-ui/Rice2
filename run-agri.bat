@echo off
setlocal enabledelayedexpansion

:: --- TU DONG YEU CAU QUYEN ADMIN ---
:check_Permissions
    net session >nul 2>&1
    if %errorLevel% == 0 (
        goto :admin_tasks
    ) else (
        echo [>] Dang yeu cau quyen Administrator de cai dat Docker...
        powershell -Command "Start-Process -FilePath '%0' -Verb RunAs"
        exit /b
    )

:admin_tasks
title AgriSystem Starter (Admin Mode)
echo ==========================================
echo    DANG KHOI DONG HE THONG NONG NGHIEP
echo ==========================================
echo.

:: 1. Kiem tra Docker
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Khong tim thay Docker tren may.
    echo [>] Dang tu dong tai va cai dat Docker cho ban qua Windows Package Manager...
    echo.
    
    winget install -e --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements
    
    if !ERRORLEVEL! EQU 0 (
        echo.
        echo [OK] Docker Desktop dang duoc cai dat. 
        echo [!] Sau khi cai xong, ban CAN MO Docker Desktop tu Start Menu.
        echo [!] Sau khi icon ca voi hien len o goc man hinh, hay chay lai file nay.
    ) else (
        echo [X] Khong the tu dong cai dat. Vui long tai thu cong tai: https://www.docker.com/products/docker-desktop/
    )
    pause
    exit /b
)

:: 2. Chay Docker Compose
echo [+] Dang khoi dong Database...
cd /d "%~dp0"
call npm run db:up

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [!] Co loi xay ra khi chay Docker. Hay chac chan Docker Desktop dang mo.
    pause
    exit /b
)

:: 3. Chay Next.js
echo.
echo [+] Dang khoi dong Giao dien (Next.js)...
echo.
call npm run dev
pause
