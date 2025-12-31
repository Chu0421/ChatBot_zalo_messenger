# Docker Compose Setup Script
# Start PostgreSQL database for Chat Assistant

Write-Host "DOCKER COMPOSE SETUP - CHAT ASSISTANT DATABASE" -ForegroundColor Cyan
Write-Host "============================================================"

# Step 1: Check Docker
Write-Host "`n[Step 1] Checking Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "[OK] Docker installed: $dockerVersion" -ForegroundColor Green
}
catch {
    Write-Host "[FAIL] Docker not found! Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "   Download: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check if Docker is running
try {
    docker ps | Out-Null
    Write-Host "[OK] Docker is running" -ForegroundColor Green
}
catch {
    Write-Host "[FAIL] Docker is not running! Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Step 2: Stop existing containers
Write-Host "`n[Step 2] Stopping existing containers..." -ForegroundColor Yellow
docker-compose down 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Old containers stopped" -ForegroundColor Green
}
else {
    Write-Host "[INFO] No existing containers to stop" -ForegroundColor Gray
}

# Step 3: Start containers
Write-Host "`n[Step 3] Starting PostgreSQL container..." -ForegroundColor Yellow
docker-compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Containers started successfully!" -ForegroundColor Green
}
else {
    Write-Host "[FAIL] Failed to start containers" -ForegroundColor Red
    exit 1
}

# Step 4: Wait for PostgreSQL to be ready
Write-Host "`n[Step 4] Waiting for PostgreSQL to initialize..." -ForegroundColor Yellow
$maxAttempts = 30
$attempt = 0

while ($attempt -lt $maxAttempts) {
    $attempt++
    
    $health = docker inspect --format='{{.State.Health.Status}}' chat-postgres 2>$null
    
    if ($health -eq "healthy") {
        Write-Host "[OK] PostgreSQL is ready!" -ForegroundColor Green
        break
    }
    
    Write-Host "   Attempt $attempt/$maxAttempts - Status: $health" -ForegroundColor Gray
    Start-Sleep -Seconds 2
}

if ($attempt -eq $maxAttempts) {
    Write-Host "[FAIL] PostgreSQL failed to start in time" -ForegroundColor Red
    Write-Host "`nContainer logs:" -ForegroundColor Yellow
    docker logs chat-postgres --tail 20
    exit 1
}

# Step 5: Verify database and data
Write-Host "`n[Step 5] Verifying database and data..." -ForegroundColor Yellow

$env:PGPASSWORD = "postgres123"

# Count brands
$brands = docker exec chat-postgres psql -U postgres -d chat_assistant_db -t -c "SELECT COUNT(*) FROM brands;" 2>&1
# Count categories  
$categories = docker exec chat-postgres psql -U postgres -d chat_assistant_db -t -c "SELECT COUNT(*) FROM categories;" 2>&1
# Count products
$products = docker exec chat-postgres psql -U postgres -d chat_assistant_db -t -c "SELECT COUNT(*) FROM products;" 2>&1
# Count promotions
$promotions = docker exec chat-postgres psql -U postgres -d chat_assistant_db -t -c "SELECT COUNT(*) FROM promotions;" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Database initialized successfully!" -ForegroundColor Green
    Write-Host "`nData Summary:" -ForegroundColor Cyan
    Write-Host "   Brands:     $($brands.Trim())" -ForegroundColor White
    Write-Host "   Categories: $($categories.Trim())" -ForegroundColor White
    Write-Host "   Products:   $($products.Trim())" -ForegroundColor White
    Write-Host "   Promotions: $($promotions.Trim())" -ForegroundColor White
}
else {
    Write-Host "[FAIL] Database verification failed" -ForegroundColor Red
    exit 1
}

# Step 6: Test connection from Node.js
Write-Host "`n[Step 6] Testing Node.js connection..." -ForegroundColor Yellow
Push-Location "services\ai-service"

if (Test-Path "test-db.js") {
    $testResult = node test-db.js 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Node.js connection successful!" -ForegroundColor Green
        Write-Host $testResult
    }
    else {
        Write-Host "[WARN] Node.js connection test failed" -ForegroundColor Yellow
        Write-Host $testResult
    }
}
else {
    Write-Host "[INFO] Skipping Node.js test (test-db.js not found)" -ForegroundColor Gray
}

Pop-Location

# Summary
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "SETUP COMPLETE!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan

Write-Host "`nServices Running:" -ForegroundColor Cyan
Write-Host "   PostgreSQL:  localhost:5432" -ForegroundColor White
Write-Host "   Database:    chat_assistant_db" -ForegroundColor White
Write-Host "   Username:    postgres" -ForegroundColor White
Write-Host "   Password:    postgres123" -ForegroundColor White

Write-Host "`nUseful Commands:" -ForegroundColor Cyan
Write-Host "   View logs:        docker-compose logs -f postgres" -ForegroundColor Gray
Write-Host "   Stop containers:  docker-compose stop" -ForegroundColor Gray
Write-Host "   Start containers: docker-compose start" -ForegroundColor Gray
Write-Host "   Remove all:       docker-compose down -v" -ForegroundColor Gray
Write-Host "   Restart:          docker-compose restart" -ForegroundColor Gray

Write-Host "`nNext Steps:" -ForegroundColor Cyan
Write-Host "   1. cd services\ai-service" -ForegroundColor White
Write-Host "   2. node test-products-service.js" -ForegroundColor White
Write-Host "   3. node src\index.js" -ForegroundColor White

Write-Host "`nDatabase is ready for use!" -ForegroundColor Green
