#!/usr/bin/env bash

# InvoiceForge - Start Server & Open Browser
set -e

# Change to script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "========================================"
echo " Starting InvoiceForge Development Mode "
echo "========================================"

# Cleanup background processes on exit
cleanup() {
  echo ""
  echo "Shutting down InvoiceForge services..."
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 1. Start Backend (Bun + Vite)
echo "Starting backend (port 3001)..."
(cd backend && bun run dev) &
BACKEND_PID=$!

# 2. Start Frontend (Astro)
echo "Starting frontend (port 4321)..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

# 3. Wait for Frontend to become ready
echo "Waiting for services to initialize..."
FRONTEND_URL="http://localhost:4321"

MAX_RETRIES=30
COUNT=0
while ! curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" | grep -qE "200|301|302|304"; do
  sleep 1
  COUNT=$((COUNT + 1))
  if [ $COUNT -ge $MAX_RETRIES ]; then
    echo "Warning: Services took longer than expected to respond."
    break
  fi
done

echo ""
echo "InvoiceForge is ready at: $FRONTEND_URL"
echo "Opening browser..."

# 4. Open in default browser
if command -v xdg-open > /dev/null 2>&1; then
  xdg-open "$FRONTEND_URL" > /dev/null 2>&1 &
elif command -v google-chrome > /dev/null 2>&1; then
  google-chrome "$FRONTEND_URL" > /dev/null 2>&1 &
elif command -v firefox > /dev/null 2>&1; then
  firefox "$FRONTEND_URL" > /dev/null 2>&1 &
fi

echo "Press Ctrl+C to stop all servers."

# Wait for background jobs
wait "$FRONTEND_PID" "$BACKEND_PID"
