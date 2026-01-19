/**
 * Decimal utilities for backend
 * Direct implementation to avoid import issues
 */

import Decimal from 'decimal.js';

/**
 * Multiply two decimal numbers
 */
export const mul = (a: string, b: string): string => {
  const result = new Decimal(a).times(new Decimal(b));
  return result.toString();
};

/**
 * Divide two decimal numbers
 */
export const div = (a: string, b: string, precision?: number): string => {
  const divisor = new Decimal(b);
  
  if (divisor.isZero()) {
    throw new Error('Division by zero');
  }

  const dividend = new Decimal(a);
  const result = dividend.dividedBy(divisor);
  
  if (precision !== undefined) {
    return result.toDecimalPlaces(precision, Decimal.ROUND_DOWN).toString();
  }
  
  return result.toString();
};

/**
 * Format a decimal value to a specific number of decimal places
 */
export const format = (value: string, decimals: number): string => {
  if (decimals < 0) {
    throw new Error('Decimals must be a non-negative integer');
  }
  
  const decimal = new Decimal(value);
  return decimal.toDecimalPlaces(decimals, Decimal.ROUND_DOWN).toString();
};
