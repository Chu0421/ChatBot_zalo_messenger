# PostgreSQL Setup Script for Chat Assistant
# Run this after Docker Desktop is running

Write-Host "`n=== PostgreSQL Setup for Chat Assistant ===" -ForegroundColor Cyan
Write-Host "This script will:" -ForegroundColor Yellow
Write-Host "  1. Remove old PostgreSQL container" -ForegroundColor White
Write-Host "  2. Create new container with password" -ForegroundColor White
Write-Host "  3. Import database schema (41 products)" -ForegroundColor White
Write-Host "  4. Test connection`n" -ForegroundColor White

# Check if Docker is running
Write-Host "[1/5] Checking Docker..." -ForegroundColor Cyan
try {
    docker ps | Out-Null
    Write-Host "✅ Docker is running`n" -ForegroundColor Green
}
catch {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and run this script again.`n" -ForegroundColor Yellow
    exit 1
}

# Remove old container
Write-Host "[2/5] Removing old container (if exists)..." -ForegroundColor Cyan
docker stop chat-postgres 2>$null
docker rm chat-postgres 2>$null
Write-Host "✅ Old container removed`n" -ForegroundColor Green

# Create new container
Write-Host "[3/5] Creating PostgreSQL container..." -ForegroundColor Cyan
docker run -d `
    --name chat-postgres `
    -e POSTGRES_PASSWORD=postgres `
    -e POSTGRES_DB=chat_assistant_db `
    -p 5432:5432 `
    postgres:16

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create container`n" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Container created`n" -ForegroundColor Green
Write-Host "⏳ Waiting 30 seconds for PostgreSQL to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Import schema
Write-Host "`n[4/5] Importing database schema..." -ForegroundColor Cyan
Get-Content "$PSScriptRoot\database\schema.sql" | docker exec -i chat-postgres psql -U postgres -d chat_assistant_db

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to import schema`n" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Schema imported`n" -ForegroundColor Green

# Import seed data
Write-Host "[4/5] Importing seed data (41 products)..." -ForegroundColor Cyan
Get-Content "$PSScriptRoot\database\seed.sql" | docker exec -i chat-postgres psql -U postgres -d chat_assistant_db

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to import seed data`n" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Seed data imported`n" -ForegroundColor Green

# Test connection
Write-Host "[5/5] Testing database connection..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\services\ai-service"
node test-db.js

Write-Host "`n=== Setup Complete ===" -ForegroundColor Cyan
Write-Host "Database is ready with 41 products!" -ForegroundColor Green
Write-Host "`nConnection details:" -ForegroundColor Yellow
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  Port: 5432" -ForegroundColor White
Write-Host "  Database: chat_assistant_db" -ForegroundColor White
Write-Host "  User: postgres" -ForegroundColor White
Write-Host "  Password: postgres`n" -ForegroundColor White
