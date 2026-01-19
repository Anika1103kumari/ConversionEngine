/**
 * Custom hook for currency conversion
 * Calls backend API for conversion with auto-refresh
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { convertCurrency, ConversionMode } from '../services/api';

interface UseCurrencyConversionParams {
  amount: string;
  from: string;
  to: string;
  mode?: ConversionMode;
  enabled?: boolean;
  autoRefresh?: boolean; // Enable auto-refresh when prices update
  refreshInterval?: number; // Refresh interval in ms (default: 8000ms)
}

interface ConversionState {
  result: {
    value: string;
    rate: string;
    invertedRate: string;
  } | null;
  error: string | null;
  loading: boolean;
}

/**
 * Hook for currency conversion with backend API
 * Supports auto-refresh to update conversion values as prices change
 */
export const useCurrencyConversion = ({
  amount,
  from,
  to,
  mode,
  enabled = true,
  autoRefresh = true,
  refreshInterval = 8000, // Match backend price update interval
}: UseCurrencyConversionParams): ConversionState => {
  const [result, setResult] = useState<ConversionState['result']>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Memoize the conversion parameters
  const shouldConvert = useMemo(() => {
    if (!enabled) return false;
    if (!amount || amount.trim() === '') return false;
    
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum < 0) return false;
    
    if (!from || !to) return false;
    
    return true;
  }, [amount, from, to, enabled]);

  // Perform conversion
  const performConversion = useMemo(() => {
    return async (showLoading = true) => {
      if (!shouldConvert) {
        setLoading(false);
        return;
      }

      // Cancel previous request if any
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      // Validate amount format
      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum < 0) {
        if (isMountedRef.current) {
          setError('Amount must be a valid positive number');
          setLoading(false);
        }
        return;
      }

      if (showLoading) {
        setLoading(true);
      }
      
      try {
        const data = await convertCurrency(
          {
            amount: amount.trim(),
            from: from.toUpperCase(),
            to: to.toUpperCase(),
            mode,
          },
          abortControllerRef.current?.signal
        );

        if (isMountedRef.current && !abortControllerRef.current.signal.aborted) {
          setResult(data);
          setError(null);
        }
      } catch (err) {
        if (isMountedRef.current && !abortControllerRef.current.signal.aborted) {
          // Don't show error if it's just an aborted request
          if (err instanceof Error && err.name !== 'AbortError') {
            const errorMessage = err.message || 'Unknown error occurred';
            setError(errorMessage);
            setResult(null);
          }
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };
  }, [amount, from, to, mode, shouldConvert]);

  useEffect(() => {
    isMountedRef.current = true;

    // Reset error on parameter change
    setError(null);

    if (!shouldConvert) {
      setResult(null);
      setLoading(false);
      return;
    }

    // Debounce initial conversion
    const timeoutId = setTimeout(() => {
      performConversion(true);
    }, 300); // 300ms debounce for user input

    // Set up auto-refresh if enabled
    let refreshIntervalId: NodeJS.Timeout | null = null;
    if (autoRefresh && shouldConvert) {
      refreshIntervalId = setInterval(() => {
        // Silent refresh - don't show loading spinner
        performConversion(false);
      }, refreshInterval);
    }

    return () => {
      clearTimeout(timeoutId);
      if (refreshIntervalId) {
        clearInterval(refreshIntervalId);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [amount, from, to, mode, shouldConvert, autoRefresh, refreshInterval, performConversion]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    result,
    error,
    loading,
  };
};
