/**
 * Conversion Error Class
 * Custom error for conversion-related issues
 */

export class ConversionError extends Error {
  constructor(
    message: string,
    public code: 'RATE_NOT_FOUND' | 'INVALID_AMOUNT' | 'UNSUPPORTED_CURRENCY'
  ) {
    super(message);
    this.name = 'ConversionError';
  }
}
