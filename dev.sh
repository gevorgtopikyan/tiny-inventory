#!/bin/bash

set -e

echo "🚀 Starting Knostic Development Setup..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
  echo "❌ .env file not found! Please copy .env.example to .env first."
  echo "Run: cp .env.example .env"
  exit 1
fi

# Export environment variables from .env
echo "📄 Loading environment variables..."
export $(grep -v '^#' .env | xargs)

# Install server dependencies (for IDE support)
echo "📦 Installing server dependencies (for IDE)..."
cd server && npm install && npm run prisma:generate && cd ..
echo "✅ Server dependencies installed locally"
echo ""

# Install web dependencies (for IDE support)
echo "📦 Installing web dependencies (for IDE)..."
cd web && npm install && cd ..
echo "✅ Web dependencies installed locally"
echo ""

# Start Docker services
echo "🐳 Starting Docker services..."
echo "   Docker will use named volumes for its own node_modules..."
echo ""
docker compose up --build
