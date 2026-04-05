// stock-angular-app/src/app/services/stock.service.ts
import { Injectable, OnDestroy, signal } from '@angular/core';

export interface StockData {
  symbol: string;
  name: string;
  currentPrice: number;
  dailyHigh: number;
  dailyLow: number;
  weekHigh52: number | null;
  weekLow52: number | null;
  timestamp: number;
  previousPrice?: number;
  trend?: 'up' | 'down' | 'flat';
  active: boolean;
}

const MOCK_STOCKS: StockData[] = [
  {
    symbol: 'AAPL', name: 'Apple',
    currentPrice: 189.5, dailyHigh: 191.2, dailyLow: 188.0,
    weekHigh52: 199.6, weekLow52: 124.17, timestamp: Date.now(),
    trend: 'flat', active: true,
  },
  {
    symbol: 'GOOGL', name: 'Alphabet',
    currentPrice: 141.8, dailyHigh: 143.5, dailyLow: 140.1,
    weekHigh52: 153.78, weekLow52: 102.21, timestamp: Date.now(),
    trend: 'flat', active: true,
  },
  {
    symbol: 'MSFT', name: 'Microsoft',
    currentPrice: 378.9, dailyHigh: 381.0, dailyLow: 376.4,
    weekHigh52: 420.82, weekLow52: 309.45, timestamp: Date.now(),
    trend: 'flat', active: true,
  },
  {
    symbol: 'TSLA', name: 'Tesla',
    currentPrice: 248.5, dailyHigh: 252.0, dailyLow: 245.0,
    weekHigh52: 299.29, weekLow52: 138.8, timestamp: Date.now(),
    trend: 'flat', active: true,
  },
];

@Injectable({ providedIn: 'root' })
export class StockService implements OnDestroy {
  private ws: WebSocket | null = null;
  private intervalId: any;

  //Signal instead of BehaviorSubject
  stocks = signal<StockData[]>(MOCK_STOCKS.map(s => ({ ...s })));

  constructor() {
    this.connect();
  }

  private connect(): void {
    try {
      this.ws = new WebSocket('ws://localhost:8080');

      this.ws.onopen = () => console.log('✅ WebSocket connected');

      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.type === 'PRICE_UPDATE') {
          this.mergePrices(msg.data);
        }
      };

      this.ws.onerror = () => {
        console.warn('WebSocket unavailable — falling back to mock mode');
        this.startMockMode();
      };

      this.ws.onclose = () => console.log('WebSocket closed');
    } catch {
      this.startMockMode();
    }
  }

  /** Mock updates using setInterval (no RxJS needed) */
  private startMockMode(): void {
    this.intervalId = setInterval(() => {
      this.stocks.update(current =>
        current.map(stock => {
          if (!stock.active) return stock;

          const change = (Math.random() - 0.48) * 1.5;
          const newPrice = parseFloat((stock.currentPrice + change).toFixed(2));

          return {
            ...stock,
            previousPrice: stock.currentPrice,
            currentPrice: newPrice,
            dailyHigh: Math.max(stock.dailyHigh, newPrice),
            dailyLow: Math.min(stock.dailyLow, newPrice),
            trend:
              newPrice > stock.currentPrice
                ? 'up'
                : newPrice < stock.currentPrice
                ? 'down'
                : 'flat',
            timestamp: Date.now(),
          };
        })
      );
    }, 5000);
  }

  private mergePrices(incoming: Omit<StockData, 'active' | 'trend' | 'previousPrice'>[]): void {
    this.stocks.update(current =>
      current.map(stock => {
        const fresh = incoming.find(i => i.symbol === stock.symbol);
        if (!fresh || !stock.active) return stock;

        return {
          ...stock,
          previousPrice: stock.currentPrice,
          currentPrice: fresh.currentPrice,
          dailyHigh: fresh.dailyHigh,
          dailyLow: fresh.dailyLow,
          weekHigh52: fresh.weekHigh52,
          weekLow52: fresh.weekLow52,
          trend:
            fresh.currentPrice > stock.currentPrice
              ? 'up'
              : fresh.currentPrice < stock.currentPrice
              ? 'down'
              : 'flat',
          timestamp: fresh.timestamp,
        };
      })
    );
  }

  toggleStock(symbol: string): void {
    this.stocks.update(current =>
      current.map(s =>
        s.symbol === symbol
          ? {
              ...s,
              active: !s.active,
              trend: !s.active ? s.trend : 'flat',
            }
          : s
      )
    );
  }

  ngOnDestroy(): void {
    this.ws?.close();
    clearInterval(this.intervalId);
  }
}