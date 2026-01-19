# Currency Conversion Backend

Node.js + Express + TypeScript backend for dynamic crypto conversion with real-time rates from Binance API.

## Features

- ✅ Real-time crypto prices from Binance API (updates every 8 seconds)
- ✅ POST `/api/convert` - Convert between any supported currencies
- ✅ GET `/api/coins` - Get list of all available coins
- ✅ Multi-hop conversion support (e.g., BTC → USDT → ETH)
- ✅ Decimal-safe calculations using decimal.js
- ✅ Comprehensive error handling

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Install dependencies:
```bash
cd Backend
npm install
```

2. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:3001`

### API Endpoints

#### POST `/api/convert`

Convert currency from one to another.

**Request:**
```json
{
  "amount": "1.5",
  "from": "BTC",
  "to": "USDT"
}
```

**Response:**
```json
{
  "value": "97500.18",
  "rate": "65000.12",
  "invertedRate": "0.00001538"
}
```

#### GET `/api/coins`

Get list of all available coins.

**Response:**
```json
{
  "coins": ["BTC", "ETH", "USDT", "BNB", ...]
}
```

#### GET `/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "pricePairs": 1234,
  "timestamp": "2024-01-19T..."
}
```

## Project Structure

```
Backend/
├── src/
│   ├── services/
│   │   └── priceFetcher.ts      # Binance API integration
│   ├── engine/
│   │   └── convert.ts           # Conversion engine logic
│   ├── controllers/
│   │   └── conversionController.ts
│   ├── routes/
│   │   └── conversionRoutes.ts
│   └── server.ts                # Express server
├── package.json
└── tsconfig.json
```

## How It Works

1. **Price Fetcher**: Fetches live prices from Binance API every 8 seconds
2. **Price Normalization**: Converts Binance symbols (e.g., "BTCUSDT") to priceMap format ("BTC_USDT")
3. **Conversion Engine**: Supports:
   - Direct rates (BTC → USDT)
   - Inverse rates (USDT → BTC)
   - Multi-hop conversions (BTC → USDT → ETH)
4. **Decimal Safety**: All calculations use decimal.js to avoid floating-point errors

## Error Handling

The API returns structured errors:

```json
{
  "error": "RATE_NOT_FOUND",
  "message": "Cannot find conversion rate from X to Y"
}
```

Error codes:
- `RATE_NOT_FOUND` - No conversion path available
- `INVALID_AMOUNT` - Invalid amount provided
- `UNSUPPORTED_CURRENCY` - Currency not supported
- `SERVICE_UNAVAILABLE` - Price data not ready yet
