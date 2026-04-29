// Main app - wires everything together with real Supabase data

function App() {
  const [logs, setLogs] = React.useState([]);
  const [stats, setStats] = React.useState({ balance: 10000, pnl: 0, trades: 0, winRate: 0, positions: 0 });
  const [marketState, setMarketState] = React.useState({ price: null, z: null, rsi: null, regime: 'RANGING', signal: 'WAIT' });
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

  React.useEffect(() => {
    fetchLogs();
    fetchBotState();

    // Real-time: new logs
    const logsChannel = supabase
      .channel('bot_logs_rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bot_logs' }, payload => {
        setLogs(prev => [payload.new, ...prev].slice(0, 100));
      })
      .subscribe();

    // Real-time: bot state updates
    const stateChannel = supabase
      .channel('bot_state_rt')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'bot_state' }, payload => {
        applyBotState(payload.new);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(logsChannel);
      supabase.removeChannel(stateChannel);
    };
  }, []);

  async function fetchLogs() {
    const { data } = await supabase
      .from('bot_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);
    if (data) setLogs(data);
  }

  async function fetchBotState() {
    const { data } = await supabase
      .from('bot_state')
      .select('*')
      .eq('id', 1)
      .single();
    if (data) applyBotState(data);
  }

  function applyBotState(data) {
    setStats({
      balance: data.balance || 10000,
      pnl: data.total_pnl || 0,
      trades: data.total_trades || 0,
      winRate: (data.win_rate || 0) * 100,
      positions: data.open_positions || 0,
    });
    setMarketState({
      price: data.current_price,
      z: data.current_z,
      rsi: data.current_rsi,
      regime: data.current_regime || 'RANGING',
      signal: data.last_signal || 'WAIT',
    });
    setBotRunning(data.is_running !== false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: theme.bg }}>
      <TopBar
        theme={theme}
        botRunning={botRunning}
        onToggle={() => setBotRunning(!botRunning)}
        marketState={marketState}
      />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left: Chart + Market */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: `1px solid ${theme.grid}` }}>
          <Chart theme={theme} marketState={marketState} />
          <Market theme={theme} marketState={marketState} />
        </div>

        {/* Right: Bot + Thinking + Panels */}
        <div style={{ width: 420, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Bot theme={theme} stats={stats} marketState={marketState} />
          <Thinking theme={theme} logs={logs} />
          <Panels theme={theme} stats={stats} />
        </div>
      </div>
    </div>
  );
}

ReactDOM.render(<App />, document.getElementById('root'));
