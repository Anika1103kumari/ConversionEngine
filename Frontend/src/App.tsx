/**
 * Main App Component
 * Dynamic Crypto Conversion Engine with Real-Time Rates
 */

import { ConversionForm } from './components/ConversionForm';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Crypto Conversion Engine</h1>
        <p className="subtitle">Real-time crypto prices from Binance API</p>
      </header>

      <main className="app-main">
        <ConversionForm />
      </main>

      <footer className="app-footer">
        <p>Powered by decimal.js for precision-safe calculations • Live rates from Binance</p>
      </footer>
    </div>
  );
}

export default App;
