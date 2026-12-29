import type { MarketDataProvider, Quote } from "./types";

/**
 * Safe initial provider: returns unavailable states rather than inventing prices.
 * Implement licensed providers behind this interface after verifying entitlements.
 */
export class UnconfiguredMarketDataProvider implements MarketDataProvider {
  readonly id = "unconfigured";

  async getQuotes(instrumentIds: string[]): Promise<Quote[]> {
    return instrumentIds.map((instrumentId) => ({
      instrumentId,
      symbol: instrumentId,
      displayName: instrumentId,
      last: null,
      change: null,
      changePercent: null,
      currency: "INR",
      provider: null,
      observedAt: null,
      status: "unavailable",
    }));
  }
}
