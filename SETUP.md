# Setup Guide - Dynamic Crypto Conversion System

## 🚀 Quick Start (5 minutes)

### Step 1: Install Backend

```bash
cd Backend
npm install
```

### Step 2: Start Backend Server

```bash
npm run dev
```

Wait for: `🚀 Server running on http://localhost:3001`
Wait for: `📊 Price fetcher started (updates every 8 seconds)`

**Keep this terminal open!**

### Step 3: Install Frontend (New Terminal)

```bash
cd Frontend
npm install
```

### Step 4: Start Frontend

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## ✅ Verification

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok","pricePairs":...,"timestamp":"..."}`

2. **Test Coins Endpoint:**
   ```bash
   curl http://localhost:3001/api/coins
   ```
   Should return: `{"coins":["BTC","ETH","USDT",...]}`

3. **Test Conversion:**
   ```bash
   curl -X POST http://localhost:3001/api/convert \
     -H "Content-Type: application/json" \
     -d '{"amount":"1","from":"BTC","to":"USDT"}'
   ```
   Should return conversion result with value, rate, and invertedRate

## 🎯 What You'll See

### Frontend Features:
- ✅ Dynamic coin dropdowns (fetched from backend)
- ✅ Real-time conversion as you type
- ✅ Live rates from Binance API
- ✅ Swap button to quickly swap currencies
- ✅ Loading states and error messages

### Backend Features:
- ✅ Fetches prices from Binance every 8 seconds
- ✅ Supports 1000+ crypto pairs
- ✅ Multi-hop conversion (BTC → USDT → ETH)
- ✅ Decimal-safe calculations

## 🔧 Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Ensure Node.js 18+ is installed
- Check `npm install` completed successfully

### Frontend can't connect to backend
- Verify backend is running on port 3001
- Check browser console for CORS errors
- Verify `VITE_API_URL` in `.env` (if set)

### No coins showing
- Wait a few seconds for initial price fetch
- Check backend logs for API errors
- Verify Binance API is accessible

### Conversion errors
- Ensure both currencies are in the coin list
- Check backend logs for rate calculation errors
- Some pairs may not have direct conversion paths

## 📊 API Endpoints

- `GET /health` - Server health check
- `GET /api/coins` - List all available coins
- `POST /api/convert` - Convert currency

## 🎨 Frontend Routes

- `/` - Main conversion interface

## 💡 Tips

1. **First Load**: Wait 5-10 seconds for initial price data
2. **Real-time Updates**: Prices update every 8 seconds automatically
3. **Multi-hop**: System automatically finds best conversion path
4. **Precision**: All calculations use 8 decimal places by default

## 🚀 Production Build

### Backend:
```bash
cd Backend
npm run build
npm start
```

### Frontend:
```bash
cd Frontend
npm run build
# Serve dist/ folder with static server
```

---

**Ready to convert! 🎉**
