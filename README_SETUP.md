# Setup Guide

## Quick Start

### 1. Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- (Optional) Stripe account for payment processing
- (Optional) Twilio account for SMS alerts

### 2. Installation

#### Using Setup Script (Recommended)

**Linux/Mac:**
```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

**Windows:**
```powershell
.\scripts\setup.ps1
```

#### Manual Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Push database schema
npx prisma db push
```

### 3. Environment Variables

Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/party_platform?schema=public"

# Authentication
JWT_SECRET="your-secret-key-here-change-in-production"

# Twilio (for SMS alerts)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Stripe (for payment processing)
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"

# API
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Cron (for price alerts)
CRON_SECRET="your-cron-secret-here"
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Stripe Setup (Optional for Development)

### Development Mode
- The app works without Stripe in development mode
- Payments will be simulated (no actual charges)
- Set `paymentIntentId: 'dev-mode'` for testing

### Production Setup
1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe dashboard
3. Add keys to `.env` file
4. Test with Stripe test mode first
5. Switch to live mode for production

## Twilio Setup (Optional)

1. Create a Twilio account
2. Get your Account SID and Auth Token
3. Purchase a phone number
4. Add credentials to `.env` file

## Database Migrations

### Initial Setup
```bash
npx prisma db push
```

### After Schema Changes
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes
npx prisma db push

# Or create a migration
npx prisma migrate dev --name your_migration_name
```

## Testing

### Test Ticket Purchase
1. Register as a consumer
2. Browse parties
3. Select a ticket
4. Complete purchase (simulated in dev mode)

### Test Host Features
1. Register as a host
2. Create a party
3. Activate the party
4. View analytics

### Test Rate Limiting
1. Try multiple login attempts (should limit after 5)
2. Try multiple purchases (should limit after 10 per minute)

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database user has proper permissions

### Stripe Issues
- Verify API keys are correct
- Check Stripe dashboard for errors
- Use test mode keys for development

### Prisma Issues
- Run `npx prisma generate` after schema changes
- Check database connection
- Verify schema syntax

### Build Issues
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node.js version (18+ required)

## Production Deployment

### Environment Variables
- Use strong JWT_SECRET
- Use production Stripe keys
- Use production database
- Set up proper CORS
- Enable HTTPS

### Database
- Set up database backups
- Use connection pooling
- Monitor database performance

### Security
- Enable rate limiting (use Redis)
- Set up error tracking (Sentry)
- Monitor for security issues
- Regular security audits

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the documentation
3. Check GitHub issues
4. Contact support









