/**
 * Conversion Form Component
 * Fixed: Proper state management, tab-based filtering, and conversion logic
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useCurrencyConversion } from '../hooks/useCurrencyConversion';
import { useCoins } from '../hooks/useCoins';
import { SelectDropdown } from './SelectDropdown';
import { ConversionTabs, ConversionMode } from './ConversionTabs';
import './SelectDropdown.css';
import './ConversionTabs.css';

export const ConversionForm: React.FC = () => {
  const { coins, loading: coinsLoading, error: coinsError, lastUpdate } = useCoins();
  
  // Single source of truth for state
  const [mode, setMode] = useState<ConversionMode>('crypto');
  const [amount, setAmount] = useState<string>('');
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');

  // Get currency type helper
  const getCurrencyType = useCallback((symbol: string): 'crypto' | 'fiat' | null => {
    if (!symbol || coins.length === 0) return null;
    const coin = coins.find((c) => c.symbol === symbol);
    return coin ? coin.type : null;
  }, [coins]);

  // Filter currencies for From dropdown based on mode
  const fromCurrencies = useMemo(() => {
    if (coins.length === 0) return [];
    
    if (mode === 'crypto') {
      return coins.filter((c) => c.type === 'crypto').map((c) => c.symbol);
    } else if (mode === 'fiat') {
      return coins.filter((c) => c.type === 'fiat').map((c) => c.symbol);
    } else {
      // Mixed mode: show all currencies
      return coins.map((c) => c.symbol);
    }
  }, [coins, mode]);

  // Filter currencies for To dropdown based on mode AND From selection
  const toCurrencies = useMemo(() => {
    if (coins.length === 0) return [];
    
    if (mode === 'crypto') {
      // Crypto mode: To dropdown shows crypto only
      return coins.filter((c) => c.type === 'crypto').map((c) => c.symbol);
    } else if (mode === 'fiat') {
      // Fiat mode: To dropdown shows fiat only
      return coins.filter((c) => c.type === 'fiat').map((c) => c.symbol);
    } else {
      // Mixed mode: To dropdown shows opposite type of From
      if (!from) {
        // No From selected → show all (will be filtered when From is selected)
        return coins.map((c) => c.symbol);
      }
      
      const fromType = getCurrencyType(from);
      if (fromType === 'crypto') {
        // From is crypto → To must be fiat
        return coins.filter((c) => c.type === 'fiat').map((c) => c.symbol);
      } else if (fromType === 'fiat') {
        // From is fiat → To must be crypto
        return coins.filter((c) => c.type === 'crypto').map((c) => c.symbol);
      } else {
        // From type unknown → show all
        return coins.map((c) => c.symbol);
      }
    }
  }, [coins, mode, from, getCurrencyType]);

  // Memoize sorted currencies
  const sortedFromCurrencies = useMemo(() => {
    return [...fromCurrencies].sort((a, b) => a.localeCompare(b));
  }, [fromCurrencies]);

  const sortedToCurrencies = useMemo(() => {
    return [...toCurrencies].sort((a, b) => a.localeCompare(b));
  }, [toCurrencies]);

  // Initialize default selections when coins are loaded
  useEffect(() => {
    if (coins.length > 0 && !coinsLoading && !from) {
      // Set initial From based on mode
      if (mode === 'crypto') {
        const btcIndex = sortedFromCurrencies.findIndex((c) => c === 'BTC');
        setFrom(btcIndex !== -1 ? 'BTC' : sortedFromCurrencies[0] || '');
      } else if (mode === 'fiat') {
        const usdIndex = sortedFromCurrencies.findIndex((c) => c === 'USD');
        setFrom(usdIndex !== -1 ? 'USD' : sortedFromCurrencies[0] || '');
      } else {
        // Mixed mode: prefer crypto first
        const btcIndex = sortedFromCurrencies.findIndex((c) => c === 'BTC');
        setFrom(btcIndex !== -1 ? 'BTC' : sortedFromCurrencies[0] || '');
      }
    }
  }, [coins.length, coinsLoading, mode, sortedFromCurrencies, from]);

  // Reset selections when mode changes
  useEffect(() => {
    if (sortedFromCurrencies.length > 0 && !coinsLoading) {
      // Reset From if invalid for new mode or empty
      const fromIsValid = from && sortedFromCurrencies.includes(from);
      if (!fromIsValid) {
        let newFrom = '';
        if (mode === 'crypto') {
          const btcIndex = sortedFromCurrencies.findIndex((c) => c === 'BTC');
          newFrom = btcIndex !== -1 ? 'BTC' : sortedFromCurrencies[0] || '';
        } else if (mode === 'fiat') {
          const usdIndex = sortedFromCurrencies.findIndex((c) => c === 'USD');
          newFrom = usdIndex !== -1 ? 'USD' : sortedFromCurrencies[0] || '';
        } else {
          // Mixed mode: prefer crypto first
          const btcIndex = sortedFromCurrencies.findIndex((c) => c === 'BTC');
          newFrom = btcIndex !== -1 ? 'BTC' : sortedFromCurrencies[0] || '';
        }
        setFrom(newFrom);
        // Reset To when From changes
        setTo('');
      }
    }
  }, [mode, sortedFromCurrencies, coinsLoading, from]);

  // Reset To when From changes (especially in mixed mode)
  useEffect(() => {
    if (sortedToCurrencies.length > 0 && !coinsLoading && from) {
      const toIsValid = sortedToCurrencies.includes(to);
      if (!toIsValid || !to) {
        // Set appropriate default based on mode and From
        if (mode === 'crypto') {
          const usdtIndex = sortedToCurrencies.findIndex((c) => c === 'USDT');
          setTo(usdtIndex !== -1 ? 'USDT' : sortedToCurrencies[0] || '');
        } else if (mode === 'fiat') {
          const eurIndex = sortedToCurrencies.findIndex((c) => c === 'EUR');
          setTo(eurIndex !== -1 ? 'EUR' : sortedToCurrencies[0] || '');
        } else {
          // Mixed mode: set based on From type
          const fromType = getCurrencyType(from);
          if (fromType === 'crypto') {
            // From is crypto → To should be fiat (USD preferred)
            const usdIndex = sortedToCurrencies.findIndex((c) => c === 'USD');
            setTo(usdIndex !== -1 ? 'USD' : sortedToCurrencies[0] || '');
          } else if (fromType === 'fiat') {
            // From is fiat → To should be crypto (USDT preferred)
            const usdtIndex = sortedToCurrencies.findIndex((c) => c === 'USDT');
            setTo(usdtIndex !== -1 ? 'USDT' : sortedToCurrencies[0] || '');
          } else {
            setTo(sortedToCurrencies[0] || '');
          }
        }
      }
    }
  }, [mode, from, sortedToCurrencies, coinsLoading, getCurrencyType]);

  // Handle mode change - reset state immediately
  const handleModeChange = useCallback((newMode: ConversionMode) => {
    setMode(newMode);
    // Reset selections - they will be set by useEffect hooks
    setFrom('');
    setTo('');
  }, []);

  const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  }, []);

  const handleFromChange = useCallback((value: string) => {
    setFrom(value);
    // Reset To - it will be set by useEffect
    setTo('');
  }, []);

  const handleToChange = useCallback((value: string) => {
    setTo(value);
  }, []);

  const handleSwap = useCallback(() => {
    // Only swap if both currencies are valid for swapped positions
    const fromType = getCurrencyType(from);
    const toType = getCurrencyType(to);
    
    if (mode === 'mixed') {
      // In mixed mode, swap only if types are opposite
      if (fromType !== toType && fromType && toType) {
        setFrom(to);
        setTo(from);
      }
    } else {
      // In crypto/fiat mode, swap is always valid
      if (from && to) {
        setFrom(to);
        setTo(from);
      }
    }
  }, [from, to, mode, getCurrencyType]);

  // Conversion hook - only call if both from and to are set
  const { result, error, loading: conversionLoading } = useCurrencyConversion({
    amount,
    from,
    to,
    mode,
    enabled: !!from && !!to && !!amount,
    autoRefresh: true,
    refreshInterval: 8000,
  });

  // Format last update time
  const lastUpdateText = useMemo(() => {
    if (!lastUpdate) return null;
    const now = new Date();
    const diffMs = now.getTime() - lastUpdate.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    
    if (diffSec < 10) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    return lastUpdate.toLocaleTimeString();
  }, [lastUpdate]);

  return (
    <div className="conversion-form">
      {/* Conversion Mode Tabs */}
      <ConversionTabs activeMode={mode} onModeChange={handleModeChange} />

      {coinsLoading && coins.length === 0 && (
        <div className="loading-message">
          Loading available currencies...
        </div>
      )}

      {coinsError && coins.length === 0 && (
        <div className="error-message" role="alert">
          {coinsError}
        </div>
      )}

      {(coins.length > 0 || !coinsLoading) && (
        <>
          <div className="form-group">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="Enter amount (e.g., 1.5)"
              className="input-field"
              disabled={coinsLoading && coins.length === 0}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <SelectDropdown
                id="from"
                label="From"
                value={from}
                options={sortedFromCurrencies}
                onChange={handleFromChange}
                disabled={coinsLoading && coins.length === 0}
                placeholder="Select currency"
              />
            </div>

            <button
              type="button"
              onClick={handleSwap}
              className="swap-button"
              aria-label="Swap currencies"
              disabled={coinsLoading && coins.length === 0 || !from || !to}
            >
              ⇄
            </button>

            <div className="form-group">
              <SelectDropdown
                id="to"
                label="To"
                value={to}
                options={sortedToCurrencies}
                onChange={handleToChange}
                disabled={coinsLoading && coins.length === 0 || !from}
                placeholder="Select currency"
              />
            </div>
          </div>

          {conversionLoading && amount && from && to && coins.length > 0 && (
            <div className="loading-message">
              Converting...
            </div>
          )}

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          {result && !error && from && to && (
            <div className="result-container">
              <div className="result-item">
                <span className="result-label">Converted Value:</span>
                <span className="result-value">{result.value} {to}</span>
              </div>
              <div className="result-item">
                <span className="result-label">Rate:</span>
                <span className="result-value">
                  1 {from} = {result.rate} {to}
                </span>
              </div>
              <div className="result-item">
                <span className="result-label">Inverse Rate:</span>
                <span className="result-value">
                  1 {to} = {result.invertedRate} {from}
                </span>
              </div>
              {lastUpdateText && (
                <div className="result-footer">
                  <span className="update-indicator">Prices updated {lastUpdateText}</span>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
