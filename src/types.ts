/**
 * Types and Constants for the FlowPay Routing Engine
 */

export enum PaymentRail {
  BANK = "bank",
  MOBILE_MONEY = "mobile_money",
  QUANTUM = "quantum",
  SWIFT = "swift",
}

export interface RouteOption {
  id: string;
  rail: PaymentRail;
  provider: string;
  estimatedTime: string; // e.g., "5 mins", "24 hours"
  fee: number; // in source currency
  exchangeRate: number;
  totalReceive: number; // in target currency
  reliability: number; // 0-1
  isOptimal?: boolean;
  finalScore?: number;
  rationale?: string;
}

export interface PaymentRequest {
  senderCountry: string;
  receiverCountry: string;
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
  routingPriority?: 'cost' | 'speed';
  enableQuantumRails?: boolean;
}

export const INTERNATIONAL_TX_CHARGE_PERCENTAGE = 0.005; // 0.5% Regulatory Surcharge
export const CROSS_BORDER_COMPLIANCE_FEE = 1.50; // Flat fee for AML/KYC screening

export type MpesaTxType = 'SEND_MONEY' | 'PAYBILL' | 'TILL' | 'WITHDRAW' | 'CHECK_BALANCE' | 'AIRTIME' | 'BANK_TRANSFER' | 'BANK_DEPOSIT';

export interface MpesaTransaction {
  id: string;
  type: MpesaTxType;
  recipientName: string;
  phoneNumberOrCode: string;
  accountNumber?: string;
  amount: number;
  fee: number;
  timestamp: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  balanceAfter: number;
  mpesaReceipt: string;
}

export const CORRIDOR_DATA = {
  "UK-KE": {
    baseRate: 154.5, // GBP to KES
    description: "UK Clients -> Kenyan Freelancers",
    rails: [
      {
        id: "r1",
        rail: PaymentRail.MOBILE_MONEY,
        provider: "M-Pesa Global",
        estimatedTime: "Instant",
        fee: 0.99,
        exchangeRate: 153.2,
        reliability: 0.99,
      },
      {
        id: "r2",
        rail: PaymentRail.BANK,
        provider: "KCB Direct (PesaLink)",
        estimatedTime: "2-4 hours",
        fee: 1.50,
        exchangeRate: 153.8,
        reliability: 0.96,
      },
      {
        id: "r3",
        rail: PaymentRail.QUANTUM,
        provider: "Quantum Protocol (Atomic Swap)",
        estimatedTime: "< 15 seconds",
        fee: 0.25,
        exchangeRate: 154.4,
        reliability: 0.999,
      },
      {
        id: "r4",
        rail: PaymentRail.SWIFT,
        provider: "Standard Chartered (Express SWIFT)",
        estimatedTime: "8-12 hours",
        fee: 12.00,
        exchangeRate: 152.5,
        reliability: 0.98,
      },
    ],
  },
};
