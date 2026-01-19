/**
 * Unified Conversion Engine
 * Handles crypto-crypto, fiat-fiat, and mixed (crypto-fiat) conversions
 * Uses Decimal.js for precision-safe calculations
 */

import { PriceMap } from '../../../shared/currency/types.ts';
import { mul, div, format } from '../utils/decimal.ts';
import { ConversionError } from './convert.ts';

export type ConversionMode = 'crypto' | 'fiat' | 'mixed';

export interface UnifiedConvertInput {
  amount: string;
  from: string;
  to: string;
  mode: ConversionMode;
  cryptoPriceMap: PriceMap;
  fiatPriceMap: PriceMap;
  precision?: number;
}

export interface UnifiedConvertResult {
  value: string;
  rate: string;
  invertedRate: string;
}

/**
 * Determine currency type (crypto or fiat)
 * USD is always fiat, USDT/USDC are always crypto
 */
const isCryptoCurrency = (currency: string, cryptoPriceMap: PriceMap): boolean => {
  const upperCurrency = currency.toUpperCase();
  // USD is always fiat, not crypto
  if (upperCurrency === 'USD') {
    return false;
  }
  const currencies = new Set<string>();
  Object.keys(cryptoPriceMap).forEach((key) => {
    const [from, to] = key.split('_');
    currencies.add(from);
    currencies.add(to);
  });
  return currencies.has(upperCurrency);
};

const isFiatCurrency = (currency: string, fiatPriceMap: PriceMap): boolean => {
  const upperCurrency = currency.toUpperCase();
  // USD is always fiat
  if (upperCurrency === 'USD') {
    return true;
  }
  const currencies = new Set<string>();
  Object.keys(fiatPriceMap).forEach((key) => {
    const [from, to] = key.split('_');
    currencies.add(from);
    currencies.add(to);
  });
  return currencies.has(upperCurrency);
};

/**
 * Get direct rate from price map
 */
const getDirectRate = (from: string, to: string, priceMap: PriceMap): string | null => {
  const key = `${from.toUpperCase()}_${to.toUpperCase()}`;
  return priceMap[key] || null;
};

/**
 * Get inverse rate from price map
 */
const getInverseRate = (from: string, to: string, priceMap: PriceMap): string | null => {
  const key = `${to.toUpperCase()}_${from.toUpperCase()}`;
  const inverseRate = priceMap[key];
  if (!inverseRate) {
    return null;
  }
  return div('1', inverseRate);
};

/**
 * Find conversion path via intermediate currencies
 * For mixed conversions, uses USDT as bridge between crypto and fiat
 */
