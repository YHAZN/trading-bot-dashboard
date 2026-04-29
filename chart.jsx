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
