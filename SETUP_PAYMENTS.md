# FlowPay Payment System Setup Guide

## Overview
FlowPay now has a **fully functional payment system** with:
- ✅ Backend API for processing payments
- ✅ PostgreSQL database for transaction storage
- ✅ M-Pesa integration (Safaricom)
- ✅ Real-time payment tracking
- ✅ Recipient form fields in UI

## Prerequisites
- Node.js (v18+)
- PostgreSQL (v12+)
- M-Pesa API credentials (from Safaricom Developer Portal)

## Step 1: Install Dependencies

```bash
npm install
```

This installs:
- `pg` - PostgreSQL client
- `axios` - HTTP client for M-Pesa API
- `cors` - Cross-origin requests
- Plus existing dependencies

## Step 2: Set Up PostgreSQL Database

### On Windows (if you have PostgreSQL installed):
```powershell
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE flowpay;

# Exit
\q
```

### Or use Docker:
```bash
docker run --name flowpay-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=flowpay -p 5432:5432 -d postgres:15
```

## Step 3: Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/flowpay

# M-Pesa (from Safaricom Developer Portal)
MPESA_CONSUMER_KEY=your_key_here
MPESA_CONSUMER_SECRET=your_secret_here
MPESA_PASSKEY=your_passkey_here
MPESA_SHORTCODE=174379  # Test shortcode
MPESA_SECURITY_CREDENTIAL=your_credential_here

# Frontend
VITE_API_URL=http://localhost:3001
```

### Getting M-Pesa Credentials:

1. Go to https://developer.safaricom.co.ke/
2. Create an account and app
3. Under "Keys" section, copy:
   - Consumer Key
   - Consumer Secret
4. For Passkey, use the test passkey: `bfb279f9aa9bdbcf158e97dd1a2c2f2f57b3cdb7ee52ed3e0e302ccf221b8a01`
5. Get security credential from: https://sandbox.safaricom.co.ke/mpesa/

## Step 4: Start the Backend Server

In one terminal:
```bash
npm run dev:server
```

You should see:
```
✓ Database initialized
🚀 FlowPay server running on http://localhost:3001
```

## Step 5: Start the Frontend

In another terminal:
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## Step 6: Test Payment Processing

1. Navigate to the **Payment Routing** tab in the UI
2. Fill in:
   - **Recipient Name**: e.g., "John Doe"
   - **Phone / Account**: e.g., "0720123456" or account number
   - **Amount**: e.g., "1000" GBP
3. Select a payment route
4. Click **"Commit Transaction"**

## What Happens Behind the Scenes

### Current Flow (Sandbox Mode):
1. Frontend sends payment request to backend
2. Backend validates input and stores in PostgreSQL
3. Backend initiates M-Pesa payment (in sandbox)
4. Payment status is returned to frontend
5. Transaction appears in history

### Transaction Database:
All transactions are stored in PostgreSQL with:
- Transaction ID
- Sender/Recipient details
- Amount & fees
- Payment rail used
- Status (pending/completed/failed)
- M-Pesa receipt number
- Timestamps

## API Endpoints

### Process Payment
```
POST /api/payments/process
Body: {
  senderName: string
  senderPhone: string
  recipientName: string
  recipientPhoneOrCode: string
  amount: number
  currency: string
  selectedRouteId: string
  routeData: RouteOption
  paymentMethod: string
}
```

### Get Transaction History
```
GET /api/transactions/:senderPhone
Returns: Array of transactions for that phone number
```

### Get Transaction Details
```
GET /api/transactions/detail/:transactionId
Returns: Full transaction details
```

### Initiate M-Pesa STK Push
```
POST /api/mpesa/stk-push
Body: {
  phoneNumber: string
  amount: number
  senderName: string
  recipientName: string
}
```

## Troubleshooting

### "Cannot find module 'pg'"
```bash
npm install pg
```

### "Database connection failed"
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists: `createdb flowpay`

### "M-Pesa API error"
- Verify credentials in .env
- Check if using sandbox URL (not production)
- Ensure firewall allows outbound HTTPS

### Port already in use
```bash
# Change port in .env
PORT=3002
```

## Next Steps: Going Live

### When you're ready for production:

1. **Get M-Pesa Production Credentials**
   - Apply at https://developer.safaricom.co.ke/
   - Switch API_URL to production endpoint

2. **Set Up Real Database**
   - Use managed PostgreSQL (AWS RDS, Railway, etc.)
   - Update DATABASE_URL

3. **Add Additional Payment Rails**
   - Bank transfers (PesaLink, SWIFT)
   - Other mobile money providers
   - Cryptocurrency (if needed)

4. **Implement KYC/Compliance**
   - User verification
   - Transaction limits
   - Audit logging

5. **Deploy Backend**
   - Use Heroku, Railway, or your own server
   - Set production environment variables
   - Enable HTTPS

## File Structure

```
flowpayke/
├── server.ts                 # Express backend
├── src/
│   ├── lib/
│   │   ├── mpesa.ts         # M-Pesa integration
│   │   ├── routing-engine.ts # Payment routing
│   │   └── api.ts           # Frontend API calls
│   ├── App.tsx              # Main UI with payment form
│   └── components/
├── .env.example             # Environment variables template
├── package.json             # Dependencies
└── vite.config.ts           # Vite config
```

## Questions?

Check the backend logs for detailed error messages:
```bash
# In dev:server terminal, errors will show HTTP responses
```

Good luck! 🚀
