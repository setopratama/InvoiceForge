#!/usr/bin/env bash

# InvoiceForge - Start Dev Server & Open Browser
# One Vite server serves the React app (/) and the Hono API (/api).
set -e

# Change to script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

PORT=4321
APP_URL="http://localhost:$PORT"

# Options: --host = also listen on the network (default: localhost only)
for arg in "$@"; do
  case "$arg" in
    --host) export INVOICEFORGE_HOST=1 ;;
    *) echo "Unknown option: $arg (supported: --host)"; exit 1 ;;
  esac
done

echo "========================================"
echo " Starting InvoiceForge Development Mode "
echo "========================================"

# True if something is already listening on the port (bash builtin, no lsof needed)
port_in_use() {
  (echo > "/dev/tcp/127.0.0.1/$1") >/dev/null 2>&1
}

# Vite would silently move to another port, and the readiness check
# would then hit a different server, so refuse to start instead.
if port_in_use "$PORT"; then
  echo "Error: port $PORT is already in use. Stop the other process first."
  exit 1
fi

DEV_PID=""
CLEANED=0

# Stop the whole dev process group (bun + vite and its children).
# Runs once even though both INT/TERM and EXIT traps fire.
cleanup() {
  [ "$CLEANED" -eq 1 ] && return
  CLEANED=1
  echo ""
  echo "Shutting down InvoiceForge services..."
  if [ -n "$DEV_PID" ] && kill -0 "$DEV_PID" 2>/dev/null; then
    kill -- "-$DEV_PID" 2>/dev/null || kill "$DEV_PID" 2>/dev/null || true
    wait "$DEV_PID" 2>/dev/null || true
  fi
}

trap 'cleanup; exit 0' INT TERM
trap cleanup EXIT

# Install workspace dependencies once (single bun.lock at root)
if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  bun install || exit 1
fi

# 1. Start the dev server (React app + Hono API, same port)
# set -m gives the dev server its own process group, so cleanup can kill all of it
echo "Starting InvoiceForge on port $PORT..."
set -m
bun run dev &
DEV_PID=$!
set +m

# 2. Wait until the app and the API both answer; fail if the process dies or times out
echo "Waiting for services to initialize..."
MAX_RETRIES=60
COUNT=0
until curl -s -o /dev/null -m 2 "$APP_URL/api" \
   && curl -s -o /dev/null -m 2 -w "%{http_code}" "$APP_URL/" | grep -qE "200|301|302|304"; do
  if ! kill -0 "$DEV_PID" 2>/dev/null; then
    echo "Error: dev server exited. Check the output above."
    exit 1
  fi
  COUNT=$((COUNT + 1))
  if [ $COUNT -ge $MAX_RETRIES ]; then
    echo "Error: server did not respond within ${MAX_RETRIES}s. Check the output above."
    exit 1
  fi
  sleep 1
done

echo ""
echo "InvoiceForge is ready at: $APP_URL"
echo "API: $APP_URL/api"
echo "Opening browser..."

# 3. Open in default browser
if command -v xdg-open > /dev/null 2>&1; then
  xdg-open "$APP_URL" > /dev/null 2>&1 &
elif command -v google-chrome > /dev/null 2>&1; then
  google-chrome "$APP_URL" > /dev/null 2>&1 &
elif command -v firefox > /dev/null 2>&1; then
  firefox "$APP_URL" > /dev/null 2>&1 &
fi

echo "Press Ctrl+C to stop the server."

# Wait for the dev server; if it crashes, propagate its exit code
wait "$DEV_PID"
