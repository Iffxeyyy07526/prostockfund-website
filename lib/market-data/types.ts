export type MarketDataStatus = "live" | "delayed" | "demo" | "unavailable";

export type Quote = {
  instrumentId: string;
  symbol: string;
  displayName: string;
  last: string | null;
  change: string | null;
  changePercent: string | null;
  currency: string;
  provider: string | null;
  observedAt: string | null;
  status: MarketDataStatus;
};

export interface MarketDataProvider {
  readonly id: string;
  getQuotes(instrumentIds: string[]): Promise<Quote[]>;
}
