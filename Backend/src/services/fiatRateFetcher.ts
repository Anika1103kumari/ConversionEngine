/**
 * Fiat Rate Fetcher Service
 * Fetches live fiat exchange rates from exchangerate.host API
 */

import axios from 'axios';
import { PriceMap } from '../../shared/currency/types.ts';

// Using exchangerate-api.com free tier (no API key required for basic usage)
const EXCHANGE_RATE_API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';

// Common fiat currencies supported
const FIAT_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR', 'AUD', 'CAD', 'CHF', 'NZD',
  'SGD', 'HKD', 'KRW', 'BRL', 'MXN', 'ZAR', 'RUB', 'TRY', 'SEK', 'NOK',
  'DKK', 'PLN', 'CZK', 'HUF', 'THB', 'MYR', 'PHP', 'IDR', 'VND', 'ILS',
  'AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'LBP', 'EGP', 'PKR',
  'BDT', 'LKR', 'NPR', 'MMK', 'KHR', 'LAK', 'MOP', 'TWD', 'HNL', 'GTQ',
  'PAB', 'CRC', 'NIO', 'PYG', 'UYU', 'CLP', 'ARS', 'BOB', 'PEN', 'COP',
  'VES', 'DOP', 'JMD', 'BBD', 'BZD', 'BMD', 'AWG', 'ANG', 'SRD', 'GYD',
  'TTD', 'XCD', 'KYD', 'CUP', 'HTG', 'XPF', 'NZD', 'FJD', 'PGK', 'SBD',
  'VUV', 'WST', 'TOP', 'TVD', 'AOA', 'XAF', 'XOF', 'XPF', 'MAD', 'TND',
  'DZD', 'LYD', 'SDG', 'ETB', 'KES', 'UGX', 'TZS', 'RWF', 'BIF', 'DJF',
  'SOS', 'ERN', 'SZL', 'LSL', 'NAD', 'BWP', 'ZMW', 'MWK', 'MZN', 'MGA',
  'KMF', 'SCR', 'MUR', 'STN', 'CVE', 'GMD', 'GHS', 'NGN', 'XAF', 'XOF',
];

interface ExchangeRateResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

/**
 * Fetch all fiat rates from exchangerate-api.com
 * Returns rates relative to USD base
 */
export const fetchFiatRates = async (): Promise<PriceMap> => {
  try {
    const response = await axios.get<ExchangeRateResponse>(EXCHANGE_RATE_API_URL);

    if (!response.data || !response.data.rates) {
      throw new Error('Invalid response from exchangerate-api.com');
    }

    const priceMap: PriceMap = {};
    const rates = response.data.rates;
    
    // Add USD_USD = 1 for completeness
    priceMap['USD_USD'] = '1';

    // Create USD_TO_XXX pairs (direct rates)
    Object.keys(rates).forEach((currency) => {
      const rate = rates[currency];
      if (typeof rate === 'number' && rate > 0) {
        priceMap[`USD_${currency}`] = String(rate);
      }
    });

    // Create XXX_TO_USD pairs (inverse rates)
    Object.keys(rates).forEach((currency) => {
      const rate = rates[currency];
      if (typeof rate === 'number' && rate > 0) {
        priceMap[`${currency}_USD`] = String(1 / rate);
      }
    });

    // Create cross-currency pairs (XXX_TO_YYY via USD)
    // This allows conversions like EUR_TO_INR through USD
    const currencies = Object.keys(rates);
    for (let i = 0; i < currencies.length; i++) {
      for (let j = 0; j < currencies.length; j++) {
        if (i !== j) {
          const from = currencies[i];
          const to = currencies[j];
          const fromToUsd = rates[from];
          const usdToTo = rates[to];
          
          if (typeof fromToUsd === 'number' && typeof usdToTo === 'number' && fromToUsd > 0) {
            // Rate: 1 FROM = (USD_TO_TO / USD_TO_FROM) TO
            const crossRate = usdToTo / fromToUsd;
            priceMap[`${from}_${to}`] = String(crossRate);
          }
        }
      }
    }

    return priceMap;
  } catch (error) {
    console.error('Error fetching fiat rates from exchangerate-api.com:', error);
    throw new Error('Failed to fetch fiat rates from exchangerate-api.com');
  }
};

/**
 * Fiat Rate Fetcher Manager
 * Fetches fiat rates periodically and maintains a cache
 */
export class FiatRateFetcherManager {
  private fiatPriceMap: PriceMap = {};
  private updateInterval: NodeJS.Timeout | null = null;
  private updateIntervalMs: number;
  private isUpdating: boolean = false;

  constructor(updateIntervalMs: number = 60000) {
    // Fiat rates update less frequently (every 60 seconds)
    this.updateIntervalMs = updateIntervalMs;
  }

  /**
   * Start fetching fiat rates periodically
   */
  async start(): Promise<void> {
    // Fetch immediately
    await this.updateRates();

    // Then fetch periodically
    this.updateInterval = setInterval(() => {
      this.updateRates().catch((err) => {
        console.error('Error in periodic fiat rate update:', err);
      });
    }, this.updateIntervalMs);
  }

  /**
   * Stop fetching fiat rates
   */
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Update fiat rates from API
   */
  private async updateRates(): Promise<void> {
    if (this.isUpdating) {
      return; // Skip if already updating
    }

    this.isUpdating = true;
    try {
      const newPriceMap = await fetchFiatRates();
      this.fiatPriceMap = newPriceMap;
      console.log(`Updated ${Object.keys(newPriceMap).length} fiat rate pairs`);
    } catch (error) {
      console.error('Failed to update fiat rates:', error);
      // Keep existing rates on error
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * Get current fiat price map
   */
  getFiatPriceMap(): PriceMap {
    return { ...this.fiatPriceMap };
  }

  /**
   * Get list of available fiat currencies
   */
  getAvailableFiatCurrencies(): string[] {
    const currencies = new Set<string>();
    
    // Always include USD as base currency
    currencies.add('USD');

    Object.keys(this.fiatPriceMap).forEach((key) => {
      const [from, to] = key.split('_');
      currencies.add(from);
      currencies.add(to);
    });

    return Array.from(currencies).sort();
  }
}
