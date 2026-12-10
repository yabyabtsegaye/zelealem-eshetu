import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  CoffeeMarketBenchmark,
  MarketSeriesId,
  PriceUnit,
  TimeframeOption,
  advanceMarketTick,
  createInitialMarkets,
  formatCompactPrice,
  formatMarketPrice,
} from '../data/coffeeMarket';

export function GlobalCoffeeMarket() {
  const [timeframe, setTimeframe] = useState<TimeframeOption>('LIVE');
  const [unit, setUnit] = useState<PriceUnit>('usd_lb');
  const [isLive, setIsLive] = useState<boolean>(true);
  const [activeSeriesId, setActiveSeriesId] = useState<MarketSeriesId>('eth-washed-g1');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [markets, setMarkets] = useState<CoffeeMarketBenchmark[]>(() => createInitialMarkets('LIVE'));

  const handleTimeframeChange = (nextTf: TimeframeOption) => {
    setTimeframe(nextTf);
    setHoveredIndex(null);
    setMarkets(createInitialMarkets(nextTf));
  };

  useEffect(() => {
    if (!isLive) return;
    const intervalMs = timeframe === 'LIVE' ? 1400 : 2400;
    const timer = window.setInterval(() => {
      setMarkets((prev) => advanceMarketTick(prev, timeframe));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isLive, timeframe]);

  const activeMarket = useMemo(
    () => markets.find((m) => m.id === activeSeriesId) ?? markets[0],
    [markets, activeSeriesId]
  );

  // Full-width simplified 2D SVG dimensions
  const svgW = 920;
  const svgH = 290;
  const padL = 62;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const { minVal, maxVal } = useMemo(() => {
    let low = Infinity;
    let high = -Infinity;
    for (const pt of activeMarket.history) {
      if (pt.priceUsdLb < low) low = pt.priceUsdLb;
      if (pt.priceUsdLb > high) high = pt.priceUsdLb;
    }
    const pad = Math.max(0.03, (high - low) * 0.22);
    return {
      minVal: Math.max(1.0, low - pad),
      maxVal: high + pad,
    };
  }, [activeMarket]);

  const xForIndex = (idx: number, length: number) => {
    if (length <= 1) return padL;
    return padL + (idx / (length - 1)) * plotW;
  };

  const yForPrice = (price: number) => {
    const ratio = (price - minVal) / Math.max(0.01, maxVal - minVal);
    return padT + plotH - ratio * plotH;
  };

  const yGridLevels = useMemo(() => {
    const levels: number[] = [];
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      levels.push(minVal + ((maxVal - minVal) * i) / steps);
    }
    return levels;
  }, [minVal, maxVal]);

  const activeHistory = activeMarket.history;
  const inspectIdx =
    hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < activeHistory.length
      ? hoveredIndex
      : activeHistory.length - 1;
  const inspectPoint = activeHistory[inspectIdx];
  const openPoint = activeHistory[0];
  const changeUsdLb = inspectPoint.priceUsdLb - openPoint.priceUsdLb;
  const changePct = (changeUsdLb / openPoint.priceUsdLb) * 100;
  const isUp = changeUsdLb >= 0;

  const strokeColor =
    activeMarket.id === 'eth-washed-g1'
      ? '#3F6212'
      : activeMarket.id === 'brazil-santos'
        ? '#4B5563'
        : activeMarket.colorHex;

  const linePointsForActive = useMemo(
    () =>
      activeMarket.history
        .map(
          (p, idx) =>
            `${xForIndex(idx, activeMarket.history.length).toFixed(1)},${yForPrice(p.priceUsdLb).toFixed(1)}`
        )
        .join(' '),
    [activeMarket, minVal, maxVal]
  );

  const areaPathForActive = useMemo(() => {
    const pts = activeMarket.history;
    if (pts.length === 0) return '';
    const lineParts = pts.map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xForIndex(idx, pts.length).toFixed(1)},${yForPrice(p.priceUsdLb).toFixed(1)}`
    );
    const lastX = xForIndex(pts.length - 1, pts.length).toFixed(1);
    const firstX = xForIndex(0, pts.length).toFixed(1);
    const bottomY = (padT + plotH).toFixed(1);
    return `${lineParts.join(' ')} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
  }, [activeMarket, minVal, maxVal]);

  const timeframeOptions: TimeframeOption[] = ['LIVE', '1H', '24H', '30D'];
  const unitOptions: Array<{ id: PriceUnit; label: string }> = [
    { id: 'usd_lb', label: '$/lb' },
    { id: 'cents_lb', label: '¢/lb' },
    { id: 'usd_mt', label: '$/MT' },
  ];

  return (
    <section id="markets" className="py-16 lg:py-20 border-b border-[#E1E5DC] bg-[#F7F8F5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#3F6212] mb-2">
              02. Global Coffee Exchange Desk
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161915]"
              style={{ textWrap: 'balance' }}
            >
              Real-Time Global Coffee Price Chart
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timeframe Selector */}
            <div
              className="inline-flex items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
              role="group"
              aria-label="Chart timeframe"
            >
              {timeframeOptions.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => handleTimeframeChange(tf)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeframe === tf
                      ? 'bg-white text-[#161915] shadow-xs'
                      : 'text-[#525B51] hover:text-[#161915]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            {/* Unit Switcher */}
            <div
              className="inline-flex items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
              role="group"
              aria-label="Price display unit"
            >
              {unitOptions.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUnit(u.id)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    unit === u.id
                      ? 'bg-white text-[#161915] shadow-xs'
                      : 'text-[#525B51] hover:text-[#161915]'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>

            {/* Live Stream Toggle */}
            <button
              type="button"
              onClick={() => setIsLive((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isLive
                  ? 'bg-[#161915] border-[#161915] text-white hover:bg-[#2A3127]'
                  : 'bg-white border-[#D7DDD1] text-[#161915] hover:bg-[#ECEFE8]'
              }`}
            >
              {isLive ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#A3E635]" aria-hidden="true" />
                  <span>Pause Feed</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#3F6212]" aria-hidden="true" />
                  <span>Resume Feed</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Simplified 2D Chart Card */}
        <div className="bg-white border border-[#E1E5DC] rounded-xl p-5 sm:p-7 mb-6">
          {/* Active Contract Telemetry Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E1E5DC] mb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#525B51] mb-1">
                <span className="font-mono font-semibold text-[#161915]">
                  {activeMarket.symbol}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeMarket.exchange}</span>
                <span aria-hidden="true">·</span>
                <span>{inspectPoint.label}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#161915]">
                {activeMarket.name}
              </h3>
            </div>

            <div className="text-right">
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#161915]">
                {formatMarketPrice(inspectPoint.priceUsdLb, unit)}
              </p>
              <p
                className={`inline-flex items-center gap-1 text-xs font-mono tabular-nums ${
                  isUp ? 'text-[#3F6212]' : 'text-[#B91C1C]'
                }`}
              >
                {isUp ? (
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {isUp ? '+' : ''}
                  {changePct.toFixed(2)}% ({timeframe})
                </span>
              </p>
            </div>
          </div>

          {/* Simplified Interactive 2D Area & Line Chart */}
          <div className="relative w-full my-2">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto max-h-[320px] block select-none"
              role="img"
              aria-label={`Simplified 2D real-time price chart for ${activeMarket.name}`}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <linearGradient id="activeCoffeeArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Price Gridlines & Y-Axis Labels */}
              {yGridLevels.map((val, i) => {
                const y = yForPrice(val);
                return (
                  <g key={i}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#E7ECE3"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 10}
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#525B51"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {formatCompactPrice(val, unit)}
                    </text>
                  </g>
                );
              })}

              {/* Soft Gradient Area Fill */}
              <path d={areaPathForActive} fill="url(#activeCoffeeArea)" />

              {/* Clean Single 2D Price Line */}
              <polyline
                points={linePointsForActive}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Vertical Inspection Guide & Single Active Point */}
              {hoveredIndex !== null && (
                <line
                  x1={xForIndex(inspectIdx, activeHistory.length)}
                  y1={padT}
                  x2={xForIndex(inspectIdx, activeHistory.length)}
                  y2={padT + plotH}
                  stroke="#94A390"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              <circle
                cx={xForIndex(inspectIdx, activeHistory.length)}
                cy={yForPrice(inspectPoint.priceUsdLb)}
                r="5"
                fill={strokeColor}
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {/* X-Axis Time Labels */}
              {[
                0,
                Math.floor(activeHistory.length / 3),
                Math.floor((activeHistory.length * 2) / 3),
                activeHistory.length - 1,
              ].map((idx) => (
                <text
                  key={idx}
                  x={xForIndex(idx, activeHistory.length)}
                  y={svgH - 8}
                  textAnchor={
                    idx === 0 ? 'start' : idx === activeHistory.length - 1 ? 'end' : 'middle'
                  }
                  fill="#525B51"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {activeHistory[idx]?.label}
                </text>
              ))}

              {/* Invisible Interactive Hover Columns */}
              {activeHistory.map((_, idx) => {
                const colW = plotW / activeHistory.length;
                const x = xForIndex(idx, activeHistory.length) - colW / 2;
                return (
                  <rect
                    key={idx}
                    x={Math.max(padL, x)}
                    y={padT}
                    width={colW}
                    height={plotH}
                    fill="transparent"
                    className="cursor-crosshair"
                    onMouseEnter={() => setHoveredIndex(idx)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Chart Footer Metadata */}
          <div className="pt-3 mt-2 border-t border-[#E1E5DC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525B51]">
            <span>{activeMarket.originNote} · Hover chart to inspect timestamped prices</span>
            <span className="font-mono tabular-nums">
              {isLive ? 'Live Feed Active' : 'Paused'}
            </span>
          </div>
        </div>

        {/* 5-Column Global Coffee Benchmark Selector Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {markets.map((market) => {
            const first = market.history[0];
            const latest = market.history[market.history.length - 1];
            const deltaPct = ((latest.priceUsdLb - first.priceUsdLb) / first.priceUsdLb) * 100;
            const selected = market.id === activeSeriesId;
            const positive = deltaPct >= 0;

            return (
              <button
                key={market.id}
                type="button"
                onClick={() => {
                  setActiveSeriesId(market.id);
                  setHoveredIndex(null);
                }}
                className={`text-left rounded-xl p-4 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6212] ${
                  selected
                    ? 'bg-[#161915] border-[#161915] text-white'
                    : 'bg-white border-[#E1E5DC] text-[#161915] hover:border-[#3F6212]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`text-[11px] font-mono font-medium ${
                      selected ? 'text-[#A3E635]' : 'text-[#525B51]'
                    }`}
                  >
                    {market.symbol} · {market.exchange}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: market.colorHex }}
                    aria-hidden="true"
                  />
                </div>

                <p className="text-xs font-medium truncate mb-2">{market.name}</p>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono tabular-nums text-lg font-semibold">
                    {formatCompactPrice(latest.priceUsdLb, unit)}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-xs ${
                      selected
                        ? positive
                          ? 'text-[#A3E635]'
                          : 'text-[#FCA5A5]'
                        : positive
                          ? 'text-[#3F6212]'
                          : 'text-[#B91C1C]'
                    }`}
                  >
                    {positive ? '+' : ''}
                    {deltaPct.toFixed(2)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
