/**
 * Currency Conversion Engine Types
 * Framework-agnostic shared business logic types
 * Safe for crypto precision (using string types for amounts)
 */

/**
 * Supported currency codes
 * Includes major cryptocurrencies and fiat currencies
 */
export type CurrencyCode =
  | 'BTC'
  | 'ETH'
  | 'USDT'
  | 'USDC'
  | 'BNB'
  | 'SOL'
  | 'XRP'
  | 'ADA'
  | 'DOGE'
  | 'DOT'
  | 'MATIC'
  | 'AVAX'
  | 'LINK'
  | 'UNI'
  | 'LTC'
  | 'ATOM'
  | 'ETC'
  | 'XLM'
  | 'ALGO'
  | 'VET'
  | 'ICP'
  | 'FIL'
  | 'TRX'
  | 'EOS'
  | 'AAVE'
  | 'MKR'
  | 'COMP'
  | 'SUSHI'
  | 'YFI'
  | 'SNX'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'CNY'
  | 'INR'
  | 'AUD'
  | 'CAD'
  | 'CHF'
  | 'NZD'
  | 'SGD'
  | 'HKD'
  | 'KRW'
  | 'BRL'
  | 'MXN'
  | 'ZAR'
  | 'RUB'
  | 'TRY'
  | 'SEK'
  | 'NOK'
  | 'DKK'
  | 'PLN'
  | 'CZK'
  | 'HUF';

/**
 * Price map structure supporting direct and inverse rates
 * Key format: "FROM_TO" (e.g., "BTC_USD", "ETH_BTC")
 * Value: rate as string for precision safety
 */
export type PriceMap = Record<string, string>;

/**
 * Input interface for currency conversion
 */
export interface ConvertInput {
  /**
   * Amount to convert (as string for precision safety)
   */
  amount: string;

  /**
   * Source currency code
   */
  from: CurrencyCode;

  /**
   * Target currency code
   */
  to: CurrencyCode;

  /**
   * Price map containing exchange rates
   * Format: "FROM_TO" -> rate (e.g., "BTC_USD" -> "50000")
   */
  priceMap: PriceMap;

  /**
   * Decimal precision for result (default: 8)
   * Used for rounding the final converted value
   */
  precision?: number;
}

/**
 * Result interface for currency conversion
 */
export interface ConvertResult {
  /**
   * Converted value (as string for precision safety)
   */
  value: string;

  /**
   * Direct exchange rate used for conversion
   * Format: "1 {from} = {rate} {to}"
   */
  rate: string;

  /**
   * Inverse exchange rate
   * Format: "1 {to} = {invertedRate} {from}"
   */
  invertedRate: string;
}

/**
 * Public Engine API interface
 * Defines the contract for currency conversion engine implementations
 */
export interface CurrencyConversionEngine {
  /**
   * Convert currency from one code to another
   * @param input - Conversion input parameters
   * @returns Conversion result with value and rates
   */
  convert(input: ConvertInput): ConvertResult;
}
