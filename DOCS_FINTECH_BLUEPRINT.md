# TRD: Quantum Rail Global Settlement Engine

## 1. Executive Summary
This document outlines the architecture for a "Near-Instant" cross-border settlement system optimized for high-velocity liquidity provisioning between the UK/US and Kenya.

## 2. Infrastructure Providers (Startup Recommended)
1. **Airwallex:** Best for programmatic global accounts and local payouts. Excellent API documentation for virtual account creation.
2. **Currencycloud (by Visa):** Premium FX hedging and multi-currency ledger management.
3. **Stripe Connect:** Industry standard for onboarding and US-based collection (ACH/Card).

## 3. The "Local-to-Local" Logic Flow
| Step | Action | Endpoint / Rail | Latency |
| :--- | :--- | :--- | :--- |
| 1 | **Ingress** | GBP/USD Collection (FPS/ACH) | Instant (Reflected) |
| 2 | **Validation** | Automated KYC/AML (Alloy) | < 2s |
| 3 | **Hedging** | 15-Min FX Rate Lock | Instant |
| 4 | **Bridge** | Internal Ledger Synchronization | ~100ms |
| 5 | **Payout** | Local Mobile Money Rail (M-Pesa) | < 60s |

## 4. Webhook Architecture (Status Transitions)
- `payload.ingress.initiated`: User has initiated the transfer.
- `payload.compliance.cleared`: AML checks passed.
- `payload.liquidity.locked`: FX rate guaranteed.
- `payload.egress.disbursed`: Local funds released to destination.
- `payload.finality.reached`: Confirmation from local network.

## 5. Security & Isolation
- **PII Separation:** User data stored in encrypted vaults, only hash references used in public ledger.
- **Circuit Breakers:** Algorithmic pause if FX volatility exceeds 2% within a 5-minute window.
