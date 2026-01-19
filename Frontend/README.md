# Currency Conversion Frontend

React.js + TypeScript frontend for dynamic crypto conversion with real-time rates.

## Features

- ✅ Dynamic coin list from backend
- ✅ Real-time conversion as you type
- ✅ Live rates from Binance API
- ✅ Decimal-safe calculations
- ✅ Clean, responsive UI
- ✅ Error handling with user-friendly messages

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend server running (see Backend README)

### Installation

1. Install dependencies:
```bash
cd Frontend
npm install
```

2. Create `.env` file (optional, defaults to `http://localhost:3001/api`):
```bash
cp .env.example .env
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Environment Variables

- `VITE_API_URL` - Backend API URL (default: `http://localhost:3001/api`)

## Project Structure

```
Frontend/
├── src/
│   ├── services/
│   │   └── api.ts               # Backend API client
│   ├── hooks/
│   │   ├── useCurrencyConversion.ts
│   │   └── useCoins.ts
│   ├── components/
│   │   └── ConversionForm.tsx
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts
```

## How It Works

1. **Coin Fetching**: Fetches available coins from backend on mount
2. **Real-time Conversion**: Converts as user types (300ms debounce)
3. **Dynamic Dropdowns**: Populated from backend coin list
4. **Error Handling**: Displays user-friendly error messages

## Features

- **Auto-conversion**: Updates result as you type
- **Swap Button**: Quickly swap from/to currencies
- **Loading States**: Shows loading indicators during API calls
- **Error Messages**: Clear error messages for failed conversions
