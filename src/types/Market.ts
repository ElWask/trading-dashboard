export interface MarketTick {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  bid: number;
  ask: number;
}

export interface TradingRowData {
  symbol: string;
  bid: number;
  ask: number;
  spread: number;
  volume: number;
  timestamp: number;
}