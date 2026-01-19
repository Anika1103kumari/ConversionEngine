/**
 * Express Server
 * Main entry point for the backend API
 */

import express from 'express';
import cors from 'cors';
import { createConversionRoutes } from './routes/conversionRoutes';
import { PriceFetcherManager } from './services/priceFetcher';
import { FiatRateFetcherManager } from './services/fiatRateFetcher';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize price fetchers
const cryptoPriceFetcher = new PriceFetcherManager(8000); // Update every 8 seconds
const fiatRateFetcher = new FiatRateFetcherManager(60000); // Update every 60 seconds

// Start fetching prices
cryptoPriceFetcher.start().catch((error) => {
  console.error('Failed to start crypto price fetcher:', error);
});

fiatRateFetcher.start().catch((error) => {
  console.error('Failed to start fiat rate fetcher:', error);
});

// Routes
app.use('/api', createConversionRoutes(cryptoPriceFetcher, fiatRateFetcher));

// Health check
app.get('/health', (req, res) => {
  const cryptoPriceMap = cryptoPriceFetcher.getPriceMap();
  const fiatPriceMap = fiatRateFetcher.getFiatPriceMap();
  res.json({
    status: 'ok',
    cryptoPricePairs: Object.keys(cryptoPriceMap).length,
    fiatPricePairs: Object.keys(fiatPriceMap).length,
    timestamp: new Date().toISOString(),
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Price fetcher started (updates every 8 seconds)`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  cryptoPriceFetcher.stop();
  fiatRateFetcher.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  cryptoPriceFetcher.stop();
  fiatRateFetcher.stop();
  process.exit(0);
});
