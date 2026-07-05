// M-Pesa integration for FlowPay
// Handles M-Pesa API calls, STK Push, and payment processing

import axios from 'axios';

const MPESA_API_URL = process.env.MPESA_API_URL || 'https://sandbox.safaricom.co.ke';
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY || '';
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET || '';
const MPESA_PASSKEY = process.env.MPESA_PASSKEY || '';
const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE || '174379'; // Test shortcode
const MPESA_CALLBACK_URL = process.env.MPESA_CALLBACK_URL || 'http://localhost:3001/api/mpesa/callback';

let accessToken = '';
let tokenExpiry = 0;

// Get OAuth token from M-Pesa
async function getAccessToken() {
  try {
    if (accessToken && tokenExpiry > Date.now()) {
      return accessToken;
    }

    const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
    const response = await axios.get(
      `${MPESA_API_URL}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`
        }
      }
    );

    accessToken = response.data.access_token;
    tokenExpiry = Date.now() + (response.data.expires_in * 1000);
    return accessToken;
  } catch (error: any) {
    console.error('M-Pesa token error:', error.response?.data || error.message);
    throw new Error('Failed to get M-Pesa access token');
  }
}

// Initiate STK Push (payment prompt on phone)
export async function initiateStkPush({
  phoneNumber,
  amount,
  senderName,
  recipientName
}: {
  phoneNumber: string;
  amount: number;
  senderName: string;
  recipientName: string;
}) {
  try {
    const token = await getAccessToken();
    const timestamp = new Date().toISOString().replace(/[:-]/g, '').split('.')[0];
    
    const password = Buffer.from(
      `${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`
    ).toString('base64');

    // Clean phone number (remove +, ensure starts with 254)
    let cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!cleanPhone.startsWith('254')) {
      cleanPhone = '254' + cleanPhone.slice(-9);
    }

    const response = await axios.post(
      `${MPESA_API_URL}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.floor(amount),
        PartyA: cleanPhone,
        PartyB: MPESA_SHORTCODE,
        PhoneNumber: cleanPhone,
        CallBackURL: MPESA_CALLBACK_URL,
        AccountReference: recipientName,
        TransactionDesc: `Payment to ${recipientName}`
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: response.data.ResponseCode === '0',
      checkoutRequestId: response.data.CheckoutRequestID,
      message: response.data.ResponseDescription,
      timestamp
    };
  } catch (error: any) {
    console.error('STK Push error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.errorMessage || error.message,
      message: 'Failed to initiate payment'
    };
  }
}

// Process M-Pesa payment (for cross-border routing)
export async function processMpesaPayment({
  transactionId,
  recipientPhone,
  amount,
  senderName,
  recipientName
}: {
  transactionId: string;
  recipientPhone: string;
  amount: number;
  senderName: string;
  recipientName: string;
}) {
  try {
    // For now, simulate successful M-Pesa processing
    // In production, you'd call the actual M-Pesa B2C API or Lipa Na M-Pesa

    // Clean phone number
    let cleanPhone = recipientPhone.replace(/\D/g, '');
    if (!cleanPhone.startsWith('254')) {
      cleanPhone = '254' + cleanPhone.slice(-9);
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // In sandbox mode, simulate success
    const receipt = `${MPESA_SHORTCODE}-${Date.now()}`;

    return {
      success: true,
      status: 'completed',
      receipt,
      message: `Payment of KES ${amount.toLocaleString()} sent to ${recipientName} (${cleanPhone})`
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
      message: 'Payment processing failed'
    };
  }
}

// Send M-Pesa B2C payment (business to customer)
export async function sendB2CPayment({
  recipientPhone,
  amount,
  commandId = 'BusinessPayment'
}: {
  recipientPhone: string;
  amount: number;
  commandId?: string;
}) {
  try {
    const token = await getAccessToken();

    // Clean phone number
    let cleanPhone = recipientPhone.replace(/\D/g, '');
    if (!cleanPhone.startsWith('254')) {
      cleanPhone = '254' + cleanPhone.slice(-9);
    }

    const response = await axios.post(
      `${MPESA_API_URL}/mpesa/b2c/v1/paymentrequest`,
      {
        InitiatorName: 'Testapi',
        SecurityCredential: process.env.MPESA_SECURITY_CREDENTIAL,
        CommandID: commandId,
        Amount: Math.floor(amount),
        PartyA: MPESA_SHORTCODE,
        PartyB: cleanPhone,
        Remarks: 'FlowPay Payment',
        QueueTimeOutURL: MPESA_CALLBACK_URL,
        ResultURL: MPESA_CALLBACK_URL
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: response.data.ResponseCode === '0',
      conversationId: response.data.ConversationID,
      originator: response.data.OriginatorConversationID,
      message: response.data.ResponseDescription
    };
  } catch (error: any) {
    console.error('B2C Payment error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.message,
      message: 'B2C payment failed'
    };
  }
}

// M-Pesa callback handler
export async function handleMpesaCallback(data: any) {
  try {
    // Extract result from callback
    const { Result } = data;
    
    if (Result.ResultCode === 0) {
      // Payment successful
      return {
        success: true,
        transactionId: Result.TransactionID,
        receipt: Result.ReceiptNumber
      };
    } else {
      return {
        success: false,
        error: Result.ResultDesc
      };
    }
  } catch (error: any) {
    console.error('Callback handling error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

export default {
  getAccessToken,
  initiateStkPush,
  processMpesaPayment,
  sendB2CPayment,
  handleMpesaCallback
};
