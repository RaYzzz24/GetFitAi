#!/bin/bash

# GetFit AI Backend Setup Script
# This script automates the backend setup process

echo "================================"
echo "🚀 GetFit AI MongoDB Backend Setup"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node -v)"
echo ""

# Navigate to backend directory
cd backend

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found in backend directory"
    exit 1
fi

echo "📦 Installing backend dependencies..."
npm install

echo ""
echo "✅ Dependencies installed!"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found"
    echo "📝 Creating .env from .env.example..."
    cp .env.example .env
    echo "✅ .env created - Please edit it with your MongoDB connection string"
    echo ""
    echo "📖 Instructions:"
    echo "   1. Open .env file"
    echo "   2. Set MONGODB_URI:"
    echo "      - Local: mongodb://localhost:27017/getfit-ai"
    echo "      - Atlas: mongodb+srv://user:password@cluster.mongodb.net/getfit-ai"
    echo "   3. Set JWT_SECRET to a strong random string"
    echo ""
fi

echo "================================"
echo "✅ Backend Setup Complete!"
echo "================================"
echo ""
echo "🎯 Next Steps:"
echo "1. Edit backend/.env with your MongoDB connection"
echo "2. Make sure MongoDB is running (mongod)"
echo "3. Run: npm run dev"
echo ""
echo "Backend will run on: http://localhost:5000"
echo "📖 Read: backend/README.md for detailed documentation"
echo ""
