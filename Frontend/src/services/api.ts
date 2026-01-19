/**
 * API Service
 * Handles all backend API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export type ConversionMode = 'crypto' | 'fiat' | 'mixed';

export interface ConvertRequest {
  amount: string;
  from: string;
  to: string;
  mode?: ConversionMode;
}

export interface ConvertResponse {
  value: string;
  rate: string;
  invertedRate: string;
}

export interface Currency {
  symbol: string;
  name: string;
  type: 'crypto' | 'fiat';
}

export interface CoinsResponse {
  coins: Currency[];
}

export interface ApiError {
  error: string;
  message: string;
}

/**
 * Convert currency
 */
export const convertCurrency = async (
  request: ConvertRequest,
  signal?: AbortSignal
): Promise<ConvertResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/convert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal, // Support request cancellation
    });

    if (!response.ok) {
      try {
        const error: ApiError = await response.json();
        throw new Error(error.message || 'Conversion failed');
      } catch (parseError) {
        throw new Error(`Conversion failed: ${response.status} ${response.statusText}`);
      }
    }

    return response.json();
  } catch (error) {
    // Don't throw error for aborted requests
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(`Cannot connect to backend server at ${API_BASE_URL}. Make sure the backend is running on port 3001.`);
    }
    throw error;
  }
};

/**
 * Get available coins with types
 */
export const getCoins = async (): Promise<Currency[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/coins`);

    if (!response.ok) {
      try {
        const error: ApiError = await response.json();
        throw new Error(error.message || 'Failed to fetch coins');
      } catch (parseError) {
        throw new Error(`Failed to fetch coins: ${response.status} ${response.statusText}`);
      }
    }

    const data: CoinsResponse = await response.json();
    return data.coins;
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(`Cannot connect to backend server at ${API_BASE_URL}. Make sure the backend is running on port 3001.`);
    }
    throw error;
  }
};
