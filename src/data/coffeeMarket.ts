export type MarketSeriesId =
  | 'eth-washed-g1'
  | 'eth-natural-g1'
  | 'ice-arabica'
  | 'brazil-santos'
  | 'ice-robusta';

export type TimeframeOption = 'LIVE' | '1H' | '24H' | '30D';
export type PriceUnit = 'usd_lb' | 'cents_lb' | 'usd_mt';

export interface MarketPoint {
  timestamp: number;
  label: string;
  priceUsdLb: number;
  highUsdLb: number;
  lowUsdLb: number;
  volumeLots: number;
}

export interface CoffeeMarketBenchmark {
  id: MarketSeriesId;
  symbol: string;
  name: string;
  exchange: string;
  originNote: string;
  colorHex: string;
  basePriceUsdLb: number;
  volatility: number;
  driftBias: number;
  basisVsIceCents: number;
  history: MarketPoint[];
}

const SERIES_DEFINITIONS: Array<{
  id: MarketSeriesId;
  symbol: string;
  name: string;
  exchange: string;
  originNote: string;
  colorHex: string;
  basePriceUsdLb: number;
  volatility: number;
  driftBias: number;
  basisVsIceCents: number;
}> = [
  {
    id: 'eth-washed-g1',
    symbol: 'ZE-YIR1',
    name: 'Ethiopia Grade 1 Washed',
    exchange: 'FOB Djibouti',
    originNote: 'Yirgacheffe & Guji · SCA 87.5+',
    colorHex: '#A3E635',
    basePriceUsdLb: 4.38,
    volatility: 0.014,
    driftBias: 0.0008,
    basisVsIceCents: 118,
  },
  {
    id: 'eth-natural-g1',
    symbol: 'ZE-GUJ1',
    name: 'Ethiopia Grade 1 Natural',
    exchange: 'FOB Djibouti',
    originNote: 'Guji & Sidama · Sun-Dried',
    colorHex: '#65A30D',
    basePriceUsdLb: 4.16,
    volatility: 0.013,
    driftBias: 0.0005,
    basisVsIceCents: 96,
  },
  {
    id: 'ice-arabica',
    symbol: 'KC=F',
    name: 'ICE Arabica C Futures',
    exchange: 'ICE New York',
    originNote: 'Global Washed Arabica Benchmark',
    colorHex: '#E8B86D',
    basePriceUsdLb: 3.20,
    volatility: 0.018,
    driftBias: 0.0004,
    basisVsIceCents: 0,
  },
  {
    id: 'brazil-santos',
    symbol: 'BR-NY2',
    name: 'Brazil Santos NY 2/3',
    exchange: 'FOB Santos',
    originNote: 'Fine Cup Commercial Arabica',
    colorHex: '#CBD5C0',
    basePriceUsdLb: 2.94,
    volatility: 0.012,
    driftBias: 0.0002,
    basisVsIceCents: -26,
  },
  {
    id: 'ice-robusta',
    symbol: 'RM=F',
    name: 'ICE Robusta Futures',
    exchange: 'ICE London',
    originNote: 'Global Robusta Benchmark',
    colorHex: '#C28550',
    basePriceUsdLb: 2.28,
    volatility: 0.015,
    driftBias: 0.0003,
    basisVsIceCents: -92,
  },
];