const findConversionPath = (
  from: string,
  to: string,
  cryptoPriceMap: PriceMap,
  fiatPriceMap: PriceMap,
  mode: ConversionMode
): string[] | null => {
  const fromUpper = from.toUpperCase();
  const toUpper = to.toUpperCase();

  // Same currency
  if (fromUpper === toUpper) {
    return [fromUpper];
  }

  // Crypto to Crypto
  if (mode === 'crypto') {
    const intermediates = ['USDT', 'USDC', 'BTC', 'ETH', 'BNB'];
    for (const intermediate of intermediates) {
      const fromToIntermediate = getDirectRate(fromUpper, intermediate, cryptoPriceMap) ||
                                 getInverseRate(fromUpper, intermediate, cryptoPriceMap);
      const intermediateToTo = getDirectRate(intermediate, toUpper, cryptoPriceMap) ||
                               getInverseRate(intermediate, toUpper, cryptoPriceMap);

      if (fromToIntermediate && intermediateToTo) {
        return [fromUpper, intermediate, toUpper];
      }
    }
  }

  // Fiat to Fiat
  if (mode === 'fiat') {
    // Try USD as intermediate
    const fromToUSD = getDirectRate(fromUpper, 'USD', fiatPriceMap) ||
                      getInverseRate(fromUpper, 'USD', fiatPriceMap);
    const usdToTo = getDirectRate('USD', toUpper, fiatPriceMap) ||
                    getInverseRate('USD', toUpper, fiatPriceMap);

    if (fromToUSD && usdToTo) {
      return [fromUpper, 'USD', toUpper];
    }
  }

  // Mixed: Crypto ↔ Fiat
  if (mode === 'mixed') {
    const fromIsCrypto = isCryptoCurrency(fromUpper, cryptoPriceMap);
    const toIsCrypto = isCryptoCurrency(toUpper, cryptoPriceMap);
    const fromIsFiat = isFiatCurrency(fromUpper, fiatPriceMap);
    const toIsFiat = isFiatCurrency(toUpper, fiatPriceMap);

    // Crypto to Fiat: FROM (crypto) -> USDT -> USD -> TO (fiat)
    if (fromIsCrypto && toIsFiat) {
      // Try: FROM -> USDT -> USD -> TO
      const fromToUSDT = getDirectRate(fromUpper, 'USDT', cryptoPriceMap) ||
                         getInverseRate(fromUpper, 'USDT', cryptoPriceMap);
      
      // USDT to USD: Get from crypto map (USDT_USD exists in Binance)
      const usdtToUSD = getDirectRate('USDT', 'USD', cryptoPriceMap) ||
                        getInverseRate('USDT', 'USD', cryptoPriceMap);
      
      const usdToTo = getDirectRate('USD', toUpper, fiatPriceMap) ||
                      getInverseRate('USD', toUpper, fiatPriceMap);

      if (fromToUSDT && usdtToUSD && usdToTo) {
        return [fromUpper, 'USDT', 'USD', toUpper];
      }

      // Try: FROM -> USD -> TO (if FROM has direct USD rate in crypto map)
      const fromToUSD = getDirectRate(fromUpper, 'USD', cryptoPriceMap) ||
                        getInverseRate(fromUpper, 'USD', cryptoPriceMap);
      if (fromToUSD && usdToTo) {
        return [fromUpper, 'USD', toUpper];
      }

      // Try: FROM -> USDT -> TO (if USDT->TO exists in fiat map - unlikely but possible)
      const usdtToTo = getDirectRate('USDT', toUpper, fiatPriceMap) ||
                       getInverseRate('USDT', toUpper, fiatPriceMap);
      if (fromToUSDT && usdtToTo) {
        return [fromUpper, 'USDT', toUpper];
      }
    }

    // Fiat to Crypto: FROM (fiat) -> USD -> USDT -> TO (crypto)
    if (fromIsFiat && toIsCrypto) {
      // Try: FROM -> USD -> USDT -> TO
      const fromToUSD = getDirectRate(fromUpper, 'USD', fiatPriceMap) ||
                        getInverseRate(fromUpper, 'USD', fiatPriceMap);
      
      // USD to USDT: Get from crypto map (we add USD_USDT = 1.0 in price fetcher)
      const usdToUSDT = getDirectRate('USD', 'USDT', cryptoPriceMap) ||
                        getInverseRate('USD', 'USDT', cryptoPriceMap);
      
      const usdtToTo = getDirectRate('USDT', toUpper, cryptoPriceMap) ||
                       getInverseRate('USDT', toUpper, cryptoPriceMap);

      if (fromToUSD && usdToUSDT && usdtToTo) {
        return [fromUpper, 'USD', 'USDT', toUpper];
      }

      // Try: FROM -> USDT -> TO (if FROM has direct USDT rate)
      // This is unlikely for fiat, but check anyway
      const fromToUSDT = getDirectRate(fromUpper, 'USDT', fiatPriceMap) ||
                         getInverseRate(fromUpper, 'USDT', fiatPriceMap) ||
                         getDirectRate(fromUpper, 'USDT', cryptoPriceMap) ||
                         getInverseRate(fromUpper, 'USDT', cryptoPriceMap);
      if (fromToUSDT && usdtToTo) {
        return [fromUpper, 'USDT', toUpper];
      }

      // Try: FROM -> USD -> TO (if TO has direct USD rate in crypto map)
      const usdToTo = getDirectRate('USD', toUpper, cryptoPriceMap) ||
                      getInverseRate('USD', toUpper, cryptoPriceMap);
      if (fromToUSD && usdToTo) {
        return [fromUpper, 'USD', toUpper];
      }
    }
  }

  return null;
};

/**
 * Calculate rate through a conversion path
 */
const calculatePathRate = (
  path: string[],
  cryptoPriceMap: PriceMap,
  fiatPriceMap: PriceMap
): string => {
  let rate = '1';

  for (let i = 0; i < path.length - 1; i++) {
    const from = path[i];
    const to = path[i + 1];

    // Try crypto price map first
    let stepRate: string | null = getDirectRate(from, to, cryptoPriceMap);
    if (!stepRate) {
      stepRate = getInverseRate(from, to, cryptoPriceMap);
    }

    // If not found, try fiat price map
    if (!stepRate) {
      stepRate = getDirectRate(from, to, fiatPriceMap);
      if (!stepRate) {
        stepRate = getInverseRate(from, to, fiatPriceMap);
      }
    }

    if (!stepRate) {
      throw new ConversionError(
        `Cannot find rate from ${from} to ${to}`,
        'RATE_NOT_FOUND'
      );
    }

    rate = mul(rate, stepRate);
  }

  return rate;
};

/**
 * Find conversion rate between two currencies
 */
