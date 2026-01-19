#!/bin/bash

echo "🚀 Starting Backend Server..."
echo "📦 Checking dependencies..."

if [ ! -d "node_modules" ]; then
    echo "⚠️  Dependencies not found. Installing..."
    npm install
fi

echo "✅ Starting server..."
npm run dev
