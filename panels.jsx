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
