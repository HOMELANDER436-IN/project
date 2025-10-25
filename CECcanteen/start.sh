#!/bin/bash

# CECcanteen Quick Start Script
# This script helps you get started with CECcanteen quickly

echo "🍽️  CECcanteen - Quick Start Script"
echo "======================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed!"
    echo "📥 Please install Node.js from https://nodejs.org/"
    echo "   Required version: v14.0.0 or higher"
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "❌ npm is not installed!"
    exit 1
fi

echo "✅ npm detected: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "🚀 Starting CECcanteen server..."
echo ""
echo "📌 Access the application at: http://localhost:3000"
echo ""
echo "👨‍🎓 Student Login: Any name + email"
echo "👨‍💼 Admin Login: admin@ceccanteen.com / admin123"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
echo "======================================"
echo ""

# Start the server
npm start
