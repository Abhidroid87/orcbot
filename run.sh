#!/bin/bash

# Function to kill background processes on exit
cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID
    exit
}

trap cleanup SIGINT

echo "Starting Backend (FastAPI)..."
source venv/bin/activate
python3 -m backend.main &
BACKEND_PID=$!

echo "Starting Frontend (Vite)..."
cd frontend
npm run dev &
FRONTEND_PID=$!

echo "------------------------------------------------"
echo "Browser Agent Web UI is starting!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo "------------------------------------------------"

# Wait for processes to finish
wait
