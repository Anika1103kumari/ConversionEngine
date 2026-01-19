/**
 * Custom hook for fetching available coins with types
 * Auto-refreshes every 8 seconds to stay in sync with backend price updates
 */

import { useState, useEffect, useRef } from 'react';
import { getCoins, Currency } from '../services/api';

interface UseCoinsState {
  coins: Currency[];
  loading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

/**
 * Hook for fetching available coins from backend
 * Refreshes every 8 seconds to match backend price update interval
 */
export const useCoins = (): UseCoinsState => {
  const [coins, setCoins] = useState<Currency[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;

    const fetchCoins = async () => {
      // Don't show loading spinner on subsequent fetches to avoid UI flicker
      const isInitialLoad = coins.length === 0;
      
      if (isInitialLoad) {
        setLoading(true);
      }
      setError(null);

      try {
        const data = await getCoins();
        if (isMountedRef.current) {
          setCoins(data);
          setLastUpdate(new Date());
        }
      } catch (err) {
        if (isMountedRef.current) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to fetch coins';
          // Only set error on initial load, don't break UI on background refresh failures
          if (isInitialLoad) {
            setError(errorMessage);
            setCoins([]);
          }
        }
      } finally {
        if (isMountedRef.current && isInitialLoad) {
          setLoading(false);
        }
      }
    };

    // Initial fetch
    fetchCoins();

    // Refresh coins every 8 seconds (matches backend price update interval)
    const interval = setInterval(fetchCoins, 8000);

    return () => {
      isMountedRef.current = false;
      clearInterval(interval);
    };
  }, []); // Empty deps - only run on mount/unmount

  return {
    coins,
    loading,
    error,
    lastUpdate,
  };
};
