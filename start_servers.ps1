Write-Host "Starting the Enterprise School Management System..."
Write-Host "Spawning 4 separate terminal windows for the services..."

$projectPath = $PSScriptRoot

# Start the Isolated Database (Port 3307)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting Isolated Database (Port 3307)...' -ForegroundColor Blue; C:\xampp\mysql\bin\mysqld.exe --defaults-file=`"$projectPath\my-alt.ini`""

# Start Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath\backend'; Write-Host 'Starting Backend API (Port 4000)...' -ForegroundColor Green; npm install; npm run dev"

# Start Analytics Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath\analytics-service'; Write-Host 'Starting Analytics Service (Port 5000)...' -ForegroundColor Cyan; pip install -r requirements.txt; python -m uvicorn main:app --reload --port 5000"

# Start Ledger Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath\ledger-service'; Write-Host 'Starting Ledger Service (Port 6000)...' -ForegroundColor Yellow; npm install; npm run dev"

# Start Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath\frontend'; Write-Host 'Starting Frontend UI (Port 3000)...' -ForegroundColor Magenta; npm install; npm run dev"

Write-Host "Successfully launched all 4 application layers. Please ensure MySQL is already running on port 3306." -ForegroundColor Green
