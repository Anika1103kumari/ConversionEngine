# Troubleshooting Guide

## "Failed to fetch" Error

This error means the frontend cannot connect to the backend. Follow these steps:

### Step 1: Install Backend Dependencies

```bash
cd Backend
npm install
```

### Step 2: Start Backend Server

```bash
npm run dev
```

**Wait for these messages:**
- ✅ `🚀 Server running on http://localhost:3001`
- ✅ `📊 Price fetcher started (updates every 8 seconds)`
- ✅ `Updated X price pairs` (after a few seconds)

**Keep this terminal open!**

### Step 3: Verify Backend is Running

Open a new terminal and test:

```bash
curl http://localhost:3001/health
```

Should return: `{"status":"ok","pricePairs":...,"timestamp":"..."}`

### Step 4: Refresh Frontend

Go back to your browser and refresh the page (F5 or Cmd+R).

## Common Issues

### Issue: Backend won't start

**Error: Cannot find module**
- Solution: Run `npm install` in the Backend directory

**Error: Port 3001 already in use**
- Solution: Kill the process using port 3001 or change PORT in `.env`

**Error: TypeScript errors**
- Solution: Check that all files are saved and paths are correct

### Issue: Backend starts but no prices

**Wait 5-10 seconds** - The price fetcher needs time to fetch initial data from Binance API.

Check backend logs for:
- `Updated X price pairs` - means prices are loading
- Any error messages about Binance API

### Issue: Frontend still shows error after backend starts

1. **Check browser console** (F12 → Console tab)
   - Look for CORS errors
   - Look for network errors

2. **Verify API URL**
   - Frontend expects: `http://localhost:3001/api`
   - Check `.env` file in Frontend (if exists)

3. **Hard refresh browser**
   - Windows/Linux: Ctrl+Shift+R
   - Mac: Cmd+Shift+R

### Issue: CORS errors

The backend should have CORS enabled. If you see CORS errors:
- Check that `cors` package is installed in Backend
- Verify `app.use(cors())` is in `server.ts`

## Quick Fix Checklist

- [ ] Backend dependencies installed (`cd Backend && npm install`)
- [ ] Backend server running (`npm run dev` in Backend)
- [ ] Backend shows "Server running" message
- [ ] Backend shows "Price fetcher started" message
- [ ] Health check works (`curl http://localhost:3001/health`)
- [ ] Frontend dependencies installed (`cd Frontend && npm install`)
- [ ] Frontend server running (`npm run dev` in Frontend)
- [ ] Browser refreshed

## Still Having Issues?

1. **Check both terminals** - Backend and Frontend should both be running
2. **Check ports**:
   - Backend: `http://localhost:3001`
   - Frontend: `http://localhost:5173`
3. **Check browser console** for detailed error messages
4. **Check backend terminal** for error logs
