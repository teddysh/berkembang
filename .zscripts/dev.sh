#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_DIR"

# Install deps if needed
if [ ! -d "node_modules" ]; then
    echo "[DEV] Installing dependencies..."
    bun install
fi

# Setup DB
echo "[DEV] Setting up database..."
bun run db:push

# Run the keep-alive dev server loop
echo "[DEV] Starting development server with keep-alive..."
while true; do
    echo "[DEV] Starting Next.js server..."
    bun run dev
    echo "[DEV] Server exited, restarting in 2s..."
    sleep 2
done
