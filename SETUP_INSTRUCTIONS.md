# AMP Platform - Setup & Next Steps

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install framer-motion lucide-react sonner
```

If you get PowerShell execution policy errors on Windows, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then run `npm install` again.

### 2. Verify Installation
Check that these packages are in your `package.json`:
- `framer-motion` (for animations)
- `lucide-react` (for icons)
- `sonner` (for toast notifications)

### 3. Run Development Server
```bash
npm run dev
```

## ✅ What's Been Built

### Design System ✅
- Complete Tailwind configuration with AMP brand colors
- Google Fonts loaded (Poppins, Orbitron, Urbanist, Inter)
- Neon glow effects and typography utilities
- Mobile-first responsive design (max-width: 430px)

### Base Components ✅
- **NeonButton** - Fully styled with variants and animations
- **BottomNav** - Navigation bar with 4 tabs
- **Typography** - Text component with all variants
- **PartyCard** - Redesigned party card component

### Screens ✅
1. **Onboarding Screen** (`/onboarding`)
   - Animated AMP logo
   - 3 feature cards
   - Call-to-action buttons

2. **Discover Feed** (`/discover`)
   - Sticky header
   - Filter tabs
   - Party cards
   - Bottom navigation

## 🎯 What Still Needs to Be Built

### Critical Screens (High Priority)

1. **Party Detail Screen** (`/parties/[id]`)
   - Hero image section
   - Live stats cards
   - Price history chart
   - Ticket selection
   - Subscription bell
   - About section

2. **Checkout Modal** (Component)
   - 5-minute reservation timer
   - Two-step form (Info → Payment)
   - Stripe integration
   - Timer countdown

3. **Host Dashboard** (`/host`)
   - Revenue card with animations
   - Metrics grid
   - Event cards
   - Quick actions

4. **Pricing Adjustment** (`/host/pricing/[id]`)
   - Smart pricing toggle
   - Price slider
   - Impact predictions
   - Price history chart

5. **Notifications** (`/notifications`)
   - Filter tabs
   - Notification cards
   - Swipe actions

6. **Wallet/Tickets** (`/tickets`)
   - Active tickets
   - QR code display
   - Waitlist section

7. **AI Party Creator** (`/host/create`)
   - Chat interface
   - AI conversation flow
   - Summary card

8. **Ticket Blast Modal** (Component)
   - Message composition
   - Targeting options
   - ROI projections

## 🔧 Integration Steps

### 1. Update Home Page
Modify `/app/page.tsx` to redirect to `/onboarding` if user is not logged in.

### 2. Connect API Endpoints
The existing API routes in `/app/api/` may need updates to match the new data structures. Review and update as needed.

### 3. Database Schema
The spec mentions Supabase, but you're using Prisma. You have two options:
- Option A: Keep Prisma and adapt the spec's schema to Prisma
- Option B: Migrate to Supabase (more work but matches spec exactly)

### 4. Real-Time Updates
The spec requires real-time price/sales updates. You currently have Socket.io. You can:
- Keep Socket.io and adapt it
- Migrate to Supabase real-time (matches spec)

## 📝 File Structure Reference

```
/app
  /onboarding          ✅ Complete
  /discover            ✅ Complete (rebuild)
  /parties/[id]        ⏳ Needs rebuild
  /host                ⏳ Needs rebuild
  /host/pricing/[id]   ❌ Not created
  /notifications       ❌ Not created
  /tickets             ⏳ Needs rebuild
  /host/create         ❌ Not created

/components
  /ui
    NeonButton.tsx     ✅ Complete
    BottomNav.tsx      ✅ Complete
    Typography.tsx     ✅ Complete
  PartyCard.tsx        ✅ Complete (new design)
  PaymentCheckout.tsx  ⏳ Needs update for new design

/lib
  utils.ts             ✅ Complete
```

## 🎨 Design System Reference

### Key Colors
- Background: `bg-amp-black` (#0A0A0A)
- Purple: `text-amp-purple` (#7B2BFF)
- Pink: `text-amp-pink` (#FF2ED1)
- Card: `bg-amp-card` (rgba(255,255,255,0.05))

### Typography Classes
- Heading 1: `font-poppins font-extrabold text-[36px]`
- Price: `font-orbitron font-bold` (with neon glow)
- Body: `font-urbanist font-medium`
- Label: `font-inter font-medium text-amp-text-label`

### Components
All cards: `rounded-amp-card` (24px)
All buttons: `rounded-amp-button` (16px)
Screen padding: `px-6` (24px)

## 🚦 Next Steps Priority

1. **Install dependencies** (if not done)
2. **Test existing screens** - Make sure onboarding and discover work
3. **Build Party Detail Screen** - Most critical user-facing screen
4. **Build Checkout Modal** - Essential for purchases
5. **Update Home Page** - Add onboarding redirect
6. **Continue with remaining screens** - Follow the list above

## 🐛 Common Issues

### Fonts not loading?
- Check that Google Fonts link is in `app/layout.tsx`
- Verify font variables are set correctly

### Colors not showing?
- Check Tailwind config at `tailwind.config.js`
- Make sure you're using the new color classes (e.g., `bg-amp-black`)

### Components not found?
- Verify imports are correct
- Check file paths match the structure

### Animations not working?
- Make sure `framer-motion` is installed
- Check that components are client components (`'use client'`)

## 📚 Additional Resources

- See `IMPLEMENTATION_STATUS.md` for detailed status
- Review the original specification document for exact requirements
- Check existing API routes in `/app/api/` for backend integration points

## 💡 Tips

1. **Start Small** - Get one screen working completely before moving to the next
2. **Test Often** - Run `npm run dev` and test in browser frequently
3. **Use Components** - Reuse NeonButton, Typography, etc. for consistency
4. **Follow Spec** - The specification is extremely detailed - follow it closely
5. **Mobile First** - All designs are for 430px max-width mobile screens

---

**Ready to continue building?** Start with the Party Detail screen - it's the most critical for user experience!






