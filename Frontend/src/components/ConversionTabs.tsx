/**
 * Conversion Tabs Component
 * Provides tab interface for switching between conversion modes
 */

import React from 'react';
import './ConversionTabs.css';

export type ConversionMode = 'crypto' | 'fiat' | 'mixed';

interface ConversionTabsProps {
  activeMode: ConversionMode;
  onModeChange: (mode: ConversionMode) => void;
}

export const ConversionTabs: React.FC<ConversionTabsProps> = ({
  activeMode,
  onModeChange,
}) => {
  return (
    <div className="conversion-tabs">
      <button
        type="button"
        className={`conversion-tab ${activeMode === 'crypto' ? 'active' : ''}`}
        onClick={() => onModeChange('crypto')}
        aria-pressed={activeMode === 'crypto'}
        aria-label="Crypto to Crypto conversion"
      >
        <span className="tab-icon">₿</span>
        <span className="tab-label">Crypto → Crypto</span>
      </button>
      <button
        type="button"
        className={`conversion-tab ${activeMode === 'fiat' ? 'active' : ''}`}
        onClick={() => onModeChange('fiat')}
        aria-pressed={activeMode === 'fiat'}
        aria-label="Fiat to Fiat conversion"
      >
        <span className="tab-icon">$</span>
        <span className="tab-label">Fiat → Fiat</span>
      </button>
      <button
        type="button"
        className={`conversion-tab ${activeMode === 'mixed' ? 'active' : ''}`}
        onClick={() => onModeChange('mixed')}
        aria-pressed={activeMode === 'mixed'}
        aria-label="Crypto to Fiat conversion"
      >
        <span className="tab-icon">⇄</span>
        <span className="tab-label">Crypto ↔ Fiat</span>
      </button>
    </div>
  );
};
