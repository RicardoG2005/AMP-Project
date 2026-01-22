# Setup script for Party Planning Platform (Windows PowerShell)
# This script helps set up the development environment

Write-Host "🎉 Setting up Party Planning Platform..." -ForegroundColor Green

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check Node.js version
$nodeMajorVersion = (node -v).Replace('v', '').Split('.')[0]
if ([int]$nodeMajorVersion -lt 18) {
    Write-Host "❌ Node.js version 18+ is required. Current version: $(node -v)" -ForegroundColor Red
    exit 1
}

# Check if PostgreSQL is installed
try {
    psql --version | Out-Null
    Write-Host "✅ PostgreSQL is installed" -ForegroundColor Green
} catch {
    Write-Host "⚠️  PostgreSQL is not installed. Please install PostgreSQL first." -ForegroundColor Yellow
    Write-Host "   You can download it from: https://www.postgresql.org/download/" -ForegroundColor Yellow
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
npm install

# Check if .env file exists
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env file from .env.example..." -ForegroundColor Cyan
    Copy-Item .env.example .env
    Write-Host "⚠️  Please update .env with your database and API keys" -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file exists" -ForegroundColor Green
}

# Generate Prisma client
Write-Host "🔧 Generating Prisma client..." -ForegroundColor Cyan
npx prisma generate

# Check if database is configured
$envContent = Get-Content .env -Raw
if ($envContent -notmatch "DATABASE_URL") {
    Write-Host "⚠️  DATABASE_URL not set in .env file" -ForegroundColor Yellow
    Write-Host "   Please set DATABASE_URL in .env file" -ForegroundColor Yellow
} else {
    Write-Host "🗄️  Pushing database schema..." -ForegroundColor Cyan
    npx prisma db push
    Write-Host "✅ Database schema pushed" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Update .env file with your database URL and API keys"
Write-Host "2. Run 'npm run dev' to start the development server"
Write-Host "3. Visit http://localhost:3000"
Write-Host ""
Write-Host "For Stripe integration:"
Write-Host "1. Sign up at https://stripe.com"
Write-Host "2. Get your test API keys"
Write-Host "3. Add them to .env file"
Write-Host ""









