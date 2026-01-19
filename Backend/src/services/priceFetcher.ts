/**
 * Price Fetcher Service
 * Fetches live crypto prices from Binance API
 */

import axios from 'axios';
import { PriceMap } from '../../shared/currency/types.ts';

const BINANCE_API_URL = 'https://api.binance.com/api/v3/ticker/price';

interface BinancePrice {
  symbol: string;
  price: string;
}

/**
 * Normalize Binance symbol to currency pair
 * Example: "BTCUSDT" -> { from: "BTC", to: "USDT" }
 */
const normalizeSymbol = (symbol: string): { from: string; to: string } | null => {
  // Common quote currencies (in order of preference)
  const quoteCurrencies = ['USDT', 'USDC', 'BUSD', 'BTC', 'ETH', 'BNB'];
  
  for (const quote of quoteCurrencies) {
    if (symbol.endsWith(quote)) {
      const base = symbol.slice(0, -quote.length);
      return { from: base, to: quote };
    }
  }
  
  return null;
};

/**
 * Fetch all prices from Binance and normalize to priceMap
 */
export const fetchPrices = async (): Promise<PriceMap> => {
  try {
    const response = await axios.get<BinancePrice[]>(BINANCE_API_URL);
    const priceMap: PriceMap = {};

    response.data.forEach((item) => {
      const normalized = normalizeSymbol(item.symbol);
      if (normalized) {
        const key = `${normalized.from}_${normalized.to}`;
        priceMap[key] = item.price;
      }
    });

    return priceMap;
  } catch (error) {
    console.error('Error fetching prices from Binance:', error);
    throw new Error('Failed to fetch prices from Binance API');
  }
};

/**
 * Price Fetcher Manager
 * Fetches prices periodically and maintains a cache
 */
export class PriceFetcherManager {
  private priceMap: PriceMap = {};
  private updateInterval: NodeJS.Timeout | null = null;
  private updateIntervalMs: number;
  private isUpdating: boolean = false;

  constructor(updateIntervalMs: number = 8000) {
    this.updateIntervalMs = updateIntervalMs;
  }

  /**
   * Start fetching prices periodically
   */
  async start(): Promise<void> {
    // Fetch immediately
    await this.updatePrices();

    // Then fetch periodically
    this.updateInterval = setInterval(() => {
      this.updatePrices().catch((err) => {
        console.error('Error in periodic price update:', err);
      });
    }, this.updateIntervalMs);
  }

  /**
   * Stop fetching prices
   */
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Update prices from API
   */
  private async updatePrices(): Promise<void> {
    if (this.isUpdating) {
      return; // Skip if already updating
    }

    this.isUpdating = true;
    try {
      const newPriceMap = await fetchPrices();
      
      // Add USDT_USD rate (USDT is pegged to USD, so rate is ~1.0)
      // This is needed for crypto-to-fiat conversions
      // Check if USDT exists in the map first
      const hasUSDT = Object.keys(newPriceMap).some((key) => key.includes('USDT'));
      if (hasUSDT) {
        // USDT is pegged to USD, so USDT_USD ≈ 1.0
        // We use 1.0 exactly for precision
        newPriceMap['USDT_USD'] = '1.0';
        // Also add USD_USDT for inverse lookups
        newPriceMap['USD_USDT'] = '1.0';
      }
      
      this.priceMap = newPriceMap;
      console.log(`Updated ${Object.keys(newPriceMap).length} price pairs`);
    } catch (error) {
      console.error('Failed to update prices:', error);
      // Keep existing prices on error
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * Get current price map
   */
  getPriceMap(): PriceMap {
    return { ...this.priceMap };
  }

  /**
   * Get list of available currencies
   */
  getAvailableCurrencies(): string[] {
    const currencies = new Set<string>();

    Object.keys(this.priceMap).forEach((key) => {
      const [from, to] = key.split('_');
      currencies.add(from);
      currencies.add(to);
    });

    return Array.from(currencies).sort();
  }
}
