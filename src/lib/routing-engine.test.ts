import { describe, expect, it } from 'vitest';
import { RoutingEngine } from './routing-engine';
import { PaymentRail, PaymentRequest } from '../types';

describe('RoutingEngine', () => {
  it('returns a ranked list of routes for the UK->KE corridor', () => {
    const request: PaymentRequest = {
      senderCountry: 'UK',
      receiverCountry: 'KE',
      sourceAmount: 1000,
      sourceCurrency: 'GBP',
      targetCurrency: 'KES',
      routingPriority: 'cost',
    };

    const routes = RoutingEngine.getBestRoutes(request);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes[0].rail).toBe(PaymentRail.QUANTUM);
    expect(routes[0].isOptimal).toBe(true);
  });

  it('prioritizes speed when requested', () => {
    const request: PaymentRequest = {
      senderCountry: 'UK',
      receiverCountry: 'KE',
      sourceAmount: 1000,
      sourceCurrency: 'GBP',
      targetCurrency: 'KES',
      routingPriority: 'speed',
    };

    const routes = RoutingEngine.getBestRoutes(request);
    expect(routes[0].rail).toBe(PaymentRail.QUANTUM);
  });
});
