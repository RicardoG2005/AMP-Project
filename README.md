# Party Planning Ticketing Platform

A data-driven party planning ticketing platform with dynamic pricing, real-time updates, and analytics. This platform removes the intuition from ticket pricing by using data-driven algorithms that adjust prices based on live traffic, conversion rates, time of day, host reputation, and competitor analysis.

## 🎯 Key Features

### For Consumers
- **Real-time Dynamic Pricing**: Prices update based on live traffic, conversion rates, and market conditions
- **Budget Management**: Set budget ranges (min/max) for different ticket types and times of day
- **SMS Price Alerts**: Receive notifications when ticket prices hit your target budget
- **Smart Ticket Suggestions**: Get recommendations based on your purchase history (coming soon)
- **VIP Tickets**: Premium ticket options with exclusive pricing
- **Gender-based Pricing**: Male/female pricing options
- **GA Ticket Tiers**: Multiple general admission tiers (GA1, GA2, GA3)
- **Interactive UI**: Modern, responsive interface for browsing and purchasing tickets

### For Hosts
- **Dynamic Pricing Engine**: Automatic price adjustments based on:
  - Live traffic and impressions
  - Conversion rates
  - Time of day trends (peak hours vs off-peak)
  - Host reputation and rating
  - Ticket availability and capacity
  - Competitor party traffic and pricing
- **Analytics Dashboard**: Comprehensive analytics including:
  - Revenue tracking
  - Conversion rate analysis
  - Traffic patterns
  - Pricing history
  - Competitor analysis
- **Competitor Analysis**: Real-time suggestions based on competing parties in the same area
- **VIP Ticket Management**: Create and manage VIP ticket tiers
- **Real-time Insights**: Live updates on party performance

## 🏗️ Architecture

### Pricing Engine
The pricing engine uses multiple factors to calculate optimal ticket prices:

1. **Traffic Multiplier**: Higher traffic = higher price (up to 50% increase)
2. **Conversion Rate**: Low conversion = lower price to boost sales
3. **Time of Day**: Peak hours (8PM-12AM) = 20% premium, off-peak = 10% discount
4. **Host Reputation**: Higher rated hosts can charge more
5. **Availability**: Low availability (<20%) = 30% premium
6. **Competitor Adjustment**: Prices adjust based on competitor traffic and pricing

### Data Model
- **Users**: Consumers and hosts with roles and ratings
- **Parties**: Event listings with pricing settings and analytics
- **Tickets**: Multiple ticket types (GA1, GA2, GA3, VIP) with dynamic pricing
- **Transactions**: Purchase history and revenue tracking
- **Analytics**: Hourly traffic, conversion, and revenue data
- **Price Alerts**: User-defined price notifications
- **Budget Settings**: Consumer budget preferences
- **Competitor Analysis**: Cross-party pricing comparisons

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT tokens
- **SMS**: Twilio for price alerts
- **Analytics**: Recharts for data visualization
- **Real-time**: Polling-based price updates (WebSocket support can be added)

## 📦 Setup

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Twilio account (for SMS alerts)

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd party-planning-platform
```

2. **Install dependencies**:
```bash
npm install
```

3. **Set up environment variables**:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/party_platform?schema=public"
JWT_SECRET="your-secret-key-here-change-in-production"
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"
NEXT_PUBLIC_API_URL="http://localhost:3000"
CRON_SECRET="optional-cron-secret-for-price-alert-endpoint"
```

4. **Set up the database**:
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

5. **Run the development server**:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🔧 Configuration

### Database
The application uses PostgreSQL with Prisma ORM. Make sure your `DATABASE_URL` is correctly configured in `.env`.

### Twilio SMS
To enable SMS price alerts:
1. Sign up for a Twilio account
2. Get your Account SID and Auth Token
3. Purchase a phone number
4. Add credentials to `.env`

### Cron Jobs
Price alerts are checked via a cron job. For production:

**Vercel Deployment**:
- The `vercel.json` file is configured to run the cron job every 5 minutes
- Vercel will automatically call `/api/cron/price-alerts`

**Other Platforms**:
- Set up a cron job to call `GET /api/cron/price-alerts` every 5 minutes
- Include the `CRON_SECRET` in the Authorization header if configured

## 📱 Usage

### For Consumers

1. **Browse Parties**: Visit `/consumer` to see all active parties
2. **Set Budget**: Click "Budget Settings" to set price ranges for different ticket types
3. **Create Price Alerts**: Click "Price Alerts" to get notified when prices hit your target
4. **Purchase Tickets**: Click on a party to view details and purchase tickets

### For Hosts

1. **Register as Host**: Register with role "HOST"
2. **Create Party**: Click "Create Party" to add a new event
3. **Set Pricing**: Configure base price, min/max prices, and optional VIP/gender pricing
4. **Activate Party**: Change party status to "ACTIVE" when ready
5. **View Analytics**: Click on a party to see analytics and pricing insights

## 🎨 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Parties
- `GET /api/parties` - List parties (supports ?city=, ?status=, ?hostId=)
- `POST /api/parties` - Create party (HOST only)
- `GET /api/parties/[id]` - Get party details
- `PATCH /api/parties/[id]` - Update party
- `GET /api/parties/[id]/pricing` - Get dynamic pricing for ticket type

### Tickets
- `POST /api/tickets/purchase` - Purchase tickets

### Alerts & Budgets
- `GET /api/alerts` - Get user's price alerts
- `POST /api/alerts` - Create price alert
- `GET /api/budget` - Get user's budget settings
- `POST /api/budget` - Create budget setting

### Analytics
- `GET /api/analytics/[id]` - Get party analytics (HOST only)

### Cron
- `GET /api/cron/price-alerts` - Check and trigger price alerts (cron job)

## 🔮 Future Enhancements

- **WebSocket Support**: Real-time price updates via WebSocket
- **Purchase History Suggestions**: ML-based ticket recommendations
- **Data Marketplace**: Sell aggregated party data and insights
- **Advanced Analytics**: Predictive pricing models
- **Multi-currency Support**: International pricing
- **Mobile App**: Native iOS/Android apps
- **Payment Integration**: Stripe/PayPal integration
- **Social Features**: Share parties, invite friends

## 📊 Data Strategy

As the platform grows, the pricing engine becomes more accurate:
- More historical data = better trend analysis
- More parties = better competitor analysis
- More purchases = better conversion rate predictions
- Eventually, the platform can sell aggregated data and insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions, please open an issue on GitHub.
