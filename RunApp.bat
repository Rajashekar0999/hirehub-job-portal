@echo off
echo Starting Backend Server...
start cmd /k "cd backend && title Backend (Server) && node server.js"

echo Starting Frontend Server...
start cmd /k "cd frontend && title Frontend (React) && npm start"

echo Both servers are starting... You can leave these two black windows open while developing.