const findRate = (
  from: string,
  to: string,
  cryptoPriceMap: PriceMap,
  fiatPriceMap: PriceMap,
  mode: ConversionMode
): string => {
  const fromUpper = from.toUpperCase();
  const toUpper = to.toUpperCase();

  // Same currency
  if (fromUpper === toUpper) {
    return '1';
  }

  // Try direct rate in crypto map
  let directRate = getDirectRate(fromUpper, toUpper, cryptoPriceMap);
  if (directRate) {
    return directRate;
  }

  // Try inverse rate in crypto map
  let inverseRate = getInverseRate(fromUpper, toUpper, cryptoPriceMap);
  if (inverseRate) {
    return inverseRate;
  }

  // Try direct rate in fiat map
  directRate = getDirectRate(fromUpper, toUpper, fiatPriceMap);
  if (directRate) {
    return directRate;
  }

  // Try inverse rate in fiat map
  inverseRate = getInverseRate(fromUpper, toUpper, fiatPriceMap);
  if (inverseRate) {
    return inverseRate;
  }

  // Special case for USD <-> USDT in mixed mode
  // USD is fiat, USDT is crypto, so we need to bridge them
  // We add USD_USDT = 1.0 and USDT_USD = 1.0 in price fetcher
  if (mode === 'mixed') {
    if (fromUpper === 'USD' && toUpper === 'USDT') {
      // USD -> USDT: Get from crypto map (we add USD_USDT = 1.0)
      const usdToUsdt = getDirectRate('USD', 'USDT', cryptoPriceMap);
      if (usdToUsdt) {
        return usdToUsdt;
      }
      // Fallback: use inverse of USDT_USD
      const usdtToUsd = getDirectRate('USDT', 'USD', cryptoPriceMap);
      if (usdtToUsd) {
        return div('1', usdtToUsd);
      }
    } else if (fromUpper === 'USDT' && toUpper === 'USD') {
      // USDT -> USD: Get from crypto map (we add USDT_USD = 1.0)
      const usdtToUsd = getDirectRate('USDT', 'USD', cryptoPriceMap);
      if (usdtToUsd) {
        return usdtToUsd;
      }
      // Fallback: use inverse of USD_USDT
      const usdToUsdt = getDirectRate('USD', 'USDT', cryptoPriceMap);
      if (usdToUsdt) {
        return div('1', usdToUsdt);
      }
    }
  }

  // Try multi-hop conversion
  const path = findConversionPath(fromUpper, toUpper, cryptoPriceMap, fiatPriceMap, mode);
  if (path && path.length > 1) {
    return calculatePathRate(path, cryptoPriceMap, fiatPriceMap);
  }

  throw new ConversionError(
    `Cannot find conversion rate from ${from} to ${to}. No direct rate, inverse rate, or conversion path available.`,
    'RATE_NOT_FOUND'
  );
};

/**
 * Convert currency using the unified conversion engine
 */
export const unifiedConvert = (
  input: UnifiedConvertInput
): UnifiedConvertResult => {
  const { amount, from, to, mode, cryptoPriceMap, fiatPriceMap, precision = 8 } = input;

  // Validate amount
  if (!amount || amount.trim() === '') {
    throw new ConversionError('Amount is required', 'INVALID_AMOUNT');
  }

  const amountNum = parseFloat(amount);
  if (isNaN(amountNum) || amountNum < 0) {
    throw new ConversionError('Amount must be a valid positive number', 'INVALID_AMOUNT');
  }

  // Validate currencies exist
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

  const fromUpper = from.toUpperCase();
  const toUpper = to.toUpperCase();

  // Validate based on mode
  if (mode === 'crypto') {
    if (!cryptoCurrencies.has(fromUpper)) {
      throw new ConversionError(
        `Currency ${from} is not supported as crypto`,
        'UNSUPPORTED_CURRENCY'
      );
    }
    if (!cryptoCurrencies.has(toUpper)) {
      throw new ConversionError(
        `Currency ${to} is not supported as crypto`,
        'UNSUPPORTED_CURRENCY'
      );
    }
  } else if (mode === 'fiat') {
    if (!fiatCurrencies.has(fromUpper)) {
      throw new ConversionError(
        `Currency ${from} is not supported as fiat`,
        'UNSUPPORTED_CURRENCY'
      );
    }
    if (!fiatCurrencies.has(toUpper)) {
      throw new ConversionError(
        `Currency ${to} is not supported as fiat`,
        'UNSUPPORTED_CURRENCY'
      );
    }
  } else if (mode === 'mixed') {
    const fromIsCrypto = cryptoCurrencies.has(fromUpper);
    const fromIsFiat = fiatCurrencies.has(fromUpper);
    const toIsCrypto = cryptoCurrencies.has(toUpper);
    const toIsFiat = fiatCurrencies.has(toUpper);

    if (!fromIsCrypto && !fromIsFiat) {
      throw new ConversionError(
        `Currency ${from} is not supported`,
        'UNSUPPORTED_CURRENCY'
      );
    }
    if (!toIsCrypto && !toIsFiat) {
      throw new ConversionError(
        `Currency ${to} is not supported`,
        'UNSUPPORTED_CURRENCY'
      );
    }
  }

  // Find the conversion rate
  const rate = findRate(fromUpper, toUpper, cryptoPriceMap, fiatPriceMap, mode);

  // Calculate converted value: amount * rate
  const value = mul(amount, rate);

  // Format value with specified precision
  const formattedValue = format(value, precision);

  // Calculate inverse rate: 1 / rate
  const invertedRate = div('1', rate);

  // Format rates with precision
  const formattedRate = format(rate, precision);
  const formattedInvertedRate = format(invertedRate, precision);

  return {
    value: formattedValue,
    rate: formattedRate,
    invertedRate: formattedInvertedRate,
  };
};
