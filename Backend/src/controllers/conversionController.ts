/**
 * Conversion Controller
 * Handles conversion API requests with support for crypto, fiat, and mixed conversions
 */

import { Request, Response } from 'express';
import { ConversionError } from '../engine/convert';
import { unifiedConvert, ConversionMode } from '../engine/unifiedEngine';
import { PriceFetcherManager } from '../services/priceFetcher';
import { FiatRateFetcherManager } from '../services/fiatRateFetcher';

export class ConversionController {
  constructor(
    private cryptoPriceFetcher: PriceFetcherManager,
    private fiatRateFetcher: FiatRateFetcherManager
  ) {}

  /**
   * POST /convert
   * Convert currency (supports crypto-crypto, fiat-fiat, and mixed conversions)
   */
  convert = async (req: Request, res: Response): Promise<void> => {
    try {
      const { amount, from, to, mode } = req.body;

      // Validate input
      if (!amount || !from || !to) {
        res.status(400).json({
          error: 'Missing required fields',
          message: 'amount, from, and to are required',
        });
        return;
      }

      const cryptoPriceMap = this.cryptoPriceFetcher.getPriceMap();
      const fiatPriceMap = this.fiatRateFetcher.getFiatPriceMap();

      // Determine conversion mode if not provided
      let conversionMode: ConversionMode = mode || 'crypto';
      if (!mode) {
        // Auto-detect mode based on currency types
        const cryptoCurrencies = new Set<string>();
        Object.keys(cryptoPriceMap).forEach((key) => {
          const [f, t] = key.split('_');
          cryptoCurrencies.add(f);
          cryptoCurrencies.add(t);
        });

        const fiatCurrencies = new Set<string>();
        Object.keys(fiatPriceMap).forEach((key) => {
          const [f, t] = key.split('_');
          fiatCurrencies.add(f);
          fiatCurrencies.add(t);
        });

        const fromUpper = String(from).toUpperCase();
        const toUpper = String(to).toUpperCase();

        const fromIsCrypto = cryptoCurrencies.has(fromUpper);
        const toIsCrypto = cryptoCurrencies.has(toUpper);
        const fromIsFiat = fiatCurrencies.has(fromUpper);
        const toIsFiat = fiatCurrencies.has(toUpper);

        if (fromIsCrypto && toIsCrypto) {
          conversionMode = 'crypto';
        } else if (fromIsFiat && toIsFiat) {
          conversionMode = 'fiat';
        } else if ((fromIsCrypto && toIsFiat) || (fromIsFiat && toIsCrypto)) {
          conversionMode = 'mixed';
        } else {
          // Default to crypto if uncertain
          conversionMode = 'crypto';
        }
      }

      // Validate mode
      if (!['crypto', 'fiat', 'mixed'].includes(conversionMode)) {
        res.status(400).json({
          error: 'INVALID_MODE',
          message: 'Mode must be one of: crypto, fiat, mixed',
        });
        return;
      }

      if (Object.keys(cryptoPriceMap).length === 0 && conversionMode !== 'fiat') {
        res.status(503).json({
          error: 'SERVICE_UNAVAILABLE',
          message: 'Crypto price data is not available yet. Please try again in a moment.',
        });
        return;
      }

      if (Object.keys(fiatPriceMap).length === 0 && conversionMode !== 'crypto') {
        res.status(503).json({
          error: 'SERVICE_UNAVAILABLE',
          message: 'Fiat rate data is not available yet. Please try again in a moment.',
        });
        return;
      }

      const result = unifiedConvert({
        amount: String(amount),
        from: String(from).toUpperCase(),
        to: String(to).toUpperCase(),
        mode: conversionMode as ConversionMode,
        cryptoPriceMap,
        fiatPriceMap,
        precision: 8,
      });

      res.json(result);
    } catch (error) {
      if (error instanceof ConversionError) {
        const statusCode =
          error.code === 'INVALID_AMOUNT' || error.code === 'UNSUPPORTED_CURRENCY'
            ? 400
            : error.code === 'RATE_NOT_FOUND'
            ? 404
            : 500;

        res.status(statusCode).json({
          error: error.code,
          message: error.message,
        });
      } else {
        console.error('Conversion error:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;
        console.error('Error details:', { errorMessage, errorStack });
        res.status(500).json({
          error: 'INTERNAL_ERROR',
          message: errorMessage || 'An unexpected error occurred',
        });
      }
    }
  };

  /**
   * GET /coins
   * Get list of available currencies with their types (crypto/fiat)
   */
  getCoins = async (req: Request, res: Response): Promise<void> => {
    try {
      const cryptoCurrencies = this.cryptoPriceFetcher.getAvailableCurrencies();
      const fiatCurrencies = this.fiatRateFetcher.getAvailableFiatCurrencies();

      // Create currency list with types
      // Special handling: USD should be fiat, USDT/USDC should be crypto
      const currencyMap = new Map<string, { symbol: string; name: string; type: 'crypto' | 'fiat' }>();
      
      // First add all crypto currencies (except USD which should be fiat)
      cryptoCurrencies.forEach((symbol) => {
        if (symbol !== 'USD') {
          currencyMap.set(symbol, {
            symbol,
            name: symbol,
            type: 'crypto',
          });
        }
      });
      
      // Then add all fiat currencies (USD will be marked as fiat)
      fiatCurrencies.forEach((symbol) => {
        currencyMap.set(symbol, {
          symbol,
          name: symbol,
          type: 'fiat',
        });
      });

      const uniqueCurrencies = Array.from(currencyMap.values()).sort((a, b) => 
        a.symbol.localeCompare(b.symbol)
      );

      if (uniqueCurrencies.length === 0) {
        res.status(503).json({
          error: 'SERVICE_UNAVAILABLE',
          message: 'Currency data is not available yet. Please try again in a moment.',
        });
        return;
      }

      res.json({ coins: uniqueCurrencies });
    } catch (error) {
      console.error('Get coins error:', error);
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      });
    }
  };
}
