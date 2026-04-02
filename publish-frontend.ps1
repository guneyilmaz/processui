# ProcessModule Frontend Build & Publish Script
# PowerShell betiği

param(
    [string]$OutputPath = "C:\Publish\ProcessModuleUI",
    [string]$Configuration = "production"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ProcessModule Frontend Build Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Proje dizinine git
$ProjectPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectPath

# Node.js ve npm kontrolü
Write-Host "Checking Node.js and npm..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js or npm not found! Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "1. Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm install failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "2. Building Angular project (production mode)..." -ForegroundColor Yellow
npm run build -- --configuration=$Configuration
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "3. Copying files to publish folder..." -ForegroundColor Yellow

# Publish klasörünü temizle
if (Test-Path $OutputPath) {
    Write-Host "   Cleaning existing publish folder..." -ForegroundColor Yellow
    Remove-Item -Path $OutputPath -Recurse -Force
}

# Yeni klasör oluştur
New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null

# Build sonucunu kopyala
$BuildOutput = "$ProjectPath\dist\procces-module-ui\browser"
if (Test-Path $BuildOutput) {
    Copy-Item -Path "$BuildOutput\*" -Destination $OutputPath -Recurse -Force
    Write-Host "✅ Files copied to $OutputPath" -ForegroundColor Green
} else {
    Write-Host "❌ Build output not found at $BuildOutput" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "4. Creating web.config for IIS..." -ForegroundColor Yellow

$webConfigContent = @'
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Angular Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
    <staticContent>
      <remove fileExtension=".json" />
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <mimeMap fileExtension=".woff" mimeType="application/font-woff" />
      <mimeMap fileExtension=".woff2" mimeType="font/woff2" />
    </staticContent>
    <httpProtocol>
      <customHeaders>
        <remove name="X-Powered-By" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
'@

$webConfigContent | Out-File -FilePath "$OutputPath\web.config" -Encoding UTF8
Write-Host "✅ web.config created" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ Frontend published successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Install IIS URL Rewrite Module if not installed" -ForegroundColor White
Write-Host "   Download: https://www.iis.net/downloads/microsoft/url-rewrite" -ForegroundColor Yellow
Write-Host ""
Write-Host "2. Create IIS website:" -ForegroundColor White
Write-Host "   - Site name: ProcessModule.UI" -ForegroundColor Yellow
Write-Host "   - Physical path: $OutputPath" -ForegroundColor Yellow
Write-Host "   - Binding: http, port 80 (or 8080)" -ForegroundColor Yellow
Write-Host "   - Application Pool: No Managed Code" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Make sure backend API is running on configured URL" -ForegroundColor White
Write-Host "   Check: src\environments\environment.prod.ts" -ForegroundColor Yellow
Write-Host ""
Write-Host "Published files location: $OutputPath" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
