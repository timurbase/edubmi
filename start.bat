@echo off
title EduBMI - Loyiha Ishga Tushuruvchi
color 0A

echo ============================================
echo     EduBMI Loyiha Ishga Tushurmoqda...
echo ============================================
echo.

:: ---- Papkalarni tekshirish ----
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

if not exist "%BACKEND%\manage.py" (
    echo [XATO] Backend papkasi topilmadi: %BACKEND%
    pause
    exit /b 1
)

if not exist "%FRONTEND%\package.json" (
    echo [XATO] Frontend papkasi topilmadi: %FRONTEND%
    pause
    exit /b 1
)

:: ---- Virtual muhitni tekshirish ----
echo [1/4] Virtual muhit tekshirilmoqda...
if exist "%BACKEND%\venv\Scripts\activate.bat" (
    set "VENV=%BACKEND%\venv"
) else if exist "%ROOT%venv\Scripts\activate.bat" (
    set "VENV=%ROOT%venv"
) else (
    echo [!] Virtual muhit topilmadi. Yangi yaratilmoqda...
    python -m venv "%BACKEND%\venv"
    set "VENV=%BACKEND%\venv"
)

:: ---- Backend kutubxonalarini o'rnatish ----
echo [2/4] Backend kutubxonalari tekshirilmoqda...
call "%VENV%\Scripts\activate.bat"
pip install -q -r "%BACKEND%\requirements.txt"
echo     [OK] Backend tayyor.

:: ---- Migratsiyalarni bajarish ----
echo [3/4] Migratsiyalar bajarilmoqda...
python "%BACKEND%\manage.py" migrate --run-syncdb 2>nul
echo     [OK] Migratsiyalar bajarildi.

:: ---- Frontend kutubxonalarini tekshirish ----
echo [4/4] Frontend kutubxonalari tekshirilmoqda...
if not exist "%FRONTEND%\node_modules" (
    echo [!] node_modules topilmadi. O'rnatilmoqda...
    pushd "%FRONTEND%"
    npm install
    popd
)
echo     [OK] Frontend tayyor.

echo.
echo ============================================
echo   Serverlar ishga tushurulmoqda...
echo ============================================
echo.

:: ---- Django Backend serverini yangi oynada ishga tushurish ----
echo [>>] Backend server: http://127.0.0.1:8001
start "Django Backend (8001)" cmd /k "cd /d "%BACKEND%" && call "%VENV%\Scripts\activate.bat" && python manage.py runserver 8001"

:: 2 soniya kutish (backend tayyor bo'lsin)
timeout /t 2 /nobreak >nul

:: ---- Vite Frontend serverini yangi oynada ishga tushurish ----
echo [>>] Frontend server: http://localhost:5173
start "Vite Frontend (5173)" cmd /k "cd /d "%FRONTEND%" && npm run dev"

echo.
echo ============================================
echo   Barcha serverlar ishga tushdi!
echo   Backend:  http://127.0.0.1:8001
echo   Frontend: http://localhost:5173
echo ============================================
echo.
echo   Brauzer ochilmoqda...
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo   [Ushbu oynani yopishingiz mumkin]
echo   Serverni to'xtatish uchun: tegishli CMD oynasini yoping
echo.
pause
