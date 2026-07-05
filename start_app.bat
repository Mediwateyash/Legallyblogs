@echo off
echo Starting LegalEagle Law Forum System...

echo Starting ML Service (Port 8000)...
start "LegalEagle ML Service" cmd /k "cd ml_model && pip install -r requirements.txt && python app.py"

echo Starting Backend Server (Port 5000)...
start "LegalEagle Backend" cmd /k "cd backend && npm start"

echo Starting Frontend (Port 5173)...
start "LegalEagle Frontend" cmd /k "cd client && npm run dev"

echo All services started!
echo Access frontend at: http://localhost:5173
