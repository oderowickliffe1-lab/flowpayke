# 🚀 FlowPay Payment System - Quick Start

Your payment system is now **fully functional** with real payment processing capabilities!

## What's New ✨

✅ **Backend API Server** (`server.ts`)
- Express.js server for payment processing
- PostgreSQL database integration
- M-Pesa API integration
- Transaction history tracking

✅ **Updated Frontend**
- Recipient name & phone fields
- Real API calls (not fake!)
- Payment error handling
- Success confirmations

✅ **Complete File Structure**
- `server.ts` - Backend
- `src/lib/mpesa.ts` - M-Pesa integration
- `.env` - Configuration
- `SETUP_PAYMENTS.md` - Detailed setup guide

## Quick Start (5 minutes)

### 1. Set Up Database

**Option A: Docker (Easiest)**
```powershell
docker run --name flowpay-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=flowpay -p 5432:5432 -d postgres:15
```

**Option B: Local PostgreSQL**
```powershell
# Create database
psql -U postgres
CREATE DATABASE flowpay;
\q
```

### 2. Start Backend

Open a new terminal:
```powershell
cd C:\Users\Morningstar\Desktop\FlowPay\flowpayke
npm run dev:server
```

You should see:
```
✓ Database initialized
🚀 FlowPay server running on http://localhost:3001
```

### 3. Start Frontend

In another terminal:
```powershell
npm run dev
```

Visit: http://localhost:3000

### 4. Test Payment

1. Go to **Payment Routing** tab
2. Fill in:
   - Recipient Name: "John Doe"
   - Phone: "0720123456"
   - Amount: "1000"
3. Select a route
4. Click **"Commit Transaction"** ✨

✅ **BOOM!** Real payment processing (in sandbox mode)

## Next: Add M-Pesa Integration

To use **real M-Pesa payments**, you need:

1. **Register at Safaricom Developer Portal**
   - Go to: https://developer.safaricom.co.ke/
   - Create account
   - Create "App"

2. **Get API Credentials**
   - Copy Consumer Key
   - Copy Consumer Secret
   - Get Test Passkey: `bfb279f9aa9bdbcf158e97dd1a2c2f2f57b3cdb7ee52ed3e0e302ccf221b8a01`

3. **Add to `.env` file**
   ```
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   ```

4. **Restart server** and payments will work! 🎉

## File Guide

| File | Purpose |
|------|---------|
| `server.ts` | Express backend - handles payment processing |
| `src/lib/mpesa.ts` | M-Pesa API integration |
| `src/App.tsx` | Frontend with payment forms |
| `.env` | Configuration (API keys, database URL) |
| `SETUP_PAYMENTS.md` | Detailed setup instructions |

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/payments/process` | POST | Process a payment |
| `/api/transactions/:phone` | GET | Get user's transaction history |
| `/api/transactions/detail/:id` | GET | Get transaction details |
| `/api/mpesa/stk-push` | POST | Initiate M-Pesa payment prompt |
| `/health` | GET | Check server status |

## Troubleshooting

**"Port 3001 already in use"**
```powershell
# Change PORT in .env to 3002
```

**"Database connection failed"**
```powershell
# Make sure PostgreSQL is running:
psql -U postgres
```

**"M-Pesa API error"**
- Verify credentials in `.env`
- Using sandbox URL? ✓
- Check firewall allows HTTPS

## Common Tasks

### View transaction history
```
GET http://localhost:3001/api/transactions/0720123456
```

### Check server status
```
GET http://localhost:3001/health
```

### Restart everything
```powershell
# Kill all terminals and:
npm run dev:server    # Terminal 1
npm run dev           # Terminal 2
```

## Database Schema

Transactions table includes:
- `transaction_id` - Unique ID (FP-QN-xxx)
- `sender_phone`, `recipient_phone` - Phone numbers
- `amount`, `currency` - Payment amount
- `fee`, `exchange_rate` - Calculated fees
- `status` - pending/completed/failed
- `mpesa_receipt` - M-Pesa receipt number
- `created_at`, `updated_at` - Timestamps

## Production Checklist

Before going live:
- [ ] Get M-Pesa production credentials
- [ ] Switch to production database (AWS RDS, etc)
- [ ] Deploy backend to production server
- [ ] Update VITE_API_URL to production
- [ ] Add KYC/verification
- [ ] Set transaction limits
- [ ] Enable HTTPS
- [ ] Configure proper error logging

## Architecture

```
Frontend (React)
    ↓ (HTTP)
Backend (Express)
    ↓ (SQL)
PostgreSQL
    ↓ (API)
M-Pesa Safaricom
```

## Need Help?

1. Check `SETUP_PAYMENTS.md` for detailed instructions
2. Check `.env` file - most issues are config-related
3. Look at server terminal output for API errors
4. Verify M-Pesa credentials at https://developer.safaricom.co.ke/

## What's Next?

- [ ] Add more payment rails (banks, crypto)
- [ ] Implement KYC verification
- [ ] Add real-time transaction tracking UI
- [ ] Deploy backend to production
- [ ] Add webhook handling for M-Pesa callbacks
- [ ] Create admin dashboard

Good luck! 🚀
