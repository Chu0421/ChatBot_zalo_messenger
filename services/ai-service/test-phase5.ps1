#!/usr/bin/env pwsh
# Quick Test Script for Phase 5 Function Calling
# Run this in a SEPARATE terminal from the AI service

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing Phase 5: AI Function Calling" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if AI service is running
Write-Host "1. Checking if AI service is running..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3005/health" -Method GET
    Write-Host "   ✅ AI Service is running!" -ForegroundColor Green
    Write-Host "   Model: $($health.model)" -ForegroundColor Gray
}
catch {
    Write-Host "   ❌ AI Service is NOT running!" -ForegroundColor Red
    Write-Host "   Please start it with: cd services\ai-service; node src/index.js" -ForegroundColor Red
    exit 1
}

Write-Host "`n2. Testing Function Calling with iPhone search..." -ForegroundColor Yellow

$body = @{
    message             = "Tìm giúp em điện thoại iPhone"
    conversationHistory = @()
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3005/api/v1/chat/send" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body
    
    Write-Host "   ✅ Response received!" -ForegroundColor Green
    Write-Host "`n   AI Response:" -ForegroundColor Cyan
    Write-Host "   $($response.data.content)" -ForegroundColor White
    Write-Host "`n   Intent: $($response.data.intent)" -ForegroundColor Gray
    Write-Host "   Role: $($response.data.role)" -ForegroundColor Gray
    Write-Host "   Mode: $($response.data.mode)" -ForegroundColor Gray
    
    # Check if response mentions iPhone models
    if ($response.data.content -match "iPhone") {
        Write-Host "`n   ✅ Function calling appears to be working!" -ForegroundColor Green
        Write-Host "   (AI mentioned iPhone products from database)" -ForegroundColor Gray
    }
    else {
        Write-Host "`n   ⚠️  Warning: Response doesn't mention iPhone products" -ForegroundColor Yellow
        Write-Host "   Function calling may not be working as expected" -ForegroundColor Yellow
    }
    
}
catch {
    Write-Host "   ❌ Error calling AI service!" -ForegroundColor Red
    Write-Host "   $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n3. Testing price range search..." -ForegroundColor Yellow

$body2 = @{
    message             = "Em muốn tìm điện thoại dưới 10 triệu"
    conversationHistory = @()
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "http://localhost:3005/api/v1/chat/send" `
        -Method POST `
        -ContentType "application/json" `
        -Body $body2
    
    Write-Host "   ✅ Response received!" -ForegroundColor Green
    Write-Host "`n   AI Response:" -ForegroundColor Cyan
    Write-Host "   $($response2.data.content)" -ForegroundColor White
    
}
catch {
    Write-Host "   ❌ Error calling AI service!" -ForegroundColor Red
    Write-Host "   $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✅ Phase 5 Testing Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Check AI service terminal for function call logs" -ForegroundColor White
Write-Host "  2. Look for AI wants to call functions messages" -ForegroundColor White
Write-Host "  3. Verify database queries are executing" -ForegroundColor White
Write-Host "  4. Test more queries from PHASE_5_COMPLETE.md`n" -ForegroundColor White
