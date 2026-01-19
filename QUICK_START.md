# 🚀 Quick Start Guide

## Both Servers Are Starting!

### Backend Server
- **URL**: http://localhost:3001
- **Status**: Check terminal for "🚀 Server running"
- **Health Check**: http://localhost:3001/health
- **API**: http://localhost:3001/api

### Frontend Server  
- **URL**: http://localhost:5173
- **Status**: Check terminal for Vite dev server URL
- **Opens automatically** in your browser

## What to Expect

1. **Backend Terminal** should show:
   ```
   🚀 Server running on http://localhost:3001
   📊 Price fetcher started (updates every 8 seconds)
   Updated 2430 price pairs
   ```

2. **Frontend Terminal** should show:
   ```
   VITE v5.x.x  ready in xxx ms
   ➜  Local:   http://localhost:5173/
   ```

3. **Browser** should open automatically to:
   - http://localhost:5173
   - You'll see the Crypto Conversion Engine interface
   - Coin dropdowns will populate automatically
   - You can start converting currencies!

## Testing the Application

1. **Select currencies**: Choose "From" and "To" currencies from dropdowns
2. **Enter amount**: Type an amount (e.g., "1" or "0.5")
3. **See results**: Conversion happens automatically as you type
4. **Swap currencies**: Click the ⇄ button to swap From/To

## If You See Errors

- **"Cannot connect to backend"**: Wait 5-10 seconds for backend to fully start
- **No coins showing**: Wait for "Updated X price pairs" message in backend
- **Port already in use**: Kill existing processes or change ports

## Stopping Servers

Press `Ctrl+C` in each terminal to stop the servers.

---

**Enjoy testing! 🎉**
