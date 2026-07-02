@echo off
chcp 65001 >nul
title NEO-RPG ADMIN PANEL
color 0E
setlocal enabledelayedexpansion

:: Переменная для хранения PID сервера
set SERVER_PID=

:menu
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                                                              ║
echo ║          ███╗   ██╗███████╗ ██████╗                         ║
echo ║          ████╗  ██║██╔════╝██╔═══██╗                        ║
echo ║          ██╔██╗ ██║█████╗  ██║   ██║                        ║
echo ║          ██║╚██╗██║██╔══╝  ██║   ██║                        ║
echo ║          ██║ ╚████║███████╗╚██████╔╝                        ║
echo ║          ╚═╝  ╚═══╝╚══════╝ ╚═════╝                         ║
echo ║                                                              ║
echo ║              ██████╗ ██████╗  ██████╗                       ║
echo ║              ██╔══██╗██╔══██╗██╔════╝                       ║
echo ║              ██████╔╝██████╔╝██║  ███╗                      ║
echo ║              ██╔═══╝ ██╔══██╗██║   ██║                      ║
echo ║              ██║     ██║  ██║╚██████╔╝                      ║
echo ║              ╚═╝     ╚═╝  ╚═╝ ╚═════╝                       ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo  ┌─────────────────────────────────────────────────────────────┐
echo  │  🎮 NEO-RPG & DUNGEONS — АДМИН-ПАНЕЛЬ                    │
echo  └─────────────────────────────────────────────────────────────┘
echo.
echo  ╔═══════════════════════════════════════════════════════════╗
echo  ║  [1] ▶  Запустить сервер                                ║
echo  ║  [2] ■  Остановить сервер                              ║
echo  ║  [3] 🔄 Перезапустить сервер                           ║
echo  ║  [4] 📊 Статус сервера                                 ║
echo  ║  [5] 🌐 Открыть сайт в браузере                       ║
echo  ║  [6] 📦 Установить зависимости                        ║
echo  ║  [7] 🗑️  Очистить кэш                                ║
echo  ║  [8] 📋 Показать логи                                 ║
echo  ║  [9] ❌ Выход                                         ║
echo  ╚═══════════════════════════════════════════════════════════╝
echo.
echo  ─────────────────────────────────────────────────────────────
echo   ⚡ Текущий статус: %status%
echo  ─────────────────────────────────────────────────────────────
echo.

set /p choice="Выберите действие (1-9): "

if "%choice%"=="1" goto start_server
if "%choice%"=="2" goto stop_server
if "%choice%"=="3" goto restart_server
if "%choice%"=="4" goto server_status
if "%choice%"=="5" goto open_browser
if "%choice%"=="6" goto install_deps
if "%choice%"=="7" goto clear_cache
if "%choice%"=="8" goto show_logs
if "%choice%"=="9" goto exit

echo ❌ Неверный выбор!
timeout /t 2 >nul
goto menu

:start_server
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   🚀 ЗАПУСК СЕРВЕРА                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Проверяем Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [❌] Node.js не найден!
    echo.
    echo Установите Node.js: https://nodejs.org/
    echo.
    pause
    goto menu
)

:: Проверяем server.js
if not exist "server.js" (
    echo [❌] server.js не найден!
    echo.
    pause
    goto menu
)

:: Проверяем зависимости
if not exist "node_modules" (
    echo [📦] Установка зависимостей...
    call npm install
    echo.
)

:: Проверяем, не запущен ли уже сервер
tasklist /fi "imagename eq node.exe" | find "node.exe" >nul
if %errorlevel% equ 0 (
    echo [⚠️] Сервер уже запущен!
    echo.
    echo Чтобы перезапустить, используйте пункт 3
    echo.
    pause
    goto menu
)

echo [✅] Запуск сервера...
echo.
echo ════════════════════════════════════════════════════════════════
echo.

:: Запускаем сервер в том же окне, но в фоновом режиме
start /b node server.js

:: Ждём 2 секунды
timeout /t 2 /nobreak >nul

echo.
echo ════════════════════════════════════════════════════════════════
echo.
echo [✅] Сервер запущен!
echo.
echo 🔗 http://localhost:3000
echo.
echo 📌 Сервер работает в фоновом режиме
echo 📌 Для остановки используйте пункт 2
echo.
set status=🟢 Онлайн
pause
goto menu

:stop_server
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   ⛔ ОСТАНОВКА СЕРВЕРА                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

taskkill /f /im node.exe >nul 2>nul

if %errorlevel% equ 0 (
    echo [✅] Сервер остановлен!
    set status=🔴 Офлайн
) else (
    echo [ℹ️] Сервер не был запущен
    set status=⚫ Неактивен
)

echo.
pause
goto menu

:restart_server
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                  🔄 ПЕРЕЗАПУСК СЕРВЕРА                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [⏳] Остановка сервера...
taskkill /f /im node.exe >nul 2>nul
timeout /t 2 /nobreak >nul

echo [⏳] Запуск сервера...
start /b node server.js
timeout /t 2 /nobreak >nul

