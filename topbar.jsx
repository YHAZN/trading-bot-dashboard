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
