import { useState } from 'react';
import { CoffeeLot, HARVEST_CALENDAR } from '../data/coffeeLots';

interface QualityLabProps {
  lots: CoffeeLot[];
  activeLotId: string;
  onSelectLot: (lotId: string) => void;
  onAddSample: (lotId: string) => void;
  sampleLotIds: string[];
}

type RoastIntent = 'Light Filter' | 'Omni Espresso' | 'Medium Commercial';

const AXES: Array<{ key: keyof CoffeeLot['cuppingScores']; label: string }> = [
  { key: 'fragrance', label: 'Fragrance' },
  { key: 'acidity', label: 'Acidity' },
  { key: 'sweetness', label: 'Sweetness' },
  { key: 'body', label: 'Body' },
  { key: 'cleanCup', label: 'Clean Cup' },
  { key: 'aftertaste', label: 'Aftertaste' },
];

export function QualityLab({
  lots,
  activeLotId,
  onSelectLot,
  onAddSample,
  sampleLotIds,
}: QualityLabProps) {
  const [roastIntent, setRoastIntent] = useState<RoastIntent>('Light Filter');
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(2); // March default (Peak FOB)

  const activeLot = lots.find((l) => l.id === activeLotId) ?? lots[0];
  const activeMonth = HARVEST_CALENDAR[selectedMonthIndex];

  // Adjust perceived sensory balance slightly based on roaster's intended roast development
  const getAdjustedScore = (base: number, axis: keyof CoffeeLot['cuppingScores']) => {
    let delta = 0;
    if (roastIntent === 'Light Filter') {
      if (axis === 'acidity' || axis === 'fragrance') delta = 0.25;
      if (axis === 'body') delta = -0.2;
    } else if (roastIntent === 'Omni Espresso') {
      if (axis === 'sweetness' || axis === 'body') delta = 0.25;
      if (axis === 'acidity') delta = -0.15;
    } else if (roastIntent === 'Medium Commercial') {
      if (axis === 'body') delta = 0.35;
      if (axis === 'sweetness') delta = 0.15;
      if (axis === 'acidity') delta = -0.35;
    }
    return Math.min(9.5, Math.max(7.2, Number((base + delta).toFixed(2))));
  };

  // Radar SVG geometry
  const cx = 170;
  const cy = 150;
  const maxR = 100;
  const minScore = 7.0;
  const maxScore = 9.5;

  const getPoint = (index: number, score: number) => {
    const angle = (Math.PI * 2 * index) / AXES.length - Math.PI / 2;
    const normalized = Math.max(0.1, Math.min(1, (score - minScore) / (maxScore - minScore)));
    const r = normalized * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const lotPolygonPoints = AXES.map((axis, idx) => {
    const val = getAdjustedScore(activeLot.cuppingScores[axis.key], axis.key);
    const pt = getPoint(idx, val);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const baselinePolygonPoints = AXES.map((_, idx) => {
    const pt = getPoint(idx, 8.25);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const isSampleSelected = sampleLotIds.includes(activeLot.id);

  return (
    <section id="quality" className="py-16 lg:py-20 border-b border-[#E1E5DC] bg-[#F7F8F5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#3F6212] mb-2">
              04. Addis Ababa Quality Lab
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161915]"
              style={{ textWrap: 'balance' }}
            >
              Cupping Analysis &amp; Harvest Calendar
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#464E44] max-w-md leading-relaxed">
            Every parchment delivery is sample-hulled, moisture-verified, and cupped by Q-certified
            graders before color sorting and export packing.
          </p>
        </div>

        {/* Main 12-Col Lab Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Cols: Interactive Cupping Radar & Roast Development Simulator */}
          <div className="lg:col-span-7 bg-white border border-[#E1E5DC] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E1E5DC] mb-6">
                <div className="min-w-0">
                  <label htmlFor="cupping-lot-select" className="text-xs text-[#525B51] block mb-1">
                    Inspecting Lot Specification
                  </label>
                  <select
                    id="cupping-lot-select"
                    value={activeLot.id}
                    onChange={(e) => onSelectLot(e.target.value)}
                    className="w-full sm:w-80 px-3 py-2 text-sm font-medium bg-[#F7F8F5] border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] cursor-pointer"
                  >
                    {lots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.lotCode} — {lot.name} ({lot.scaScore.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Roast Profile Toggle */}
                <div>
                  <span className="text-xs text-[#525B51] block mb-1">Roast Curve Simulation</span>
                  <div
                    className="inline-flex items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
                    role="group"
                    aria-label="Simulate roast curve"
                  >
                    {(['Light Filter', 'Omni Espresso', 'Medium Commercial'] as RoastIntent[]).map(
                      (curve) => (
                        <button
                          key={curve}
                          type="button"
                          onClick={() => setRoastIntent(curve)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            roastIntent === curve
                              ? 'bg-white text-[#161915] shadow-xs'
                              : 'text-[#525B51] hover:text-[#161915]'
                          }`}
                        >
                          {curve}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Radar Visualization + Attribute Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="flex justify-center">
                  <svg
                    viewBox="0 0 340 300"
                    className="w-full max-w-[320px] h-auto"
                    role="img"
                    aria-label={`Cupping sensory radar chart for ${activeLot.name}`}
                  >
                    {/* Concentric Hexagon Grid */}
                    {[7.5, 8.0, 8.5, 9.0, 9.5].map((ringScore) => {
                      const ringPts = AXES.map((_, idx) => {
                        const p = getPoint(idx, ringScore);
                        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                      }).join(' ');
                      return (
                        <polygon
                          key={ringScore}
                          points={ringPts}
                          fill="none"
                          stroke="#E1E5DC"
                          strokeWidth="1"
                        />
                      );
                    })}

                    {/* Axis Spokes & Labels */}
                    {AXES.map((axis, idx) => {
                      const outer = getPoint(idx, 9.5);
                      const labelPos = getPoint(idx, 9.88);
                      return (
                        <g key={axis.key}>
                          <line
                            x1={cx}
                            y1={cy}
                            x2={outer.x}
                            y2={outer.y}
                            stroke="#E1E5DC"
                            strokeWidth="1"
                          />
                          <text
                            x={labelPos.x}
                            y={labelPos.y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="#464E44"
                            fontSize="11"
                            fontWeight="500"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {axis.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Baseline Export Grade Reference Polygon */}
                    <polygon
                      points={baselinePolygonPoints}
                      fill="#94A3B8"
                      fillOpacity="0.1"
                      stroke="#94A3B8"
                      strokeWidth="1"
                      strokeDasharray="4 3"
                    />

                    {/* Active Lot Polygon */}
                    <polygon
                      points={lotPolygonPoints}
                      fill="#4D7C0F"
                      fillOpacity="0.22"
                      stroke="#3F6212"
                      strokeWidth="2.2"
                    />

                    {/* Data Points */}
                    {AXES.map((axis, idx) => {
                      const val = getAdjustedScore(activeLot.cuppingScores[axis.key], axis.key);
                      const pt = getPoint(idx, val);
                      return (
                        <circle
                          key={axis.key}
                          cx={pt.x}
                          cy={pt.y}
                          r="4"
                          fill="#3F6212"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      );
                    })}
                  </svg>
                </div>

                {/* Numeric Sensory Scores */}
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-[#E1E5DC] pb-2">
                    <span className="text-xs font-medium text-[#525B51]">
                      Attribute Matrix ({roastIntent})
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#3F6212] font-semibold">
                      SCA {activeLot.scaScore.toFixed(2)}
                    </span>
                  </div>

                  {AXES.map((axis) => {
                    const score = getAdjustedScore(activeLot.cuppingScores[axis.key], axis.key);
                    const pct = Math.round(((score - 7.0) / 2.5) * 100);
                    return (
                      <div key={axis.key}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-[#161915]">{axis.label}</span>
                          <span className="font-mono tabular-nums text-[#464E44]">
                            {score.toFixed(2)} / 10
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#ECEFE8] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3F6212] rounded-full transition-all duration-200"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <p className="text-[11px] text-[#525B51] pt-1">
                    Dashed gray reference marks minimum Export Grade 2 baseline (8.25 per attribute).
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Lab Ledger Row */}
            <div className="mt-6 pt-5 border-t border-[#E1E5DC] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-xs font-mono tabular-nums text-[#464E44]">
                <span>Moisture: {activeLot.moisturePct}</span>
                <span>Water Activity: {activeLot.waterActivity}</span>
                <span>Defects/300g: {activeLot.defectsPer300g}</span>
                <span>Drying: {activeLot.dryingDays}</span>
              </div>

              <button
                type="button"
                onClick={() => onAddSample(activeLot.id)}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#161915] text-white hover:bg-[#2A3127] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSampleSelected ? 'Sample Added to Box ✓' : 'Request Pre-Shipment Sample'}
              </button>
            </div>
          </div>

          {/* Right 5 Cols: Green Lab Specs & 12-Month Harvest Calendar */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Green Physical Specifications Table */}
            <div className="bg-white border border-[#E1E5DC] rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-[#161915] mb-1">
                Green Physical Standards
              </h3>
              <p className="text-xs text-[#525B51] mb-4">
                Verified at our Bole / Akaki Kality dry mill prior to GrainPro bagging
              </p>

              <dl className="divide-y divide-[#ECEFE8] text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#525B51]">Botanical Varietals</dt>
                  <dd className="font-medium text-[#161915] text-right">{activeLot.varietals}</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#525B51]">Screen Size Retention</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#161915]">
                    Screen {activeLot.screenSize} (≥92%)
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#525B51]">Target Export Moisture</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#161915]">
                    {activeLot.moisturePct} (Max 11.5%)
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#525B51]">Primary / Secondary Defects</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#161915]">
                    {activeLot.defectsPer300g} per 300g
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#525B51]">Dispatch Status</dt>
                  <dd className="font-medium text-[#3F6212]">{activeLot.shipmentReady}</dd>
                </div>
              </dl>
            </div>

            {/* Interactive 12-Month Harvest & Shipping Calendar */}
            <div className="bg-[#141914] text-white border border-[#273026] rounded-xl p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-lg font-semibold">
                    Harvest &amp; Shipping Calendar
                  </h3>
                  <span className="font-mono text-xs text-[#A3E635]">
                    {activeMonth.month}
                  </span>
                </div>

                {/* 12 Month Selector Grid */}
                <div className="grid grid-cols-6 gap-1.5 mb-5" role="tablist" aria-label="Harvest Calendar Months">
                  {HARVEST_CALENDAR.map((item, idx) => {
                    const selected = idx === selectedMonthIndex;
                    return (
                      <button
                        key={item.short}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedMonthIndex(idx)}
                        className={`py-2 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#A3E635] text-[#141914] font-semibold'
                            : 'bg-[#1F271F] text-[#B7C2B4] hover:bg-[#2A352A] hover:text-white'
                        }`}
                      >
                        {item.short}
                      </button>
                    );
                  })}
                </div>

                <div className="bg-[#1B221B] border border-[#2C362B] rounded-lg p-4">
                  <p className="text-xs font-mono text-[#A3E635] mb-1">
                    {activeMonth.phase}
                  </p>
                  <p className="text-sm text-[#DCE2D9] leading-relaxed mb-3">
                    {activeMonth.summary}
                  </p>
                  <p className="text-xs text-[#9AA698]">
                    Active Regions:{' '}
                    <span className="text-white font-medium">
                      {activeMonth.activeRegions.join(' · ')}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