echo.
echo [✅] Сервер перезапущен!
echo.
echo 🔗 http://localhost:3000
echo.
set status=🟢 Онлайн
pause
goto menu

:server_status
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   📊 СТАТУС СЕРВЕРА                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

tasklist /fi "imagename eq node.exe" | find "node.exe" >nul
if %errorlevel% equ 0 (
    echo  ┌─────────────────────────────────────────────────────────┐
    echo  │  🟢 СТАТУС: СЕРВЕР ЗАПУЩЕН                            │
    echo  └─────────────────────────────────────────────────────────┘
    set status=🟢 Онлайн
    
    echo.
    echo  📊 Информация:
    echo  ─────────────────────────────────────────────────────────
    netstat -ano | find ":3000" | find "LISTENING" >nul
    if %errorlevel% equ 0 (
        echo  🌐 Порт 3000: АКТИВЕН
        echo  🔗 http://localhost:3000
    ) else (
        echo  ⚠️ Порт 3000: НЕ АКТИВЕН
    )
    
    :: Показываем PID
    for /f "tokens=5" %%a in ('netstat -ano ^| find ":3000" ^| find "LISTENING"') do (
        echo  📌 PID: %%a
    )
    
) else (
    echo  ┌─────────────────────────────────────────────────────────┐
    echo  │  🔴 СТАТУС: СЕРВЕР ОСТАНОВЛЕН                         │
    echo  └─────────────────────────────────────────────────────────┘
    set status=🔴 Офлайн
)

echo.
echo  📁 Папка: %cd%
echo.
pause
goto menu

:open_browser
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   🌐 ОТКРЫТИЕ САЙТА                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Проверяем запущен ли сервер
tasklist /fi "imagename eq node.exe" | find "node.exe" >nul
if %errorlevel% neq 0 (
    echo ⚠️ Сервер не запущен!
    echo.
    set /p answer="Запустить сервер сейчас? (Y/N): "
    if /i "%answer%"=="Y" (
        echo.
        goto start_server
    )
    pause
    goto menu
)

echo 🔗 Открываю: http://localhost:3000
echo.
start http://localhost:3000
echo [✅] Браузер открыт!
echo.
pause
goto menu

:install_deps
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                 📦 УСТАНОВКА ЗАВИСИМОСТЕЙ                  ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [❌] Node.js не найден!
    echo.
    pause
    goto menu
)

if exist "node_modules" (
    echo [⚠️] Папка node_modules уже существует.
    echo.
    set /p answer="Переустановить зависимости? (Y/N): "
    if /i not "%answer%"=="Y" (
        echo [ℹ️] Установка отменена.
        pause
        goto menu
    )
    echo [🗑️] Удаление старых зависимостей...
    rmdir /s /q node_modules
    del package-lock.json 2>nul
    echo.
)

echo [📦] Установка зависимостей...
echo.
echo ════════════════════════════════════════════════════════════════
echo.

call npm install

echo.
echo ════════════════════════════════════════════════════════════════
echo.

if %errorlevel% equ 0 (
    echo.
    echo [✅] Зависимости установлены!
) else (
    echo.
    echo [❌] Ошибка установки!
)

echo.
pause
goto menu

:clear_cache
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                  🗑️  ОЧИСТКА КЭША                          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Останавливаем сервер
taskkill /f /im node.exe >nul 2>nul

echo [🗑️] Удаление node_modules...
if exist "node_modules" rmdir /s /q node_modules

echo [🗑️] Удаление package-lock.json...
if exist "package-lock.json" del package-lock.json

echo [🗑️] Очистка кэша npm...
call npm cache clean --force

echo.
echo [✅] Кэш очищен!
echo.
pause
goto menu

:show_logs
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   📋 ПОСЛЕДНИЕ ЛОГИ                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

if exist "logs.txt" (
    echo 📄 Логи из logs.txt:
    echo ─────────────────────────────────────────────────────────────
    echo.
    type logs.txt
) else (
    echo ℹ️ Файл logs.txt не найден
    echo.
    echo Создаю файл logs.txt...
    echo [%date% %time%] Лог-файл создан > logs.txt
    echo [✅] Файл создан!
    echo.
    type logs.txt
)

echo.
echo ─────────────────────────────────────────────────────────────
echo.
set /p answer="Очистить логи? (Y/N): "
if /i "%answer%"=="Y" (
    echo [%date% %time%] Логи очищены > logs.txt
    echo [✅] Логи очищены!
)

echo.
pause
goto menu

:exit
cls
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                     👋 ДО СВИДАНИЯ!                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Если сервер запущен, спрашиваем остановить
tasklist /fi "imagename eq node.exe" | find "node.exe" >nul
if %errorlevel% equ 0 (
    echo.
    echo ⚠️ Сервер всё ещё запущен!
    set /p answer="Остановить сервер перед выходом? (Y/N): "
    if /i "%answer%"=="Y" (
        taskkill /f /im node.exe >nul 2>nul
        echo [✅] Сервер остановлен
    )
)

echo.
echo 👋 До свидания!
timeout /t 2 >nul
exit