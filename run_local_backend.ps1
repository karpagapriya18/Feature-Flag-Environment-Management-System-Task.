$ErrorActionPreference = "Stop"

Write-Host "Starting FlagPilot backend on http://localhost:8000" -ForegroundColor Cyan

if (-not (Test-Path ".venv\Scripts\python.exe")) {
  py -3 -m venv .venv
}

.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

$env:DATABASE_URL = $env:DATABASE_URL
if (-not $env:DATABASE_URL) {
  $env:DATABASE_URL = "mysql+pymysql://flag_admin:flag_password@localhost:3306/feature_flags"
}

.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe -m app.seed
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 0.0.0.0 --port 8000
