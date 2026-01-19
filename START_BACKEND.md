# 🚀 Start Backend Server

## Quick Start

```bash
cd Backend
npm run dev
```

## What to Expect

You should see:
```
🚀 Server running on http://localhost:3001
📊 Price fetcher started (updates every 8 seconds)
Updated 2430 price pairs
```

## Verify It's Working

Open a new terminal and run:
```bash
curl http://localhost:3001/health
```

Should return:
```json
{"status":"ok","pricePairs":2430,"timestamp":"..."}
```

## Keep This Terminal Open!

The backend must stay running for the frontend to work.

## If You See Errors

1. **"Cannot find module"** → Run `npm install` in the Backend directory
2. **"Port 3001 already in use"** → Kill the process or change PORT in environment
3. **"Failed to fetch prices"** → Check internet connection and Binance API access

## Next Step

Once backend is running, refresh your frontend browser tab!