function formatTimeLabel(ts: number, timeframe: TimeframeOption): string {
  const d = new Date(ts);
  if (timeframe === '30D') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  if (timeframe === '24H') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function stepMsForTimeframe(timeframe: TimeframeOption): number {
  switch (timeframe) {
    case 'LIVE':
      return 1500;
    case '1H':
      return 2 * 60 * 1000;
    case '24H':
      return 48 * 60 * 1000;
    case '30D':
      return 24 * 60 * 60 * 1000;
  }
}

// Deterministic pseudo-noise for smooth initial market curves
function seededWave(seed: number, step: number): number {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

export function createInitialMarkets(timeframe: TimeframeOption = 'LIVE'): CoffeeMarketBenchmark[] {
  const now = Date.now();
  const count = 32;
  const stepMs = stepMsForTimeframe(timeframe);
  const scaleMult =
    timeframe === 'LIVE' ? 1 : timeframe === '1H' ? 2.2 : timeframe === '24H' ? 4.4 : 8.5;

  return SERIES_DEFINITIONS.map((def, sIdx) => {
    const history: MarketPoint[] = [];
    let current = def.basePriceUsdLb * (1 - 0.018 * scaleMult * 0.15);

    for (let i = 0; i < count; i++) {
      const ts = now - (count - 1 - i) * stepMs;
      const noise = seededWave(sIdx + 1.7, i + 3.1) * def.volatility * scaleMult * 0.45;
      const cycle = Math.sin((i + sIdx * 2) * 0.35) * def.volatility * 0.35;
      current = Math.max(1.4, Number((current + noise + cycle + def.driftBias * 0.6).toFixed(4)));
      const spread = def.volatility * 0.65;
      history.push({
        timestamp: ts,
        label: formatTimeLabel(ts, timeframe),
        priceUsdLb: current,
        highUsdLb: Number((current + spread).toFixed(4)),
        lowUsdLb: Number((current - spread).toFixed(4)),
        volumeLots: Math.round(140 + Math.abs(seededWave(sIdx + 5, i)) * 420),
      });
    }

    return {
      ...def,
      history,
    };
  });
}

export function advanceMarketTick(
  markets: CoffeeMarketBenchmark[],
  timeframe: TimeframeOption
): CoffeeMarketBenchmark[] {
  const now = Date.now();
  // Coupled global macro pulse so Arabica curves share realistic market correlation
  const macroPulse = (Math.random() - 0.495) * 0.008;

  return markets.map((market, idx) => {
    const prev = market.history[market.history.length - 1];
    const idiosyncratic = (Math.random() - 0.5) * market.volatility * 0.55;
    const meanPull = (market.basePriceUsdLb - prev.priceUsdLb) * 0.045;
    const coupling = idx === 4 ? macroPulse * 0.55 : macroPulse;
    const nextPrice = Math.max(
      1.35,
      Number((prev.priceUsdLb + coupling + idiosyncratic + meanPull).toFixed(4))
    );
    const spread = market.volatility * (0.35 + Math.random() * 0.35);

    const nextPoint: MarketPoint = {
      timestamp: now,
      label: formatTimeLabel(now, timeframe),
      priceUsdLb: nextPrice,
      highUsdLb: Number((Math.max(prev.priceUsdLb, nextPrice) + spread * 0.4).toFixed(4)),
      lowUsdLb: Number((Math.min(prev.priceUsdLb, nextPrice) - spread * 0.4).toFixed(4)),
      volumeLots: Math.round(160 + Math.random() * 380),
    };

    return {
      ...market,
      history: [...market.history.slice(1), nextPoint],
    };
  });
}

export function formatMarketPrice(priceUsdLb: number, unit: PriceUnit): string {
  if (unit === 'cents_lb') {
    return `${(priceUsdLb * 100).toFixed(2)} ¢/lb`;
  }
  if (unit === 'usd_mt') {
    const perMt = priceUsdLb * 2204.62;
    return `$${Math.round(perMt).toLocaleString()}/MT`;
  }
  return `$${priceUsdLb.toFixed(2)}/lb`;
}

export function formatCompactPrice(priceUsdLb: number, unit: PriceUnit): string {
  if (unit === 'cents_lb') {
    return `${(priceUsdLb * 100).toFixed(1)}¢`;
  }
  if (unit === 'usd_mt') {
    return `$${Math.round(priceUsdLb * 2204.62).toLocaleString()}`;
  }
  return `$${priceUsdLb.toFixed(2)}`;
}
