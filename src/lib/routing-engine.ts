import { CORRIDOR_DATA, CROSS_BORDER_COMPLIANCE_FEE, INTERNATIONAL_TX_CHARGE_PERCENTAGE, PaymentRail, PaymentRequest, RouteOption } from "../types";

/**
 * Simulates a sophisticated routing engine that calculates the best path
 * for a cross-border transaction.
 */
export class RoutingEngine {
  /**
   * Scores routes based on a weighted average of:
   * 1. Cost Efficiency (Amount received vs theoretical max)
   * 2. Speed (Instant = 1, Days = 0)
   * 3. Reliability (Raw score)
   */
  static getBestRoutes(request: PaymentRequest): RouteOption[] {
    const corridorKey = `${request.senderCountry}-${request.receiverCountry}` as keyof typeof CORRIDOR_DATA;
    const data = CORRIDOR_DATA[corridorKey];

    if (!data) return [];

    const options: RouteOption[] = data.rails.map((rail) => {
      // Apply primary rail fee
      let workingSourceAmount = request.sourceAmount - rail.fee;
      
      // Apply additional International Transaction Charges (Regulatory + Compliance)
      const regulatorySurcharge = request.sourceAmount * INTERNATIONAL_TX_CHARGE_PERCENTAGE;
      workingSourceAmount -= (regulatorySurcharge + CROSS_BORDER_COMPLIANCE_FEE);

      const totalReceive = Math.max(0, workingSourceAmount * rail.exchangeRate);

      return {
        ...rail,
        totalReceive,
      };
    });

    // Score calculation
    const scoredOptions = options.map(route => {
      // 1. Efficiency Score (0-1) - based on amount received vs max possible in this set
      const maxPossible = Math.max(...options.map(o => o.totalReceive));
      const refMin = Math.min(...options.map(o => o.totalReceive));
      let efficiencyScore = (route.totalReceive - refMin) / (maxPossible - refMin || 1);

      // 2. Speed Score (0-1)
      let speedScore = route.estimatedTime === "Instant" ? 1.0 : 
                        route.estimatedTime.includes("seconds") ? 0.98 :
                        route.estimatedTime.includes("mins") ? 0.9 :
                        route.estimatedTime.includes("hours") ? 0.5 : 0.1;

      // 3. Reliability is already 0-1
      const reliabilityScore = route.reliability;

      // Quantum/Future-Proof check: If speed is priority, boost quantum rails
      if (request.routingPriority === 'speed' && route.rail === PaymentRail.QUANTUM) {
        speedScore = 1.0;
        efficiencyScore = reliabilityScore; // Quantum is ultra-efficient
      }

      // Dynamic Weighting based on user priority
      let finalScore = 0;
      if (request.routingPriority === 'speed') {
        // Hyper-Speed Mode: (Speed: 80%, Cost: 10%, Reliability: 10%)
        finalScore = (speedScore * 0.8) + (efficiencyScore * 0.1) + (reliabilityScore * 0.1);
      } else {
        // Balanced/Efficiency Mode (Default): (Cost: 60%, Speed: 20%, Reliability: 20%)
        finalScore = (efficiencyScore * 0.6) + (speedScore * 0.2) + (reliabilityScore * 0.2);
      }
      
      // Determine Rationale
      let rationale = "";
      if (route.rail === PaymentRail.QUANTUM && request.routingPriority === 'speed') {
        rationale = "Quantum Settlement: Using Atomic Swap protocol for near-instant finality.";
      } else if (request.routingPriority === 'speed' && speedScore >= 0.9) {
        rationale = "Hyper-Speed Selection: Prioritizing immediate liquidity over fee optimization.";
      } else if (speedScore === 1.0) {
        rationale = "Ideal for urgent liquidity; instant arrival guaranteed.";
      } else if (reliabilityScore >= 0.98 && efficiencyScore < 0.8) {
        rationale = "Traditional heavy-duty rail with maximum institutional security.";
      } else if (efficiencyScore > 0.95 && speedScore < 0.6) {
        rationale = "Best for non-urgent bulk transfers; maximizes every cent.";
      } else if (efficiencyScore > 0.8 && speedScore > 0.8) {
        rationale = "High performance bridge with near-instant execution.";
      } else {
        rationale = "Standard verified corridor with balanced metrics.";
      }

      return { ...route, finalScore, rationale };
    });

    // Sort by finalScore
    const sorted = [...scoredOptions].sort((a, b) => (b as any).finalScore - (a as any).finalScore);
    
    // Mark the optimal one
    if (sorted.length > 0) {
      sorted[0].isOptimal = true;
      if (request.routingPriority === 'speed') {
        sorted[0].rationale = "Validated as the fastest reachable rail in the current network state.";
      } else {
        sorted[0].rationale = "Most efficient route based on current network volume and FX rates.";
      }
    }

    return sorted;
  }
}
