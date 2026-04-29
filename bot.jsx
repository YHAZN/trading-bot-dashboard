// Real bot data layer — reads from Supabase bot_logs + bot_state tables

const STRATEGIES = {
  'meanrev-v1':   { name: 'Mean Reversion v1', desc: 'Z-score based entries, 2σ threshold' },
  'momentum-v3':  { name: 'Momentum v3.2',     desc: 'EMA crossover + RSI confirmation' },
  'breakout-v2':  { name: 'Breakout v2',       desc: 'Volume-weighted range expansion' },
};

function detectKind(msg) {
  if (!msg) return 'analyze';
  const m = msg.toLowerCase();
  if (m.includes('buy') || m.includes('sell') || m.includes('signal') || m.includes('⚡')) return 'signal';
  if (m.includes('executing') || m.includes('filled') || m.includes('order') || m.includes('→')) return 'execute';
  if (m.includes('p&l') || m.includes('win rate') || m.includes('balance') || m.includes('profit') || m.includes('loss')) return 'manage';
  if (m.includes('btc') || m.includes('z:') || m.includes('rsi') || m.includes('📊')) return 'scan';
  return 'analyze';
}

function signalToConf(signal, z) {
  if (!signal || signal === 'WAIT') return Math.max(5, 35 - Math.abs(z || 0) * 5);
  if (signal === 'BUY' || signal === 'SELL') return Math.min(92, 58 + Math.abs(z || 0) * 12);
  return 40;
}

let _tid = 0;
function rowToThought(row) {
  return {
    id: row.id || ++_tid,
    kind: detectKind(row.message),
    text: row.message,
    t: new Date(row.timestamp).getTime(),
  };
}

function useBot(symbol, _unused, strategy = 'meanrev-v1') {
  const [thoughts, setThoughts]   = React.useState([]);
  const [reasoning, setReasoning] = React.useState({
    t: Date.now(), symbol: 'BTC-USD', dir: 'WAIT', confidence: 0,
    strategy: 'meanrev-v1',
    signals: [
      { name: 'Z-Score',  value: '—', weight: 0.35 },
      { name: 'RSI(14)', value: '—', weight: 0.25 },
      { name: 'Regime',  value: '—', weight: 0.20 },
      { name: 'ADX',     value: '—', weight: 0.20 },
    ],
    entry: null, stop: null, target: null, size: null,
  });
  const [trades, setTrades]   = React.useState([]);
  const [openPos, setOpenPos] = React.useState([]);
  const [stats, setStats]     = React.useState({ total: 0, wins: 0, losses: 0, pnl: 0, winRate: 0, balance: 10000 });
  const [equity, setEquity]   = React.useState([10000]);

  function applyState(s) {
    const price = s.current_price;
    const sig   = s.last_signal || 'WAIT';
    const z     = s.current_z;
    const wins  = s.winning_trades || 0;
    const total = s.total_trades || 0;

    setStats({
      total,
      wins,
      losses: total - wins,
      pnl: s.total_pnl || 0,
      winRate: (s.win_rate || 0) * 100,
      balance: s.balance || 10000,
    });

    setReasoning({
      t: new Date(s.updated_at || Date.now()).getTime(),
      symbol: 'BTC-USD',
      dir: sig,
      confidence: signalToConf(sig, z),
      strategy: 'meanrev-v1',
      signals: [
        { name: 'Z-Score',  value: z    != null ? z.toFixed(3)                    : '—', weight: 0.35 },
        { name: 'RSI(14)', value: s.current_rsi != null ? s.current_rsi.toFixed(1) : '—', weight: 0.25 },
        { name: 'Regime',  value: s.current_regime || '—',                                weight: 0.20 },
        { name: 'ADX',     value: '0.0',                                                  weight: 0.20 },
      ],
      entry:  price || null,
      stop:   price ? (sig === 'SELL' ? price * 1.015 : price * 0.985) : null,
      target: price ? (sig === 'SELL' ? price * 0.972 : price * 1.028) : null,
      size:   0.01,
    });

    setEquity(prev => {
      const next = [...prev, s.balance || 10000];
      return next.slice(-80);
    });
  }

  React.useEffect(() => {
    // ── Initial fetch ────────────────────────────────────────
    supabase.from('bot_logs')
      .select('id, message, timestamp')
      .order('timestamp', { ascending: true })
      .limit(80)
      .then(({ data }) => {
        if (data && data.length) setThoughts(data.map(rowToThought));
      });

    supabase.from('bot_state')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data }) => { if (data) applyState(data); });

    supabase.from('trades')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (data) setTrades(data.map(r => ({
          id: r.id, t: new Date(r.created_at).getTime(),
          symbol: r.symbol || 'BTC-USD',
          side: r.side || r.action,
          entry: r.entry_price || r.price || 0,
          exit: r.exit_price || null,
          pnl: r.pnl || null,
          status: r.status || (r.exit_price ? (r.pnl >= 0 ? 'WIN' : 'LOSS') : 'OPEN'),
          size: r.quantity || r.size || 0.01,
          reason: r.reason || r.signal || '',
        })));
      });

    // ── Realtime subscriptions ───────────────────────────────
    const logsCh = supabase.channel('rt_logs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bot_logs' }, ({ new: row }) => {
        setThoughts(prev => [...prev.slice(-79), rowToThought(row)]);
      })
      .subscribe();

    const stateCh = supabase.channel('rt_state')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bot_state' }, ({ new: row }) => {
        applyState(row);
      })
      .subscribe();

    const tradesCh = supabase.channel('rt_trades')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'trades' }, ({ new: r }) => {
        setTrades(prev => [{
          id: r.id, t: new Date(r.created_at).getTime(),
          symbol: r.symbol || 'BTC-USD',
          side: r.side || r.action,
          entry: r.entry_price || r.price || 0,
          exit: null, pnl: null, status: 'OPEN',
          size: r.quantity || r.size || 0.01,
          reason: r.reason || r.signal || '',
        }, ...prev].slice(0, 30));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(logsCh);
      supabase.removeChannel(stateCh);
      supabase.removeChannel(tradesCh);
    };
  }, []);

  // Keep openPos in sync with trades + latest price from reasoning
  React.useEffect(() => {
    const price = reasoning.entry;
    setOpenPos(
      trades
        .filter(t => t.status === 'OPEN')
        .map(t => ({
          ...t,
          uPnl: price ? (t.side === 'BUY' ? 1 : -1) * (price - t.entry) * (t.size || 0.01) : 0,
        }))
    );
  }, [trades, reasoning.entry]);

  return { thoughts, reasoning, trades, openPos, stats, equity };
}

window.STRATEGIES = STRATEGIES;
window.useBot = useBot;
