// Market simulation — generates realistic OHLCV data and ticks it forward.
// Exposes a useMarket(symbol) hook that returns candles, latest price, and orderbook.

const SYMBOLS = {
  'BTC-USD':  { name: 'Bitcoin',     base: 67420.50, vol: 0.018, type: 'crypto', tick: 0.5 },
  'ETH-USD':  { name: 'Ethereum',    base: 3284.10,  vol: 0.022, type: 'crypto', tick: 0.05 },
  'SOL-USD':  { name: 'Solana',      base: 178.42,   vol: 0.034, type: 'crypto', tick: 0.01 },
  'NVDA':     { name: 'NVIDIA Corp', base: 124.85,   vol: 0.012, type: 'stock',  tick: 0.01 },
  'TSLA':     { name: 'Tesla Inc',   base: 248.30,   vol: 0.020, type: 'stock',  tick: 0.01 },
  'AAPL':     { name: 'Apple Inc',   base: 218.55,   vol: 0.009, type: 'stock',  tick: 0.01 },
  'SPY':      { name: 'S&P 500 ETF', base: 542.15,   vol: 0.006, type: 'stock',  tick: 0.01 },
};

// Seedable RNG for deterministic-ish initial history
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function genHistory(symbol, count = 120) {
  const cfg = SYMBOLS[symbol];
  const rng = mulberry32(symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0));
  const candles = [];
  let price = cfg.base * (0.95 + rng() * 0.1);
  const now = Date.now();
  const interval = 60_000; // 1m candles
  for (let i = count - 1; i >= 0; i--) {
    const drift = (rng() - 0.5) * cfg.vol * price * 0.4;
    const open = price;
    const range = cfg.vol * price * (0.4 + rng() * 1.2);
    const close = open + drift + (rng() - 0.5) * range * 0.6;
    const high = Math.max(open, close) + rng() * range * 0.5;
    const low = Math.min(open, close) - rng() * range * 0.5;
    const volume = Math.floor(50 + rng() * 950);
    candles.push({
      t: now - i * interval,
      o: open, h: high, l: low, c: close, v: volume,
    });
    price = close;
  }
  return candles;
}

function useMarket(symbol) {
  const [candles, setCandles] = React.useState(() => genHistory(symbol));
  const [tick, setTick] = React.useState(0);

  // Reset history when symbol changes
  React.useEffect(() => {
    setCandles(genHistory(symbol));
  }, [symbol]);

  // Tick forward every 800ms — update the last candle, occasionally start a new one
  React.useEffect(() => {
    const cfg = SYMBOLS[symbol];
    const id = setInterval(() => {
      setCandles(prev => {
        const next = prev.slice();
        const last = { ...next[next.length - 1] };
        const drift = (Math.random() - 0.5) * cfg.vol * last.c * 0.15;
        const newClose = last.c + drift;
        last.c = newClose;
        last.h = Math.max(last.h, newClose);
        last.l = Math.min(last.l, newClose);
        last.v += Math.floor(Math.random() * 30);
        next[next.length - 1] = last;

        // Roll a new candle every ~6 ticks (~5s of demo time)
        if (Math.random() < 0.16) {
          next.shift();
          next.push({
            t: Date.now(),
            o: newClose, h: newClose, l: newClose, c: newClose,
            v: Math.floor(20 + Math.random() * 80),
          });
        }
        return next;
      });
      setTick(t => t + 1);
    }, 800);
    return () => clearInterval(id);
  }, [symbol]);

  const latest = candles[candles.length - 1];
  const prev24 = candles[Math.max(0, candles.length - 60)];
  const change = latest.c - prev24.o;
  const changePct = (change / prev24.o) * 100;

  // Real order book: fetch from Binance for crypto, synthetic fallback for stocks
  const BINANCE_SYMBOLS = { 'BTC-USD': 'BTCUSDT', 'ETH-USD': 'ETHUSDT', 'SOL-USD': 'SOLUSDT' };
  const [orderbook, setOrderbook] = React.useState({ bids: [], asks: [] });

  React.useEffect(() => {
    const binanceSym = BINANCE_SYMBOLS[symbol];
    if (!binanceSym) {
      // Synthetic fallback for stocks
      const cfg = SYMBOLS[symbol];
      const mid = candles[candles.length - 1]?.c || cfg.base;
      const bids = [], asks = [];
      for (let i = 0; i < 10; i++) {
        const offset = (i + 1) * cfg.tick * (1 + Math.random() * 3);
        bids.push({ price: mid - offset, size: Math.random() * 5 + 0.1 });
        asks.push({ price: mid + offset, size: Math.random() * 5 + 0.1 });
      }
      setOrderbook({ bids, asks });
      return;
    }

    let cancelled = false;
    async function fetchBook() {
      try {
        const res = await fetch(
          `https://api.binance.com/api/v3/depth?symbol=${binanceSym}&limit=10`
        );
        if (!res.ok) throw new Error('non-200');
        const data = await res.json();
        if (cancelled) return;
        setOrderbook({
          bids: data.bids.map(([price, size]) => ({ price: parseFloat(price), size: parseFloat(size) })),
          asks: data.asks.map(([price, size]) => ({ price: parseFloat(price), size: parseFloat(size) })),
        });
      } catch {
        // Binance unreachable — keep last orderbook
      }
    }

    fetchBook();
    const id = setInterval(fetchBook, 2000);
    return () => { cancelled = true; clearInterval(id); };
  }, [symbol]);

  return { candles, latest, change, changePct, orderbook, cfg: SYMBOLS[symbol] };
}

window.SYMBOLS = SYMBOLS;
window.useMarket = useMarket;
