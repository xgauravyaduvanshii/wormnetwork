#!/bin/bash
# Tunnels God-Mode Client Launcher

echo "======================================"
echo "    Starting Tunnels Desktop Client   "
echo "======================================"

# Start Local Node Integration Server
echo "Starting Native Integration Backend on port 3001..."
cd /home/ubuntu/workspace/tunnels/client
node local-server.js &
BACKEND_PID=$!

# Start React Desktop UI
echo "Starting Graphical Client Interface on port 3000..."
cd /home/ubuntu/workspace/tunnels/client-ui
npm run dev -- --host &
FRONTEND_PID=$!

echo "======================================"
echo "   Client Online! Press Ctrl+C to Exit"
echo "======================================"

# Trap ctrl-c and call cleanup
trap cleanup INT

function cleanup() {
  echo ""
  echo "Shutting down Client Services..."
  kill $BACKEND_PID
  kill $FRONTEND_PID || true
  exit
}

wait $BACKEND_PID $FRONTEND_PID
