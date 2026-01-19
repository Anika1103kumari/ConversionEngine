# 🚀 Start Both Servers - Step by Step

## Method 1: Two Terminal Windows (Recommended)

### Terminal 1 - Backend Server

```bash
cd "/Users/anika/Desktop/Ai Project/Backend"
npm run dev
```

**Wait for:**
```
🚀 Server running on http://localhost:3001
📊 Price fetcher started (updates every 8 seconds)
Updated 2430 price pairs
```

**Keep this terminal open!**

### Terminal 2 - Frontend Server

```bash
cd "/Users/anika/Desktop/Ai Project/Frontend"
npm run dev
```

**Wait for:**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

**Your browser should open automatically!**

---

## Method 2: Using the Start Scripts

### Start Backend:
```bash
cd "/Users/anika/Desktop/Ai Project/Backend"
./start.sh
```

### Start Frontend (new terminal):
```bash
cd "/Users/anika/Desktop/Ai Project/Frontend"
npm run dev
```

---

## ✅ Verify Everything Works

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok","pricePairs":2430,...}`

2. **Backend Coins API:**
   ```bash
   curl http://localhost:3001/api/coins
   ```
   Should return: `{"coins":["BTC","ETH","USDT",...]}`

3. **Frontend:**
   - Open browser to: http://localhost:5173
   - You should see the Crypto Conversion Engine
   - Coin dropdowns should populate automatically

---

## 🎯 What You'll See

### In Your Browser:
- ✅ Clean purple gradient background
- ✅ "Crypto Conversion Engine" title
- ✅ Amount input field
- ✅ "From" and "To" currency dropdowns (populated with real coins)
- ✅ Swap button (⇄)
- ✅ Real-time conversion results as you type

### Features to Test:
1. **Select currencies** - Choose any two coins from dropdowns
2. **Enter amount** - Type a number (e.g., "1", "0.5", "100")
3. **See conversion** - Results appear automatically
4. **Swap currencies** - Click ⇄ to swap From/To
5. **Try different pairs** - BTC→USDT, ETH→BTC, etc.

---

## 🐛 Troubleshooting

### Backend won't start:
- Check: `cd Backend && npm install` completed
- Check: Port 3001 is not already in use
- Check: Terminal shows any error messages

### Frontend shows "Cannot connect":
- Wait 10 seconds for backend to fully start
- Check backend terminal shows "Updated X price pairs"
- Refresh browser (F5 or Cmd+R)

### No coins in dropdown:
- Wait for backend to fetch prices (5-10 seconds)
- Check backend terminal for "Updated X price pairs"
- Refresh frontend page

---

## 🛑 Stopping Servers

Press `Ctrl+C` in each terminal to stop the servers.

---

**Ready to test! Open two terminals and follow the steps above.** 🚀
