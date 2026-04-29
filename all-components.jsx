// Top bar: ticker tape, asset switcher, current price, status

function TopBar({ theme, symbol, latest, change, changePct, cfg, onPick, strategy, onStrategy, botRunning, onToggle }) {
  const symbols = Object.keys(window.SYMBOLS);
  const [tickerPrices, setTickerPrices] = React.useState(() => {
    const o = {};
    symbols.forEach(s => o[s] = { p: window.SYMBOLS[s].base, c: (Math.random() - 0.5) * 4 });
    return o;
  });
  React.useEffect(() => {
    const id = setInterval(() => {
      setTickerPrices(prev => {
        const next = { ...prev };
        for (const s of symbols) {
          const cfgS = window.SYMBOLS[s];
          next[s] = { p: prev[s].p + (Math.random() - 0.5) * cfgS.vol * prev[s].p * 0.1, c: prev[s].c + (Math.random() - 0.5) * 0.05 };
        }
        return next;
      });
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const up = changePct >= 0;
  return (
    <div style={{ borderBottom: `1px solid ${theme.grid}`, background: theme.panel, flexShrink: 0 }}>
      {/* Top row: brand + status + strategy + bot toggle */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '6px 14px', borderBottom: `1px solid ${theme.grid}`, gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, background: theme.accent, boxShadow: `0 0 8px ${theme.accent}` }} />
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, fontWeight: 700, color: theme.fg, letterSpacing: '0.08em' }}>
            QUANT//TERMINAL
          </span>
          <span style={{ fontSize: 9, color: theme.dim, marginLeft: 4 }}>v4.21</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 16, fontSize: 10, color: theme.dim }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: botRunning ? theme.up : theme.down, animation: botRunning ? 'pulse 1.4s infinite' : 'none' }} />
          <span style={{ color: botRunning ? theme.up : theme.down, fontWeight: 600, letterSpacing: '0.1em' }}>
            {botRunning ? 'BOT ACTIVE' : 'BOT PAUSED'}
          </span>
          <span style={{ marginLeft: 8 }}>UPTIME 04:21:38</span>
          <span style={{ marginLeft: 8 }}>LATENCY 12ms</span>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 10, color: theme.dim, letterSpacing: '0.1em' }}>STRATEGY</span>
          <select
            value={strategy}
            onChange={e => onStrategy(e.target.value)}
            style={{
              background: theme.bg, color: theme.accent,
              border: `1px solid ${theme.grid}`, padding: '4px 8px',
              fontFamily: '"JetBrains Mono", monospace', fontSize: 11, outline: 'none',
            }}
          >
            {Object.entries(window.STRATEGIES).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
          <button
            onClick={onToggle}
            style={{
              background: botRunning ? theme.down + '22' : theme.up + '22',
              color: botRunning ? theme.down : theme.up,
              border: `1px solid ${botRunning ? theme.down : theme.up}66`,
              padding: '5px 12px', fontFamily: '"JetBrains Mono", monospace',
              fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            {botRunning ? '■ STOP BOT' : '▶ START BOT'}
          </button>
          <span style={{ fontSize: 10, color: theme.dim, fontFamily: '"JetBrains Mono", monospace' }}>
            {new Date().toLocaleString('en-US', { hour12: false })}
          </span>
        </div>
      </div>

      {/* Ticker tape */}
      <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden', height: 30, background: theme.bg, position: 'relative' }}>
        <div style={{ padding: '0 12px', fontSize: 9, color: theme.dim, letterSpacing: '0.1em', borderRight: `1px solid ${theme.grid}`, height: '100%', display:'flex', alignItems:'center', flexShrink: 0 }}>
          MARKETS
        </div>
        <div style={{ display: 'flex', gap: 0, flex: 1, overflow: 'hidden' }}>
          {symbols.map(s => {
            const tp = tickerPrices[s];
            const sUp = tp.c >= 0;
            const active = s === symbol;
            return (
              <button
                key={s}
                onClick={() => onPick(s)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, padding: '0 14px',
                  fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
                  background: active ? theme.accentBg : 'transparent',
                  border: 'none', borderRight: `1px solid ${theme.grid}`,
                  color: theme.fg, cursor: 'pointer', height: '100%',
                  borderBottom: active ? `2px solid ${theme.accent}` : '2px solid transparent',
                }}
              >
                <span style={{ color: active ? theme.accent : theme.fg, fontWeight: 600 }}>{s}</span>
                <span style={{ color: theme.fg2 }}>{tp.p.toFixed(tp.p > 100 ? 2 : 3)}</span>
                <span style={{ color: sUp ? theme.up : theme.down }}>{sUp ? '+' : ''}{tp.c.toFixed(2)}%</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Big price banner for current symbol */}
      <div style={{ display: 'flex', alignItems: 'baseline', padding: '10px 14px', gap: 18, borderTop: `1px solid ${theme.grid}` }}>
        <div>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>SYMBOL</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: theme.fg, fontFamily: '"JetBrains Mono", monospace', lineHeight: 1 }}>{symbol}</div>
          <div style={{ fontSize: 10, color: theme.dim, marginTop: 2 }}>{cfg.name} · {cfg.type.toUpperCase()}</div>
        </div>
        <div style={{ borderLeft: `1px solid ${theme.grid}`, paddingLeft: 18 }}>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>LAST</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: up ? theme.up : theme.down, fontFamily: '"JetBrains Mono", monospace', lineHeight: 1 }}>
            {latest.c.toFixed(latest.c > 100 ? 2 : 4)}
          </div>
          <div style={{ fontSize: 11, color: up ? theme.up : theme.down, fontFamily: '"JetBrains Mono", monospace', marginTop: 2 }}>
            {up ? '▲' : '▼'} {Math.abs(change).toFixed(2)} ({up ? '+' : ''}{changePct.toFixed(2)}%)
          </div>
        </div>
        <div style={{ borderLeft: `1px solid ${theme.grid}`, paddingLeft: 18 }}>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>24H HIGH</div>
          <div style={{ fontSize: 14, color: theme.fg, fontFamily: '"JetBrains Mono", monospace' }}>{(latest.c * 1.018).toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>24H LOW</div>
          <div style={{ fontSize: 14, color: theme.fg, fontFamily: '"JetBrains Mono", monospace' }}>{(latest.c * 0.972).toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>24H VOL</div>
          <div style={{ fontSize: 14, color: theme.fg, fontFamily: '"JetBrains Mono", monospace' }}>{(latest.c * 1.4e6).toExponential(2)}</div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>STRATEGY DESC</div>
          <div style={{ fontSize: 11, color: theme.accent, fontFamily: '"JetBrains Mono", monospace' }}>
            {window.STRATEGIES[strategy].desc}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsStrip({ theme, stats }) {
  const items = [
    { l: 'TOTAL TRADES', v: stats.total.toString(), c: theme.fg },
    { l: 'WINS', v: stats.wins.toString(), c: theme.up },
    { l: 'LOSSES', v: stats.losses.toString(), c: theme.down },
    { l: 'WIN RATE', v: stats.winRate.toFixed(1) + '%', c: stats.winRate >= 50 ? theme.up : theme.down },
    { l: 'P&L', v: (stats.pnl >= 0 ? '+$' : '-$') + Math.abs(stats.pnl).toFixed(2), c: stats.pnl >= 0 ? theme.up : theme.down },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, background: theme.panel, border: `1px solid ${theme.grid}` }}>
      {items.map((m, i) => (
        <div key={m.l} style={{
          padding: '12px 16px',
          borderRight: i < items.length - 1 ? `1px solid ${theme.grid}` : 'none',
          position: 'relative',
        }}>
          <div style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.12em', marginBottom: 4 }}>{m.l}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: m.c, fontFamily: '"JetBrains Mono", monospace', lineHeight: 1 }}>{m.v}</div>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { TopBar, StatsStrip });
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

  // Synthetic order book around current price
  const orderbook = React.useMemo(() => {
    const cfg = SYMBOLS[symbol];
    const mid = latest.c;
    const bids = [];
    const asks = [];
    for (let i = 0; i < 10; i++) {
      const offset = (i + 1) * cfg.tick * (1 + Math.random() * 3);
      bids.push({ price: mid - offset, size: Math.random() * 5 + 0.1 });
      asks.push({ price: mid + offset, size: Math.random() * 5 + 0.1 });
    }
    return { bids, asks };
  }, [symbol, tick]);

  return { candles, latest, change, changePct, orderbook, cfg: SYMBOLS[symbol] };
}

window.SYMBOLS = SYMBOLS;
window.useMarket = useMarket;
// The bot brain — generates streaming "thoughts", makes trade decisions, tracks P&L.
// Returns: thoughts (log), reasoning (latest decision card), trades, openPositions, stats

const STRATEGIES = {
  'momentum-v3':  { name: 'Momentum v3.2',     desc: 'EMA crossover + RSI confirmation' },
  'meanrev-v1':   { name: 'Mean Reversion v1', desc: 'Bollinger band fades, 2.1σ' },
  'breakout-v2':  { name: 'Breakout v2',       desc: 'Volume-weighted range expansion' },
  'sentiment-v1': { name: 'Sentiment-LLM v1',  desc: 'News + orderflow blend' },
};

const THOUGHT_TEMPLATES = {
  scan:    [
    'Scanning {sym} orderbook... bid wall at {price}',
    'Reading 1m / 5m / 15m timeframes for {sym}',
    'No edge detected on {sym} — waiting for setup',
    'Checking correlation matrix vs majors',
    'Liquidity pockets identified above {price}',
  ],
  analyze: [
    'RSI(14) = {rsi} — {rsiState}',
    'EMA(9) crossing EMA(21) from {dir}',
    'Volume profile shows accumulation at {price}',
    'Volatility expanding — ATR up {atr}%',
    'Funding rate flipped {dir} — bias confirms',
    'Orderbook imbalance: {imb}% to the {dir}',
  ],
  signal: [
    '⚡ SIGNAL: {dir} setup on {sym}',
    '⚡ Entry trigger fired — confidence {conf}%',
    '⚡ Stop hunt detected, fading the move',
  ],
  execute: [
    '→ Submitting {dir} order, size {size}',
    '→ Filled at {price}, slippage {slip} bps',
    '→ Stop placed at {stop}, target {target}',
  ],
  manage: [
    'Trailing stop moved to {price}',
    'Position {pnl} — letting it run',
    'Approaching target — partial close prepared',
    'Invalidation level holding, position safe',
  ],
};

let _thoughtId = 0;
function makeThought(kind, ctx, theme) {
  const tmpl = THOUGHT_TEMPLATES[kind][Math.floor(Math.random() * THOUGHT_TEMPLATES[kind].length)];
  const text = tmpl
    .replace('{sym}', ctx.symbol)
    .replace('{price}', ctx.price.toFixed(2))
    .replace('{rsi}', (30 + Math.random() * 50).toFixed(1))
    .replace('{rsiState}', Math.random() > 0.5 ? 'neutral zone' : 'overbought watch')
    .replace('{dir}', ctx.dir || (Math.random() > 0.5 ? 'above' : 'below'))
    .replace('{atr}', (5 + Math.random() * 25).toFixed(1))
    .replace('{imb}', (5 + Math.random() * 40).toFixed(0))
    .replace('{conf}', (60 + Math.random() * 35).toFixed(0))
    .replace('{size}', (Math.random() * 0.5 + 0.05).toFixed(3))
    .replace('{slip}', (Math.random() * 3).toFixed(1))
    .replace('{stop}', (ctx.price * 0.98).toFixed(2))
    .replace('{target}', (ctx.price * 1.04).toFixed(2))
    .replace('{pnl}', (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 2).toFixed(2) + '%');
  return {
    id: ++_thoughtId,
    kind,
    text,
    t: Date.now(),
  };
}

function useBot(symbol, latestPrice, strategy = 'momentum-v3') {
  const [thoughts, setThoughts] = React.useState([]);
  const [trades, setTrades] = React.useState(() => seedTrades(symbol, latestPrice));
  const [openPos, setOpenPos] = React.useState([]);
  const [reasoning, setReasoning] = React.useState(() => initialReasoning(symbol));
  const [equity, setEquity] = React.useState(() => seedEquity());
  const stateRef = React.useRef({ phase: 'scan', sinceTrade: 0 });

  // Add a thought every ~1.5s
  React.useEffect(() => {
    const id = setInterval(() => {
      if (!latestPrice) return;
      const phases = ['scan', 'analyze', 'analyze', 'manage'];
      const kind = phases[Math.floor(Math.random() * phases.length)];
      const th = makeThought(kind, { symbol, price: latestPrice });
      setThoughts(prev => [...prev.slice(-40), th]);
    }, 1400 + Math.random() * 800);
    return () => clearInterval(id);
  }, [symbol, latestPrice]);

  // Occasionally make a trade decision (~every 12s)
  React.useEffect(() => {
    const id = setInterval(() => {
      if (!latestPrice) return;
      const dir = Math.random() > 0.5 ? 'BUY' : 'SELL';
      const conf = 55 + Math.random() * 40;

      // Push signal + execute thoughts
      const signalT = makeThought('signal', { symbol, price: latestPrice, dir, conf });
      const execT = makeThought('execute', { symbol, price: latestPrice, dir });
      setThoughts(prev => [...prev.slice(-40), signalT, execT]);

      // Reasoning card
      setReasoning({
        t: Date.now(),
        symbol, dir, confidence: conf,
        strategy,
        signals: [
          { name: 'EMA(9/21) cross', value: dir === 'BUY' ? 'bullish' : 'bearish', weight: 0.32 },
          { name: 'RSI divergence',  value: (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 0.6 + 0.1).toFixed(2), weight: 0.18 },
          { name: 'Volume profile',  value: 'accumulation', weight: 0.22 },
          { name: 'Orderbook imb.',  value: (Math.random() * 30 + 10).toFixed(0) + '% ' + dir.toLowerCase(), weight: 0.15 },
          { name: 'Sentiment (LLM)', value: dir === 'BUY' ? 'cautiously positive' : 'risk-off tilt', weight: 0.13 },
        ],
        entry: latestPrice,
        stop: dir === 'BUY' ? latestPrice * 0.985 : latestPrice * 1.015,
        target: dir === 'BUY' ? latestPrice * 1.028 : latestPrice * 0.972,
        size: 0.05 + Math.random() * 0.4,
      });

      // Resolve a previous trade with realistic win/loss based on confidence
      setTrades(prev => {
        const next = prev.slice();
        // close any "OPEN" trades randomly
        for (let i = 0; i < next.length; i++) {
          if (next[i].status === 'OPEN' && Math.random() > 0.4) {
            const exit = latestPrice * (1 + (Math.random() - 0.45) * 0.04);
            const pnl = (next[i].side === 'BUY' ? 1 : -1) * (exit - next[i].entry) * next[i].size * 100;
            next[i] = { ...next[i], exit, pnl, status: pnl >= 0 ? 'WIN' : 'LOSS' };
          }
        }
        // open new
        next.unshift({
          id: Date.now(),
          t: Date.now(),
          symbol, side: dir,
          entry: latestPrice,
          exit: null,
          pnl: null,
          status: 'OPEN',
          size: 0.05 + Math.random() * 0.4,
          reason: pickReason(dir, strategy),
        });
        return next.slice(0, 30);
      });
    }, 11000 + Math.random() * 4000);
    return () => clearInterval(id);
  }, [symbol, latestPrice, strategy]);

  // Maintain open positions (filter from trades)
  React.useEffect(() => {
    setOpenPos(trades.filter(t => t.status === 'OPEN').map(t => ({
      ...t,
      uPnl: latestPrice ? (t.side === 'BUY' ? 1 : -1) * (latestPrice - t.entry) * t.size * 100 : 0,
    })));
  }, [trades, latestPrice]);

  // Update equity curve
  React.useEffect(() => {
    const id = setInterval(() => {
      setEquity(prev => {
        const last = prev[prev.length - 1];
        const next = last + (Math.random() - 0.42) * 80;
        return [...prev.slice(-79), next];
      });
    }, 2500);
    return () => clearInterval(id);
  }, []);

  // Stats
  const stats = React.useMemo(() => {
    const closed = trades.filter(t => t.status !== 'OPEN');
    const wins = closed.filter(t => t.status === 'WIN').length;
    const losses = closed.filter(t => t.status === 'LOSS').length;
    const totalPnl = closed.reduce((s, t) => s + (t.pnl || 0), 0);
    const winRate = closed.length ? (wins / closed.length) * 100 : 0;
    return { total: closed.length, wins, losses, pnl: totalPnl, winRate };
  }, [trades]);

  return { thoughts, reasoning, trades, openPos, stats, equity };
}

function seedTrades(symbol, price) {
  if (!price) price = 100;
  const trades = [];
  const now = Date.now();
  for (let i = 0; i < 12; i++) {
    const side = Math.random() > 0.5 ? 'BUY' : 'SELL';
    const entry = price * (0.96 + Math.random() * 0.08);
    const exit = entry * (1 + (Math.random() - 0.42) * 0.04);
    const size = 0.05 + Math.random() * 0.4;
    const pnl = (side === 'BUY' ? 1 : -1) * (exit - entry) * size * 100;
    trades.push({
      id: now - i * 1000,
      t: now - (i + 1) * 600_000,
      symbol, side, entry, exit, size, pnl,
      status: pnl >= 0 ? 'WIN' : 'LOSS',
      reason: pickReason(side, 'momentum-v3'),
    });
  }
  return trades;
}

function seedEquity() {
  const out = [10000];
  for (let i = 0; i < 79; i++) {
    out.push(out[out.length - 1] + (Math.random() - 0.4) * 90);
  }
  return out;
}

function pickReason(side, strat) {
  const reasons = [
    'EMA cross + vol confirm',
    'Bollinger band fade',
    'Range breakout',
    'RSI divergence',
    'Liquidity grab reversal',
    'Sentiment shift (LLM)',
    'Orderbook imbalance',
    'Funding rate signal',
  ];
  return reasons[Math.floor(Math.random() * reasons.length)];
}

function initialReasoning(symbol) {
  return {
    t: Date.now(),
    symbol,
    dir: 'HOLD',
    confidence: 42,
    strategy: 'momentum-v3',
    signals: [
      { name: 'EMA(9/21) cross', value: 'neutral', weight: 0.32 },
      { name: 'RSI divergence',  value: 'flat', weight: 0.18 },
      { name: 'Volume profile',  value: 'distribution', weight: 0.22 },
      { name: 'Orderbook imb.',  value: '8% buy', weight: 0.15 },
      { name: 'Sentiment (LLM)', value: 'mixed', weight: 0.13 },
    ],
    entry: null, stop: null, target: null, size: null,
  };
}

window.STRATEGIES = STRATEGIES;
window.useBot = useBot;
// Candlestick + volume chart, drawn to canvas.
// Props: candles (array of {t,o,h,l,c,v}), trades (markers), theme (colors).

function Chart({ candles, trades = [], theme, symbol }) {
  const canvasRef = React.useRef(null);
  const volumeRef = React.useRef(null);
  const wrapRef = React.useRef(null);
  const [hover, setHover] = React.useState(null);
  const [size, setSize] = React.useState({ w: 800, h: 400 });

  React.useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(entries => {
      for (const e of entries) {
        setSize({ w: e.contentRect.width, h: e.contentRect.height });
      }
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const PAD_L = 8, PAD_R = 70, PAD_T = 12, PAD_B = 8;
  const VOL_H = Math.max(60, size.h * 0.18);
  const PRICE_H = size.h - VOL_H - 8;

  // Compute scales
  const { minP, maxP, maxV } = React.useMemo(() => {
    let minP = Infinity, maxP = -Infinity, maxV = 0;
    for (const c of candles) {
      if (c.l < minP) minP = c.l;
      if (c.h > maxP) maxP = c.h;
      if (c.v > maxV) maxV = c.v;
    }
    const pad = (maxP - minP) * 0.08;
    return { minP: minP - pad, maxP: maxP + pad, maxV: maxV * 1.1 };
  }, [candles]);

  const innerW = size.w - PAD_L - PAD_R;
  const candleW = Math.max(2, innerW / candles.length - 1.5);
  const xFor = (i) => PAD_L + i * (innerW / candles.length) + (innerW / candles.length) / 2;
  const yPrice = (p) => PAD_T + (1 - (p - minP) / (maxP - minP)) * PRICE_H;
  const yVol = (v) => PRICE_H + 8 + (1 - v / maxV) * VOL_H;

  // Draw price candles
  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = size.w * dpr;
    cv.height = size.h * dpr;
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size.w, size.h);

    // Grid lines (price)
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.dim;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const gridSteps = 6;
    for (let i = 0; i <= gridSteps; i++) {
      const y = PAD_T + (i / gridSteps) * PRICE_H;
      const p = maxP - (i / gridSteps) * (maxP - minP);
      ctx.beginPath();
      ctx.setLineDash([2, 4]);
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(size.w - PAD_R, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(p.toFixed(p > 100 ? 1 : 3), size.w - PAD_R + 6, y);
    }

    // Volume baseline
    ctx.strokeStyle = theme.grid;
    ctx.beginPath();
    ctx.moveTo(PAD_L, PRICE_H + 8 + VOL_H);
    ctx.lineTo(size.w - PAD_R, PRICE_H + 8 + VOL_H);
    ctx.stroke();

    // Candles
    candles.forEach((c, i) => {
      const x = xFor(i);
      const up = c.c >= c.o;
      const color = up ? theme.up : theme.down;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1;
      // wick
      ctx.beginPath();
      ctx.moveTo(x, yPrice(c.h));
      ctx.lineTo(x, yPrice(c.l));
      ctx.stroke();
      // body
      const bodyTop = yPrice(Math.max(c.o, c.c));
      const bodyBot = yPrice(Math.min(c.o, c.c));
      const bodyH = Math.max(1, bodyBot - bodyTop);
      ctx.fillRect(x - candleW / 2, bodyTop, candleW, bodyH);

      // volume bar
      const vh = (1 - (yVol(c.v) - PRICE_H - 8) / VOL_H) * VOL_H;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x - candleW / 2, PRICE_H + 8 + VOL_H - vh, candleW, vh);
      ctx.globalAlpha = 1;
    });

    // Latest price line
    const last = candles[candles.length - 1];
    if (last) {
      const y = yPrice(last.c);
      ctx.strokeStyle = theme.accent;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(size.w - PAD_R, y);
      ctx.stroke();
      ctx.setLineDash([]);
      // price tag
      ctx.fillStyle = theme.accent;
      ctx.fillRect(size.w - PAD_R + 2, y - 8, PAD_R - 6, 16);
      ctx.fillStyle = theme.bg;
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(last.c.toFixed(last.c > 100 ? 2 : 4), size.w - PAD_R + 6, y);
    }

    // Trade markers
    trades.forEach(tr => {
      // find candle index closest to trade time
      let idx = candles.findIndex(c => c.t >= tr.t);
      if (idx < 0) idx = candles.length - 1;
      const x = xFor(idx);
      const y = yPrice(tr.price);
      ctx.fillStyle = tr.side === 'BUY' ? theme.up : theme.down;
      ctx.beginPath();
      if (tr.side === 'BUY') {
        ctx.moveTo(x, y + 12);
        ctx.lineTo(x - 5, y + 20);
        ctx.lineTo(x + 5, y + 20);
      } else {
        ctx.moveTo(x, y - 12);
        ctx.lineTo(x - 5, y - 20);
        ctx.lineTo(x + 5, y - 20);
      }
      ctx.closePath();
      ctx.fill();
    });

    // Hover crosshair
    if (hover) {
      ctx.strokeStyle = theme.dim;
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hover.x, PAD_T);
      ctx.lineTo(hover.x, PRICE_H + 8 + VOL_H);
      ctx.moveTo(PAD_L, hover.y);
      ctx.lineTo(size.w - PAD_R, hover.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [candles, size, theme, trades, hover]);

  const onMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x > size.w - PAD_R || y > PRICE_H + 8) {
      setHover(null);
      return;
    }
    const idx = Math.max(0, Math.min(candles.length - 1, Math.floor((x - PAD_L) / (innerW / candles.length))));
    setHover({ x, y, candle: candles[idx] });
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{ width: size.w, height: size.h, display: 'block', cursor: 'crosshair' }}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      />
      {hover && hover.candle && (
        <div style={{
          position: 'absolute', top: 8, left: 12,
          fontFamily: '"JetBrains Mono", monospace', fontSize: 10,
          color: theme.fg, background: theme.bg + 'dd',
          padding: '6px 8px', border: `1px solid ${theme.grid}`,
          pointerEvents: 'none', lineHeight: 1.5,
        }}>
          <div style={{ color: theme.dim }}>{new Date(hover.candle.t).toLocaleTimeString()}</div>
          <div>O <span style={{ color: theme.fg }}>{hover.candle.o.toFixed(2)}</span> {' '}
               H <span style={{ color: theme.up }}>{hover.candle.h.toFixed(2)}</span></div>
          <div>L <span style={{ color: theme.down }}>{hover.candle.l.toFixed(2)}</span> {' '}
               C <span style={{ color: hover.candle.c >= hover.candle.o ? theme.up : theme.down }}>{hover.candle.c.toFixed(2)}</span></div>
          <div style={{ color: theme.dim }}>VOL {hover.candle.v.toFixed(0)}</div>
        </div>
      )}
    </div>
  );
}

window.Chart = Chart;
// Side panels — watchlist, orderbook, news, equity curve, depth, etc.

function Watchlist({ theme, current, onPick }) {
  const symbols = Object.keys(window.SYMBOLS);
  const [prices, setPrices] = React.useState(() => {
    const p = {};
    symbols.forEach(s => { p[s] = { price: window.SYMBOLS[s].base, chg: (Math.random() - 0.5) * 4 }; });
    return p;
  });
  React.useEffect(() => {
    const id = setInterval(() => {
      setPrices(prev => {
        const next = { ...prev };
        for (const s of symbols) {
          const cfg = window.SYMBOLS[s];
          const drift = (Math.random() - 0.5) * cfg.vol * next[s].price * 0.1;
          next[s] = { price: next[s].price + drift, chg: next[s].chg + (Math.random() - 0.5) * 0.1 };
        }
        return next;
      });
    }, 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <Panel theme={theme} title="WATCHLIST" badge={symbols.length.toString()}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 60px', padding: '4px 10px', fontSize: 9, color: theme.dim, borderBottom: `1px solid ${theme.grid}` }}>
          <span>SYMBOL</span><span style={{textAlign:'right'}}>LAST</span><span style={{textAlign:'right'}}>%CHG</span>
        </div>
        {symbols.map(s => {
          const p = prices[s];
          const up = p.chg >= 0;
          const active = s === current;
          return (
            <div
              key={s}
              onClick={() => onPick(s)}
              style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 60px', alignItems: 'center',
                padding: '6px 10px', fontSize: 11, cursor: 'pointer',
                background: active ? theme.accentBg : 'transparent',
                borderLeft: `2px solid ${active ? theme.accent : 'transparent'}`,
                color: active ? theme.fg : theme.fg2,
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = theme.hover; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <div>
                <div style={{ fontWeight: 600, color: active ? theme.accent : theme.fg }}>{s}</div>
                <div style={{ fontSize: 9, color: theme.dim }}>{window.SYMBOLS[s].type.toUpperCase()}</div>
              </div>
              <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                {p.price.toFixed(p.price > 100 ? 2 : 3)}
              </div>
              <div style={{ textAlign: 'right', color: up ? theme.up : theme.down, fontVariantNumeric: 'tabular-nums' }}>
                {up ? '+' : ''}{p.chg.toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function OrderBook({ theme, orderbook, latest }) {
  if (!orderbook) return null;
  const maxSize = Math.max(
    ...orderbook.bids.map(b => b.size),
    ...orderbook.asks.map(a => a.size),
  );
  return (
    <Panel theme={theme} title="ORDER BOOK">
      <div style={{ fontSize: 10, fontFamily: '"JetBrains Mono", monospace' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '4px 10px', color: theme.dim, fontSize: 9, borderBottom: `1px solid ${theme.grid}` }}>
          <span>PRICE</span><span style={{textAlign:'right'}}>SIZE</span><span style={{textAlign:'right'}}>TOTAL</span>
        </div>
        {/* asks (reversed, highest first) */}
        {[...orderbook.asks].reverse().slice(0, 7).map((a, i) => (
          <div key={'a'+i} style={{ position: 'relative', padding: '2px 10px' }}>
            <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${(a.size / maxSize) * 100}%`, background: theme.down + '22' }} />
            <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: theme.down }}>{a.price.toFixed(2)}</span>
              <span style={{ textAlign: 'right' }}>{a.size.toFixed(3)}</span>
              <span style={{ textAlign: 'right', color: theme.dim }}>{(a.price * a.size).toFixed(0)}</span>
            </div>
          </div>
        ))}
        {/* spread */}
        <div style={{ padding: '4px 10px', background: theme.hover, fontSize: 11, fontWeight: 600, display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${theme.grid}`, borderBottom: `1px solid ${theme.grid}` }}>
          <span style={{ color: theme.accent }}>{latest.c.toFixed(2)}</span>
          <span style={{ color: theme.dim, fontSize: 9 }}>SPREAD {((orderbook.asks[0].price - orderbook.bids[0].price)).toFixed(3)}</span>
        </div>
        {/* bids */}
        {orderbook.bids.slice(0, 7).map((b, i) => (
          <div key={'b'+i} style={{ position: 'relative', padding: '2px 10px' }}>
            <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${(b.size / maxSize) * 100}%`, background: theme.up + '22' }} />
            <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: theme.up }}>{b.price.toFixed(2)}</span>
              <span style={{ textAlign: 'right' }}>{b.size.toFixed(3)}</span>
              <span style={{ textAlign: 'right', color: theme.dim }}>{(b.price * b.size).toFixed(0)}</span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

const NEWS_ITEMS = [
  { src: 'REUTERS',   t: '−2m',  txt: 'Fed minutes signal patience on cuts; risk assets bid', tag: 'MACRO' },
  { src: 'COINDESK',  t: '−7m',  txt: 'BTC reclaims 67k as ETF inflows hit 3-week high',     tag: 'CRYPTO' },
  { src: 'BLOOMBERG', t: '−14m', txt: 'NVDA: Wells Fargo raises PT to 165, "compute supercycle intact"', tag: 'EQUITY' },
  { src: 'WSJ',       t: '−22m', txt: 'Treasury yields slip on softer PCE print',           tag: 'RATES' },
  { src: 'COINDESK',  t: '−31m', txt: 'Solana DEX volume tops Ethereum L1 fourth straight day', tag: 'CRYPTO' },
  { src: 'CNBC',      t: '−48m', txt: 'TSLA delivery numbers leak — slight beat vs whisper', tag: 'EQUITY' },
  { src: 'REUTERS',   t: '−1h',  txt: 'Oil pulls back as Riyadh denies output cut extension', tag: 'COMMOD' },
];

function NewsFeed({ theme }) {
  return (
    <Panel theme={theme} title="NEWS FEED" badge="LIVE">
      <div>
        {NEWS_ITEMS.map((n, i) => (
          <div key={i} style={{ padding: '8px 10px', borderBottom: `1px solid ${theme.grid}`, fontSize: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: theme.dim, marginBottom: 3 }}>
              <span style={{ color: theme.accent, fontWeight: 600 }}>{n.src} · {n.tag}</span>
              <span>{n.t}</span>
            </div>
            <div style={{ color: theme.fg2, lineHeight: 1.4 }}>{n.txt}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function EquityCurve({ theme, equity, stats }) {
  const W = 280, H = 90;
  const min = Math.min(...equity), max = Math.max(...equity);
  const path = equity.map((v, i) => {
    const x = (i / (equity.length - 1)) * W;
    const y = H - ((v - min) / (max - min || 1)) * H;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  const area = path + ` L ${W} ${H} L 0 ${H} Z`;
  const last = equity[equity.length - 1];
  const first = equity[0];
  const up = last >= first;

  return (
    <Panel theme={theme} title="EQUITY CURVE" badge="24H">
      <div style={{ padding: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 9, color: theme.dim }}>BALANCE</div>
            <div style={{ fontSize: 18, fontFamily: '"JetBrains Mono", monospace', color: theme.fg }}>
              ${last.toFixed(2)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 9, color: theme.dim }}>24H Δ</div>
            <div style={{ fontSize: 13, color: up ? theme.up : theme.down, fontFamily: '"JetBrains Mono", monospace' }}>
              {up ? '+' : ''}{(last - first).toFixed(2)} ({((last-first)/first*100).toFixed(2)}%)
            </div>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: H, display: 'block' }}>
          <path d={area} fill={(up ? theme.up : theme.down) + '22'} />
          <path d={path} stroke={up ? theme.up : theme.down} strokeWidth="1.4" fill="none" />
        </svg>
      </div>
    </Panel>
  );
}

function RiskMetrics({ theme, stats, equity }) {
  // Compute rough Sharpe + drawdown from equity curve
  const returns = [];
  for (let i = 1; i < equity.length; i++) returns.push((equity[i]-equity[i-1])/equity[i-1]);
  const mean = returns.reduce((a,b)=>a+b,0)/returns.length || 0;
  const variance = returns.reduce((a,b)=>a+(b-mean)**2,0)/returns.length || 0;
  const sharpe = variance ? (mean / Math.sqrt(variance)) * Math.sqrt(252) : 0;

  let peak = equity[0], maxDD = 0;
  for (const e of equity) { if (e > peak) peak = e; const dd = (peak - e)/peak; if (dd > maxDD) maxDD = dd; }

  const metrics = [
    { l: 'WIN RATE',  v: stats.winRate.toFixed(1) + '%', c: stats.winRate >= 50 ? theme.up : theme.down },
    { l: 'SHARPE',    v: sharpe.toFixed(2), c: sharpe >= 1 ? theme.up : theme.dim },
    { l: 'MAX DD',    v: '-' + (maxDD * 100).toFixed(2) + '%', c: theme.down },
    { l: 'AVG TRADE', v: '$' + (stats.total ? (stats.pnl/stats.total).toFixed(2) : '0.00'), c: theme.fg },
    { l: 'PROFIT FCT', v: (stats.wins/(stats.losses||1)).toFixed(2), c: theme.fg },
    { l: 'EXPOSURE',  v: '34%', c: theme.fg },
  ];
  return (
    <Panel theme={theme} title="RISK">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr' }}>
        {metrics.map((m, i) => (
          <div key={i} style={{ padding: '8px 10px', borderRight: i % 3 !== 2 ? `1px solid ${theme.grid}` : 'none', borderBottom: i < 3 ? `1px solid ${theme.grid}` : 'none' }}>
            <div style={{ fontSize: 9, color: theme.dim, marginBottom: 2 }}>{m.l}</div>
            <div style={{ fontSize: 13, fontFamily: '"JetBrains Mono", monospace', color: m.c }}>{m.v}</div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Panel({ theme, title, badge, children, flex }) {
  return (
    <div style={{
      background: theme.panel,
      border: `1px solid ${theme.grid}`,
      display: 'flex', flexDirection: 'column',
      flex: flex || 'unset',
      minHeight: 0,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '6px 10px',
        borderBottom: `1px solid ${theme.grid}`,
        background: theme.header,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: 10, letterSpacing: '0.12em', color: theme.dim, fontWeight: 600,
        flexShrink: 0,
      }}>
        <span>{title}</span>
        {badge && (
          <span style={{
            fontSize: 9, padding: '1px 6px',
            background: theme.accentBg, color: theme.accent,
            border: `1px solid ${theme.accent}55`,
          }}>{badge}</span>
        )}
      </div>
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>{children}</div>
    </div>
  );
}

Object.assign(window, { Watchlist, OrderBook, NewsFeed, EquityCurve, RiskMetrics, Panel });
// Bot thinking stream + reasoning card

function ThinkingStream({ theme, thoughts, reasoning }) {
  const scrollRef = React.useRef(null);
  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [thoughts]);

  const kindColor = (k) => ({
    scan: theme.dim,
    analyze: theme.fg2,
    signal: theme.accent,
    execute: theme.up,
    manage: theme.fg2,
  }[k] || theme.fg2);

  const kindLabel = (k) => ({
    scan: 'SCAN', analyze: 'ANLZ', signal: 'SIG!', execute: 'EXEC', manage: 'MNGE',
  }[k] || 'INFO');

  return (
    <Panel theme={theme} title="LIVE BOT ACTIVITY" badge="●  THINKING">
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Reasoning card */}
        <div style={{ padding: '10px 12px', borderBottom: `1px solid ${theme.grid}`, background: theme.header }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 9, color: theme.dim, letterSpacing: '0.1em' }}>LATEST DECISION</span>
            <span style={{ fontSize: 9, color: theme.dim }}>{new Date(reasoning.t).toLocaleTimeString()}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
            <span style={{
              padding: '2px 8px', fontSize: 11, fontWeight: 700,
              background: reasoning.dir === 'BUY' ? theme.up : reasoning.dir === 'SELL' ? theme.down : theme.dim,
              color: theme.bg,
            }}>{reasoning.dir}</span>
            <span style={{ fontSize: 13, color: theme.fg, fontWeight: 600 }}>{reasoning.symbol}</span>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: theme.dim }}>conf</span>
            <span style={{ fontSize: 13, color: theme.accent, fontFamily: '"JetBrains Mono", monospace' }}>
              {reasoning.confidence.toFixed(0)}%
            </span>
          </div>
          {/* Confidence bar */}
          <div style={{ height: 3, background: theme.grid, marginBottom: 10 }}>
            <div style={{ height: '100%', width: `${reasoning.confidence}%`, background: theme.accent, transition: 'width 0.5s' }} />
          </div>
          {/* Signals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {reasoning.signals.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 30px', fontSize: 10, alignItems: 'center', gap: 6 }}>
                <span style={{ color: theme.dim }}>{s.name}</span>
                <span style={{ color: theme.fg2 }}>{s.value}</span>
                <span style={{ color: theme.accent, textAlign: 'right', fontFamily: '"JetBrains Mono", monospace' }}>
                  {(s.weight * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
          {reasoning.entry && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${theme.grid}`, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6, fontSize: 10 }}>
              <div><div style={{color:theme.dim, fontSize:9}}>ENTRY</div><div style={{fontFamily:'"JetBrains Mono", monospace'}}>{reasoning.entry.toFixed(2)}</div></div>
              <div><div style={{color:theme.dim, fontSize:9}}>STOP</div><div style={{color:theme.down, fontFamily:'"JetBrains Mono", monospace'}}>{reasoning.stop.toFixed(2)}</div></div>
              <div><div style={{color:theme.dim, fontSize:9}}>TARGET</div><div style={{color:theme.up, fontFamily:'"JetBrains Mono", monospace'}}>{reasoning.target.toFixed(2)}</div></div>
              <div><div style={{color:theme.dim, fontSize:9}}>SIZE</div><div style={{fontFamily:'"JetBrains Mono", monospace'}}>{reasoning.size.toFixed(3)}</div></div>
            </div>
          )}
        </div>

        {/* Streaming log */}
        <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', padding: '8px 12px', fontSize: 11, fontFamily: '"JetBrains Mono", monospace', minHeight: 0 }}>
          {thoughts.length === 0 && (
            <div style={{ color: theme.dim, fontStyle: 'italic' }}>Waiting for bot activity...</div>
          )}
          {thoughts.map(t => (
            <div key={t.id} style={{ padding: '2px 0', display: 'flex', gap: 8, lineHeight: 1.5 }}>
              <span style={{ color: theme.dim, flexShrink: 0 }}>
                {new Date(t.t).toLocaleTimeString('en-US', { hour12: false })}
              </span>
              <span style={{ color: kindColor(t.kind), fontWeight: 600, flexShrink: 0, minWidth: 32 }}>
                {kindLabel(t.kind)}
              </span>
              <span style={{ color: t.kind === 'signal' ? theme.accent : theme.fg2 }}>{t.text}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function RecentTrades({ theme, trades }) {
  return (
    <Panel theme={theme} title="RECENT TRADES" badge={trades.length.toString()}>
      <div style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: '"JetBrains Mono", monospace' }}>
          <thead>
            <tr style={{ color: theme.dim, fontSize: 9, letterSpacing: '0.1em' }}>
              {['TIME', 'SYM', 'SIDE', 'ENTRY', 'EXIT', 'P&L', 'STATUS', 'REASON'].map(h => (
                <th key={h} style={{ padding: '6px 8px', textAlign: 'left', borderBottom: `1px solid ${theme.grid}`, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 16, color: theme.dim, textAlign: 'center', fontStyle: 'italic' }}>No trades yet</td></tr>
            )}
            {trades.map(t => {
              const statusColor = t.status === 'WIN' ? theme.up : t.status === 'LOSS' ? theme.down : theme.accent;
              const pnlColor = (t.pnl ?? 0) >= 0 ? theme.up : theme.down;
              return (
                <tr key={t.id} style={{ borderBottom: `1px solid ${theme.grid}` }}>
                  <td style={{ padding: '5px 8px', color: theme.dim }}>{new Date(t.t).toLocaleTimeString('en-US', { hour12: false })}</td>
                  <td style={{ padding: '5px 8px', color: theme.fg }}>{t.symbol}</td>
                  <td style={{ padding: '5px 8px', color: t.side === 'BUY' ? theme.up : theme.down, fontWeight: 600 }}>{t.side}</td>
                  <td style={{ padding: '5px 8px', color: theme.fg2 }}>{t.entry.toFixed(2)}</td>
                  <td style={{ padding: '5px 8px', color: theme.fg2 }}>{t.exit ? t.exit.toFixed(2) : '—'}</td>
                  <td style={{ padding: '5px 8px', color: pnlColor }}>
                    {t.pnl != null ? `${t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}` : '—'}
                  </td>
                  <td style={{ padding: '5px 8px' }}>
                    <span style={{ padding: '1px 6px', fontSize: 9, fontWeight: 600, background: statusColor + '22', color: statusColor, border: `1px solid ${statusColor}44` }}>
                      {t.status === 'OPEN' ? '● OPEN' : t.status}
                    </span>
                  </td>
                  <td style={{ padding: '5px 8px', color: theme.dim, fontSize: 10 }}>{t.reason}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function OpenPositions({ theme, positions }) {
  return (
    <Panel theme={theme} title="OPEN POSITIONS" badge={positions.length.toString()}>
      <div style={{ overflow: 'auto' }}>
        {positions.length === 0 ? (
          <div style={{ padding: 14, color: theme.dim, textAlign: 'center', fontStyle: 'italic', fontSize: 11 }}>
            No open positions
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10, fontFamily: '"JetBrains Mono", monospace' }}>
            <thead>
              <tr style={{ color: theme.dim, fontSize: 9 }}>
                {['SYM', 'SIDE', 'SIZE', 'ENTRY', 'uPnL'].map(h => (
                  <th key={h} style={{ padding: '5px 8px', textAlign: 'left', borderBottom: `1px solid ${theme.grid}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {positions.map(p => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${theme.grid}` }}>
                  <td style={{ padding: '5px 8px', color: theme.fg }}>{p.symbol}</td>
                  <td style={{ padding: '5px 8px', color: p.side === 'BUY' ? theme.up : theme.down, fontWeight: 600 }}>{p.side}</td>
                  <td style={{ padding: '5px 8px' }}>{p.size.toFixed(3)}</td>
                  <td style={{ padding: '5px 8px', color: theme.fg2 }}>{p.entry.toFixed(2)}</td>
                  <td style={{ padding: '5px 8px', color: p.uPnl >= 0 ? theme.up : theme.down }}>
                    {p.uPnl >= 0 ? '+' : ''}{p.uPnl.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Panel>
  );
}

Object.assign(window, { ThinkingStream, RecentTrades, OpenPositions });

// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;width:100%;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits : { [keyOrEdits]: val };
    setValues((prev) => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({ title = 'Tweaks', children }) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({ x: 16, y: 16 });
  const PAD = 16;

  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y)),
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);

  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);

  React.useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);
      else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  };

  const onDragStart = (e) => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy),
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;
  return (
    <>
      <style>{__TWEAKS_STYLE}</style>
      <div ref={dragRef} className="twk-panel"
           style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
        <div className="twk-hd" onMouseDown={onDragStart}>
          <b>{title}</b>
          <button className="twk-x" aria-label="Close tweaks"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={dismiss}>✕</button>
        </div>
        <div className="twk-body">{children}</div>
      </div>
    </>
  );
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({ label, children }) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>
  );
}

function TweakRow({ label, value, children, inline = false }) {
  return (
    <div className={inline ? 'twk-row twk-row-h' : 'twk-row'}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }) {
  return (
    <TweakRow label={label} value={`${value}${unit}`}>
      <input type="range" className="twk-slider" min={min} max={max} step={step}
             value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </TweakRow>
  );
}

function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'}
              role="switch" aria-checked={!!value}
              onClick={() => onChange(!value)}><i /></button>
    </div>
  );
}

function TweakRadio({ label, value, options, onChange }) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
  const idx = Math.max(0, opts.findIndex((o) => o.value === value));
  const n = opts.length;

  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const segAt = (clientX) => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor(((clientX - r.left - 2) / inner) * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };

  const onPointerDown = (e) => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = (ev) => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <TweakRow label={label}>
      <div ref={trackRef} role="radiogroup" onPointerDown={onPointerDown}
           className={dragging ? 'twk-seg dragging' : 'twk-seg'}>
        <div className="twk-seg-thumb"
             style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
                      width: `calc((100% - 4px) / ${n})` }} />
        {opts.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={o.value === value}>
            {o.label}
          </button>
        ))}
      </div>
    </TweakRow>
  );
}

function TweakSelect({ label, value, options, onChange }) {
  return (
    <TweakRow label={label}>
      <select className="twk-field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const l = typeof o === 'object' ? o.label : o;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </TweakRow>
  );
}

function TweakText({ label, value, placeholder, onChange }) {
  return (
    <TweakRow label={label}>
      <input className="twk-field" type="text" value={value} placeholder={placeholder}
             onChange={(e) => onChange(e.target.value)} />
    </TweakRow>
  );
}

function TweakNumber({ label, value, min, max, step = 1, unit = '', onChange }) {
  const clamp = (n) => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({ x: 0, val: 0 });
  const onScrubStart = (e) => {
    e.preventDefault();
    startRef.current = { x: e.clientX, val: value };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = (ev) => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div className="twk-num">
      <span className="twk-num-lbl" onPointerDown={onScrubStart}>{label}</span>
      <input type="number" value={value} min={min} max={max} step={step}
             onChange={(e) => onChange(clamp(Number(e.target.value)))} />
      {unit && <span className="twk-num-unit">{unit}</span>}
    </div>
  );
}

function TweakColor({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <input type="color" className="twk-swatch" value={value}
             onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function TweakButton({ label, onClick, secondary = false }) {
  return (
    <button type="button" className={secondary ? 'twk-btn secondary' : 'twk-btn'}
            onClick={onClick}>{label}</button>
  );
}

Object.assign(window, {
  useTweaks, TweaksPanel, TweakSection, TweakRow,
  TweakSlider, TweakToggle, TweakRadio, TweakSelect,
  TweakText, TweakNumber, TweakColor, TweakButton,
});
// Main app - wires everything together with real Supabase data

function App() {
  const [logs, setLogs] = React.useState([]);
  const [stats, setStats] = React.useState({ balance: 10000, pnl: 0, trades: 0, winRate: 0 });
  const [botRunning, setBotRunning] = React.useState(true);
  const [theme] = React.useState({
    bg: '#050608',
    panel: '#0a0c0f',
    grid: '#1a1d23',
    fg: '#e6e6e6',
    dim: '#6b7280',
    accent: '#00ff88',
    accentBg: '#00ff8811',
    up: '#00ff88',
    down: '#ff4466',
  });

  // Fetch initial data
  React.useEffect(() => {
    fetchLogs();
    fetchStats();
    
    // Subscribe to real-time updates
    const logsChannel = supabase
      .channel('bot_logs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bot_logs' }, payload => {
        setLogs(prev => [payload.new, ...prev].slice(0, 100));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(logsChannel);
    };
  }, []);

  async function fetchLogs() {
    const { data, error } = await supabase
      .from('bot_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);
    
    if (data) setLogs(data);
  }

  async function fetchStats() {
    // For now, use mock stats until bot writes to stats table
    // TODO: Update when bot writes balance/pnl to Supabase
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: theme.bg }}>
      <TopBar 
        theme={theme}
        botRunning={botRunning}
        onToggle={() => setBotRunning(!botRunning)}
      />
      
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left: Chart + Market */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: `1px solid ${theme.grid}` }}>
          <Chart theme={theme} />
          <Market theme={theme} />
        </div>

        {/* Right: Bot + Thinking + Panels */}
        <div style={{ width: 420, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Bot theme={theme} stats={stats} />
          <Thinking theme={theme} logs={logs} />
          <Panels theme={theme} />
        </div>
      </div>
    </div>
  );
}

// Render
ReactDOM.render(<App />, document.getElementById('root'));
