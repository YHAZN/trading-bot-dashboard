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
