import express from 'express';
import { Pool } from 'pg';
import cors from 'cors';
import dotenv from 'dotenv';
import { processMpesaPayment, initiateStkPush } from './src/lib/mpesa.js';

dotenv.config();

const app = express();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost/flowpay'
});

app.use(cors());
app.use(express.json());

// Initialize database tables
async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        transaction_id VARCHAR(255) UNIQUE NOT NULL,
        sender_name VARCHAR(255) NOT NULL,
        sender_phone VARCHAR(20) NOT NULL,
        recipient_name VARCHAR(255) NOT NULL,
        recipient_phone_or_code VARCHAR(255) NOT NULL,
        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) NOT NULL,
        fee DECIMAL(15, 2),
        exchange_rate DECIMAL(10, 4),
        route_id VARCHAR(255),
        rail VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending',
        mpesa_receipt VARCHAR(255),
        error_message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_transaction_id ON transactions(transaction_id);
      CREATE INDEX IF NOT EXISTS idx_sender_phone ON transactions(sender_phone);
      CREATE INDEX IF NOT EXISTS idx_status ON transactions(status);
    `);
    console.log('✓ Database initialized');
  } catch (err) {
    console.error('Database init error:', err);
  }
}

// Process payment
app.post('/api/payments/process', async (req, res) => {
  try {
    const {
      senderName,
      senderPhone,
      recipientName,
      recipientPhoneOrCode,
      amount,
      currency,
      selectedRouteId,
      routeData,
      paymentMethod
    } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const transactionId = `FP-QN-${Math.floor(Math.random() * 1000000).toString(16).toUpperCase()}`;

    // Insert transaction record
    const result = await pool.query(
      `INSERT INTO transactions 
       (transaction_id, sender_name, sender_phone, recipient_name, recipient_phone_or_code, 
        amount, currency, fee, exchange_rate, route_id, rail, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        transactionId,
        senderName,
        senderPhone,
        recipientName,
        recipientPhoneOrCode,
        amount,
        currency,
        routeData?.fee || 0,
        routeData?.exchangeRate || 0,
        selectedRouteId,
        routeData?.rail || 'BANK',
        'processing'
      ]
    );

    // Process based on payment method
    let paymentResult;
    
    if (paymentMethod === 'MPESA' || routeData?.rail === 'MOBILE_MONEY') {
      // For M-Pesa transactions in sandbox/demo mode
      paymentResult = await processMpesaPayment({
        transactionId,
        recipientPhone: recipientPhoneOrCode,
        amount: routeData?.totalReceive || amount,
        senderName,
        recipientName
      });
    } else {
      // For other rails, simulate processing
      paymentResult = {
        success: true,
        status: 'completed',
        receipt: `RECEIPT-${Date.now()}`
      };
    }

    // Update transaction status
    const status = paymentResult.success ? 'completed' : 'failed';
    const mpesaReceipt = paymentResult.receipt || null;
    const errorMessage = paymentResult.error || null;

    await pool.query(
      `UPDATE transactions 
       SET status = $1, mpesa_receipt = $2, error_message = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE transaction_id = $4`,
      [status, mpesaReceipt, errorMessage, transactionId]
    );

    res.json({
      success: paymentResult.success,
      transactionId,
      receipt: paymentResult.receipt,
      status,
      message: paymentResult.message || 'Payment processed successfully'
    });
  } catch (error: any) {
    console.error('Payment processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transaction history
app.get('/api/transactions/:senderPhone', async (req, res) => {
  try {
    const { senderPhone } = req.params;
    const result = await pool.query(
      `SELECT * FROM transactions 
       WHERE sender_phone = $1 
       ORDER BY created_at DESC 
       LIMIT 20`,
      [senderPhone]
    );
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get transaction by ID
app.get('/api/transactions/detail/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    const result = await pool.query(
      `SELECT * FROM transactions WHERE transaction_id = $1`,
      [transactionId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// M-Pesa STK Push (initiate payment prompt on phone)
app.post('/api/mpesa/stk-push', async (req, res) => {
  try {
    const { phoneNumber, amount, senderName, recipientName } = req.body;
    
    const result = await initiateStkPush({
      phoneNumber,
      amount,
      senderName,
      recipientName
    });

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 FlowPay server running on http://localhost:${PORT}`);
  });
});

export default app;
