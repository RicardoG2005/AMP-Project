# 🚀 Quick Start Guide

## Run the Platform Locally

### Step 1: Install Dependencies (if not already done)
```bash
npm install
```

### Step 2: Start the Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Once the server starts, you'll see:
```
  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  - Network:      http://192.168.x.x:3000
```

Open your browser and go to: **http://localhost:3000**

---

## 📍 Key URLs to Test

Once the server is running, visit these pages:

- **Onboarding**: http://localhost:3000/onboarding
- **Discover Feed**: http://localhost:3000/discover
- **Host Dashboard**: http://localhost:3000/host
- **AI Party Creator**: http://localhost:3000/host/create
- **Notifications**: http://localhost:3000/notifications
- **Tickets/Wallet**: http://localhost:3000/tickets

---

## ⚙️ Other Useful Commands

```bash
# Build for production
npm run build

# Start production server (after build)
npm start

# Run type checking
npm run type-check

# Run linter
npm run lint

# Database commands
npm run db:generate    # Generate Prisma client
npm run db:push        # Push schema to database
npm run db:studio      # Open Prisma Studio
```

---

## 🔧 Troubleshooting

### Port Already in Use?
If port 3000 is busy, Next.js will automatically use 3001, 3002, etc.

### Dependencies Not Installed?
Run `npm install` first to install all packages.

### TypeScript Errors?
Run `npm run type-check` to see detailed errors.

---

## ✅ That's It!

The platform should now be running locally. Start with `/onboarding` to see the animated intro screen!






