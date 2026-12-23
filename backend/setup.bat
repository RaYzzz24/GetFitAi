@echo off
REM GetFit AI Backend Setup Script for Windows
REM This script automates the backend setup process

echo ================================
echo 🚀 GetFit AI MongoDB Backend Setup
echo ================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do (
    echo ✅ Node.js found: %%i
)
echo.

REM Navigate to backend directory
cd backend

REM Check if package.json exists
if not exist "package.json" (
    echo ❌ package.json not found in backend directory
    exit /b 1
)

echo 📦 Installing backend dependencies...
call npm install

echo.
echo ✅ Dependencies installed!
echo.

REM Check if .env exists
if not exist ".env" (
    echo ⚠️  .env file not found
    echo 📝 Creating .env from .env.example...
    copy .env.example .env
    echo ✅ .env created - Please edit it with your MongoDB connection string
    echo.
    echo 📖 Instructions:
    echo    1. Open .env file
    echo    2. Set MONGODB_URI:
    echo       - Local: mongodb://localhost:27017/getfit-ai
    echo       - Atlas: mongodb+srv://user:password@cluster.mongodb.net/getfit-ai
    echo    3. Set JWT_SECRET to a strong random string
    echo.
)

echo ================================
echo ✅ Backend Setup Complete!
echo ================================
echo.
echo 🎯 Next Steps:
echo 1. Edit backend\.env with your MongoDB connection
echo 2. Make sure MongoDB is running (mongod)
echo 3. Run: npm run dev
echo.
echo Backend will run on: http://localhost:5000
echo 📖 Read: backend\README.md for detailed documentation
echo.
pause
