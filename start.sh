#!/usr/bin/env bash

# InvoiceForge - Start Server & Open Browser
set -e

# Change to script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

BACKEND_PORT=3001
FRONTEND_PORT=4321
FRONTEND_URL="http://localhost:$FRONTEND_PORT"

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

# Vite/Astro would silently move to another port, and the readiness check
# would then hit a different server, so refuse to start instead.
for port in "$BACKEND_PORT" "$FRONTEND_PORT"; do
  if port_in_use "$port"; then
    echo "Error: port $port is already in use. Stop the other process first."
    exit 1
  fi
done

DEV_PID=""
CLEANED=0

# Stop the whole dev process group (bun wrapper + backend + frontend).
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

# 1. Start Backend + Frontend (Bun workspaces)
# set -m gives the dev servers their own process group, so cleanup can kill all of them
echo "Starting backend (port $BACKEND_PORT) and frontend (port $FRONTEND_PORT)..."
set -m
bun run dev &
DEV_PID=$!
set +m

# 2. Wait until BOTH servers answer; fail if the dev process dies or times out
echo "Waiting for services to initialize..."
MAX_RETRIES=60
COUNT=0
until curl -s -o /dev/null -m 2 "http://localhost:$BACKEND_PORT/" \
   && curl -s -o /dev/null -m 2 -w "%{http_code}" "$FRONTEND_URL" | grep -qE "200|301|302|304"; do
  if ! kill -0 "$DEV_PID" 2>/dev/null; then
    echo "Error: dev servers exited. Check the output above."
    exit 1
  fi
  COUNT=$((COUNT + 1))
  if [ $COUNT -ge $MAX_RETRIES ]; then
    echo "Error: services did not respond within ${MAX_RETRIES}s. Check the output above."
    exit 1
  fi
  sleep 1
done

echo ""
echo "InvoiceForge is ready at: $FRONTEND_URL"
echo "API: http://localhost:$BACKEND_PORT/api"
echo "Opening browser..."

# 3. Open in default browser
if command -v xdg-open > /dev/null 2>&1; then
  xdg-open "$FRONTEND_URL" > /dev/null 2>&1 &
elif command -v google-chrome > /dev/null 2>&1; then
  google-chrome "$FRONTEND_URL" > /dev/null 2>&1 &
elif command -v firefox > /dev/null 2>&1; then
  firefox "$FRONTEND_URL" > /dev/null 2>&1 &
fi

echo "Press Ctrl+C to stop all servers."

# Wait for the dev servers; if they crash, propagate their exit code
wait "$DEV_PID"
