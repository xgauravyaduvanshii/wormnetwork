#!/bin/bash
# Tunnels God-Mode Launcher

echo "======================================"
echo "    Starting Tunnels Control Node     "
echo "======================================"

# Start Backend
echo "Starting Backend API on port 4000..."
cd /home/ubuntu/workspace/tunnels/backend
npm install
node server.js &
BACKEND_PID=$!

# Start Frontend
echo "Starting Admin Panel on port 5173..."
cd /home/ubuntu/workspace/tunnels/admin-panel
npm install
npm run dev -- --host &
FRONTEND_PID=$!

echo "======================================"
echo "   Systems Online! Press Ctrl+C to Exit "
echo "======================================"

# Trap ctrl-c and call cleanup
trap cleanup INT

function cleanup() {
  echo ""
  echo "Shutting down..."
  kill $BACKEND_PID
  kill $FRONTEND_PID || true
  exit
}

wait $BACKEND_PID $FRONTEND_PID
