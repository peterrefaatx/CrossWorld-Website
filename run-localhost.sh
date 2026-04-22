#!/bin/bash

echo "Starting CrossWorld Website Development Servers..."
echo ""

# Start backend server in background
echo "Starting Backend Server..."
cd backend && npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to initialize
sleep 3

# Return to root directory
cd ..

# Start frontend server
echo "Starting Frontend Server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Both servers are running..."
echo "Backend: http://localhost:5000"
echo "Frontend: Check terminal output for the URL"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
