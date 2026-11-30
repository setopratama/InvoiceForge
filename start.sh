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
  if [ -n "$DEV_PID" ] && kill -0 "$DEV_PID" 2>/dev/null; then
    kill "$DEV_PID" 2>/dev/null || true
  fi
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# Install workspace dependencies once (single bun.lock at root)
if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  bun install || exit 1
fi

# 1. Start Backend + Frontend (Bun workspaces)
echo "Starting backend (port 3001) and frontend (port 4321)..."
bun run dev &
DEV_PID=$!

# 2. Wait for Frontend to become ready; fail fast if dev process died
echo "Waiting for services to initialize..."
FRONTEND_URL="http://localhost:4321"

MAX_RETRIES=30
COUNT=0
while ! curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" | grep -qE "200|301|302|304"; do
  if ! kill -0 "$DEV_PID" 2>/dev/null; then
    echo "Error: dev servers exited. Check the output above."
    exit 1
  fi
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
wait "$DEV_PID"
