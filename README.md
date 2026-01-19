# Dynamic Crypto Conversion System

A full-stack TypeScript application for real-time cryptocurrency conversion with live rates from Binance API.

## 🚀 Features

- **Real-time Rates**: Fetches live crypto prices from Binance API every 8 seconds
- **Dynamic Coins**: Automatically discovers and supports all available coins from Binance
- **Multi-hop Conversion**: Supports direct rates, inverse rates, and multi-hop paths (e.g., BTC → USDT → ETH)
- **Decimal-Safe**: Uses decimal.js for precision-safe calculations (no floating-point errors)
- **Type-Safe**: Full TypeScript implementation
- **Modern Stack**: React + Express + TypeScript

## 📁 Project Structure

```
Ai Project/
├── Backend/          # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── services/    # Price fetcher (Binance API)
│   │   ├── engine/       # Conversion engine
│   │   ├── controllers/  # API controllers
│   │   ├── routes/       # Express routes
│   │   └── server.ts     # Express server
│   └── package.json
│
├── Frontend/         # React + TypeScript
│   ├── src/
│   │   ├── services/    # API client
│   │   ├── hooks/       # React hooks
│   │   ├── components/  # React components
│   │   └── App.tsx
│   └── package.json
│
└── shared/          # Shared types and utilities
    ├── currency/     # Currency types
    └── decimal/      # Decimal math utilities
```

## 🛠️ Quick Start

### 1. Install Backend Dependencies

```bash
cd Backend
npm install
```

### 2. Start Backend Server

```bash
npm run dev
```

The backend will start on `http://localhost:3001`

### 3. Install Frontend Dependencies

```bash
cd Frontend
npm install
```

### 4. Start Frontend Development Server

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## 📡 API Endpoints

### POST `/api/convert`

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

### GET `/api/coins`

Get list of all available coins.

**Response:**
```json
{
  "coins": ["BTC", "ETH", "USDT", "BNB", "SOL", ...]
}
```

## 🔧 Configuration

### Backend

- **Port**: Set `PORT` environment variable (default: 3001)
- **Update Interval**: Configured in `PriceFetcherManager` (default: 8000ms)

### Frontend

- **API URL**: Set `VITE_API_URL` in `.env` (default: `http://localhost:3001/api`)

## 🎯 How It Works

1. **Backend**:
   - Fetches live prices from Binance API every 8 seconds
   - Normalizes prices into priceMap format
   - Handles conversion requests with multi-hop support
   - Uses decimal.js for precision-safe calculations

2. **Frontend**:
   - Fetches available coins from backend
   - Sends conversion requests to backend
   - Updates results in real-time as user types
   - Displays errors and loading states

## 🧪 Testing

### Test Backend Health

```bash
curl http://localhost:3001/health
```

### Test Conversion

```bash
curl -X POST http://localhost:3001/api/convert \
  -H "Content-Type: application/json" \
  -d '{"amount": "1", "from": "BTC", "to": "USDT"}'
```

### Test Coins List

```bash
curl http://localhost:3001/api/coins
```

## 📝 Error Handling

The system handles various error scenarios:

- **RATE_NOT_FOUND**: No conversion path available
- **INVALID_AMOUNT**: Invalid amount provided
- **UNSUPPORTED_CURRENCY**: Currency not in price map
- **SERVICE_UNAVAILABLE**: Price data not ready yet

## 🔒 Security Notes

- Backend uses CORS for frontend access
- All calculations use decimal.js to prevent precision issues
- Input validation on both frontend and backend

## 📚 Technologies

- **Backend**: Node.js, Express, TypeScript, Axios, decimal.js
- **Frontend**: React, TypeScript, Vite, decimal.js
- **API**: Binance Public API

## 🚀 Production Deployment

1. Build backend:
```bash
cd Backend
npm run build
npm start
```

2. Build frontend:
```bash
cd Frontend
npm run build
```

3. Serve frontend build files with a static server or integrate with backend

## 📄 License

MIT
