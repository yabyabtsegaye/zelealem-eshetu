import { ArrowRight, MapPin } from 'lucide-react';
import { ORIGIN_REGIONS, OriginRegion } from '../data/coffeeLots';

interface OriginHeroProps {
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  onFilterLotsByRegion: (regionName: string) => void;
}

export function OriginHero({
  selectedRegionId,
  onSelectRegion,
  onFilterLotsByRegion,
}: OriginHeroProps) {
  const activeRegion: OriginRegion =
    ORIGIN_REGIONS.find((r) => r.id === selectedRegionId) ?? ORIGIN_REGIONS[0];

  return (
    <section id="origins" className="border-b border-[#E1E5DC] bg-[#F7F8F5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Asymmetric 2-Column Split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#3F6212] mb-4">
                Addis Ababa Export House · Direct Ethiopian Origin
              </p>

              <h1
                className="font-display font-semibold tracking-tight text-[#161915] leading-[1.08] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                Traceable Ethiopian green coffee from highland stations to your roastery.
              </h1>

              <p className="text-base sm:text-lg text-[#464E44] leading-relaxed max-w-xl mb-8">
                Zelealem Eshetu Coffee Exporter sources, dry-mills, and dispatches Grade 1–4 washed,
                natural, and anaerobic lots across six premier Ethiopian growing belts, shipped in
                hermetic GrainPro containers FOB Djibouti.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <a
                  href="#lots"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#3F6212] text-white rounded-md hover:bg-[#365314] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6212]"
                >
                  <span>Explore Harvest Lots</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#logistics"
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#161915] hover:text-[#3F6212] underline underline-offset-8 decoration-[#C9D1C2] hover:decoration-[#3F6212] transition-colors whitespace-nowrap shrink-0"
                >
                  Plan Container Load
                </a>
              </div>
            </div>

            {/* Subtle Brand Heritage Note */}
            <div className="mt-10 pt-6 border-t border-[#E1E5DC] flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white border border-[#D7DDD1] flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/assets/aistudio/IMG_2055_b3892634.png"
                  alt="Zelealem Eshetu Coffee Exporter seal"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain"
                />
              </div>
              <div className="text-sm text-[#464E44] leading-snug">
                <span className="font-semibold text-[#161915] block">
                  ECX Licensed &amp; Ethiopian Coffee &amp; Tea Authority Registered
                </span>
                <span>
                  Dedicated quality lab cupping every parchment intake before export milling in
                  Addis Ababa.
                </span>
              </div>
            </div>
          </div>

          {/* Right Dominant Visual Anchor: Interactive Ethiopian Coffee Belt Map */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl bg-[#141914] text-[#F4F6F2] border border-[#273026] p-6 sm:p-7 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-display text-lg font-medium text-white tracking-tight">
                    Interactive Origin Atlas
                  </h2>
                  <p className="text-xs text-[#A3B0A0]">
                    Select a highland belt to inspect altitude, varietals, and harvest window
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#A3E635]">
                  {ORIGIN_REGIONS.length} Sourcing Regions
                </span>
              </div>

              {/* Region Quick Selector Tabs */}
              <div className="flex flex-wrap gap-1.5 mb-4" role="tablist" aria-label="Ethiopian Coffee Regions">
                {ORIGIN_REGIONS.map((region) => {
                  const isActive = region.id === activeRegion.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectRegion(region.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635] ${
                        isActive
                          ? 'bg-[#A3E635] text-[#141914]'
                          : 'bg-[#1F271F] text-[#CED6CB] hover:bg-[#2A352A] hover:text-white'
                      }`}
                    >
                      {region.name}
                    </button>
                  );
                })}
              </div>

              {/* Custom Topographic Ethiopia Coffee Belt SVG */}
              <div className="relative w-full rounded-lg bg-[#0E120E] border border-[#242D24] overflow-hidden mb-5">
                <svg
                  viewBox="0 0 420 320"
                  className="w-full h-56 sm:h-64 block"
                  role="img"
                  aria-label="Interactive topographic map of Ethiopian coffee growing regions"
                >
                  <defs>
                    <radialGradient id="highlandGlow" cx="50%" cy="55%" r="55%">
                      <stop offset="0%" stopColor="#3F6212" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#0E120E" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <rect width="420" height="320" fill="url(#highlandGlow)" />

                  {/* Subtle Latitude / Longitude Grid */}
                  <g stroke="#1E261E" strokeWidth="1" strokeDasharray="3 4">
                    <line x1="0" y1="80" x2="420" y2="80" />
                    <line x1="0" y1="160" x2="420" y2="160" />
                    <line x1="0" y1="240" x2="420" y2="240" />
                    <line x1="105" y1="0" x2="105" y2="320" />
                    <line x1="210" y1="0" x2="210" y2="320" />
                    <line x1="315" y1="0" x2="315" y2="320" />
                  </g>

                  {/* Stylized Ethiopia Border Silhouette */}
                  <path
                    d="M150,36 L212,26 L264,54 L298,86 L348,118 L392,162 L374,196 L336,214 L292,256 L246,288 L194,282 L148,274 L112,248 L88,202 L80,152 L96,104 L124,62 Z"
                    fill="#161D16"
                    stroke="#2E3B2E"
                    strokeWidth="1.5"
                  />

                  {/* Rift Valley & Highland Contour Lines */}
                  <path
                    d="M126,138 C164,122 212,130 248,154 C284,178 320,162 344,148"
                    fill="none"
                    stroke="#2C3A2B"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M116,192 C164,178 206,194 236,238 C252,262 248,276 232,282"
                    fill="none"
                    stroke="#364B33"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M196,204 C224,200 248,224 252,256 C255,274 232,284 206,272 C188,262 184,228 196,204 Z"
                    fill="#1D291C"
                    stroke="#3F6212"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />

                  {/* Addis Ababa Export Hub Reference */}
                  <g transform="translate(208, 146)">
                    <rect x="-3" y="-3" width="6" height="6" fill="#F4F6F2" transform="rotate(45)" />
                    <text
                      x="10"
                      y="3"
                      fill="#9CA89A"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      ADDIS ABABA (HUB)
                    </text>
                  </g>

                  {/* Route line from Addis Hub to Djibouti Corridor */}
                  <path
                    d="M208,146 Q275,115 352,110"
                    fill="none"
                    stroke="#65A30D"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    strokeOpacity="0.65"
                  />
                  <text
                    x="332"
                    y="102"
                    fill="#9CA89A"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    FOB DJIBOUTI →
                  </text>

                  {/* Interactive Region Pins */}
                  {ORIGIN_REGIONS.map((region) => {
                    const isSelected = region.id === activeRegion.id;
                    return (
                      <g
                        key={region.id}
                        transform={`translate(${region.svgX}, ${region.svgY})`}
                        onClick={() => onSelectRegion(region.id)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${region.name} coffee region`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectRegion(region.id);
                          }
                        }}
                      >
                        {isSelected && (
                          <circle
                            r="15"
                            fill="#A3E635"
                            fillOpacity="0.18"
                            stroke="#A3E635"
                            strokeWidth="1"
                          />
                        )}
                        <circle
                          r={isSelected ? '6.5' : '4.5'}
                          fill={isSelected ? '#A3E635' : '#65A30D'}
                          stroke="#0E120E"
                          strokeWidth="1.5"
                        />
                        <text
                          x={region.id === 'guji' ? 11 : region.id === 'nekemte' ? -56 : 10}
                          y={region.id === 'yirgacheffe' ? -8 : 4}
                          fill={isSelected ? '#FFFFFF' : '#B7C2B4'}
                          fontSize={isSelected ? '11' : '10'}
                          fontWeight={isSelected ? '600' : '500'}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {region.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Active Region Live Telemetry Card */}
              <div className="bg-[#1B221B] border border-[#2C362B] rounded-lg p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#A3E635] shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-lg font-semibold text-white">
                      {activeRegion.name} Highland Belt
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onFilterLotsByRegion(activeRegion.name)}
                    className="text-xs font-medium text-[#A3E635] hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Filter {activeRegion.name} Lots →
                  </button>
                </div>

                <p className="text-sm text-[#C7D0C4] leading-relaxed mb-4">
                  {activeRegion.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-[#2C362B] text-xs">
                  <div>
                    <span className="text-[#8E9B8B] block mb-0.5">Elevation Band</span>
                    <span className="font-mono tabular-nums font-medium text-white">
                      {activeRegion.elevation}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#8E9B8B] block mb-0.5">Harvest Window</span>
                    <span className="font-mono tabular-nums font-medium text-white">
                      {activeRegion.harvestMonths}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-[#8E9B8B] block mb-0.5">Typical SCA Score</span>
                    <span className="font-mono tabular-nums font-medium text-[#A3E635]">
                      {activeRegion.typicalSca}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Export Benchmark Strip Directly Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-[#E1E5DC] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#161915]">
              1,550–2,300 m
            </p>
            <p className="text-sm text-[#464E44] mt-1">
              Highland sourcing altitude across 6 Ethiopian coffee belts
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#161915]">
              83.0–90.0+
            </p>
            <p className="text-sm text-[#464E44] mt-1">
              SCA-cupped specialty Grade 1–2 and commercial Grade 3–4 lots
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#161915]">
              30 kg / 60 kg
            </p>
            <p className="text-sm text-[#464E44] mt-1">
              Hermetic GrainPro jute bags and vacuum-sealed micro-lot cartons
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#161915]">
              FOB Djibouti
            </p>
            <p className="text-sm text-[#464E44] mt-1">
              Direct container loading and 72-hour air sample dispatch
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
