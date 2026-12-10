import { useState } from 'react';
import { Users, Globe, Award, TrendingUp } from 'lucide-react';

interface EraMilestone {
  id: string;
  period: string;
  title: string;
  volumeMt: number;
  jobsCreated: number;
  partnerFarmers: string;
  destinations: number;
  summary: string;
  highlights: string[];
}

const ERAS: EraMilestone[] = [
  {
    id: '2006-2010',
    period: '2006–2010',
    title: 'Founding & Regional Sourcing',
    volumeMt: 4200,
    jobsCreated: 210,
    partnerFarmers: '3,200 growers',
    destinations: 7,
    summary:
      'Established in Addis Ababa in 2006, Zelealem Eshetu began by partnering directly with smallholder farmers in Sidama and Yirgacheffe to clean, grade, and export washed parchment lots.',
    highlights: [
      'Commissioned initial 2 washing stations in southern Ethiopia',
      'Created 210 permanent and harvest-season sorting & transport roles',
      'First regular container shipments dispatched via Port of Djibouti to Europe',
    ],
  },
  {
    id: '2011-2015',
    period: '2011–2015',
    title: 'Washing Station Expansion',
    volumeMt: 8900,
    jobsCreated: 540,
    partnerFarmers: '7,400 growers',
    destinations: 16,
    summary:
      'Scaled sourcing across Guji, Harrar, and Jimma while investing in raised bamboo drying tables and clean mountain-water fermentation channels to boost Grade 1 specialty consistency.',
    highlights: [
      'Expanded workforce to 540+ mill operators, agronomists, and seasonal pickers',
      'Introduced selective red-cherry harvesting bonuses for partner cooperatives',
      'Opened direct buyer relationships across Japan, South Korea, and North America',
    ],
  },
  {
    id: '2016-2020',
    period: '2016–2020',
    title: 'Akaki Dry Mill & Quality Lab',
    volumeMt: 13800,
    jobsCreated: 960,
    partnerFarmers: '12,600 growers',
    destinations: 27,
    summary:
      'Built our dedicated Addis Ababa dry-milling complex and Q-graded cupping laboratory, adding optical color sorting, moisture stabilization, and hermetic GrainPro export packaging.',
    highlights: [
      'Reached 960 jobs created, with women leading 64% of precision hand-sorting teams',
      'Installed optical Buhler color sorters and climate-controlled parchment storage',
      'Launched anaerobic and honeyed micro-lot processing trials in Sidama and Guji',
    ],
  },
  {
    id: '2021-2026',
    period: '2021–2026',
    title: 'Direct Global Traceable Export',
    volumeMt: 17600,
    jobsCreated: 1480,
    partnerFarmers: '18,000+ growers',
    destinations: 38,
    summary:
      'Today Zelealem Eshetu operates as a vertically integrated Ethiopian exporter connecting 18,000+ farming households to specialty roasters and commercial importers across 38 countries.',
    highlights: [
      'Sustains 240 full-time staff and 1,240+ annual seasonal harvest & mill workers',
      'Cumulative 20-year export volume surpasses 44,500 MT (741,000+ export bags)',
      '100% lot-level traceability from washing station receipt to FOB Djibouti Bill of Lading',
    ],
  },
];

export function HeritagePerformance() {
  const [activeEraId, setActiveEraId] = useState<string>('2021-2026');
  const activeEra = ERAS.find((e) => e.id === activeEraId) ?? ERAS[3];

  const maxVolume = Math.max(...ERAS.map((e) => e.volumeMt));
  const maxJobs = Math.max(...ERAS.map((e) => e.jobsCreated));

  return (
    <section id="track-record" className="py-16 lg:py-20 border-b border-[#E1E5DC] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Editorial 20-Year Introduction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#3F6212] mb-2">
              01. Twenty-Year Track Record (2006–2026)
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161915] leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Two decades of Ethiopian coffee export reliability and rural job creation.
            </h2>
          </div>

          <div className="lg:col-span-6 space-y-4 text-sm sm:text-base text-[#464E44] leading-relaxed">
            <p>
              Founded in 2006, <strong>Zelealem Eshetu Coffee Exporter</strong> has grown over the
              past 20 years from a regional parchment buyer into a full-scale specialty and
              commercial green coffee export house headquartered in Addis Ababa.
            </p>
            <p>
              Across two decades of harvest cycles, we have reinvested export earnings directly into
              rural washing stations, climate-controlled dry milling, and stable year-round and
              seasonal employment—building lasting livelihoods for farming communities while
              delivering dependable containers to roasters worldwide.
            </p>
          </div>
        </div>

        {/* 4-Column Overall 20-Year Statistics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#525B51]">Export Heritage</span>
              <Award className="w-4 h-4 text-[#3F6212]" aria-hidden="true" />
            </div>
            <p className="font-mono tabular-nums text-3xl font-semibold text-[#161915]">
              20 Years
            </p>
            <p className="text-xs text-[#464E44] mt-1.5 leading-relaxed">
              Continuous operations (2006–2026) licensed by ECX &amp; Ethiopian Coffee &amp; Tea Authority
            </p>
          </div>

          <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#525B51]">Jobs Created</span>
              <Users className="w-4 h-4 text-[#3F6212]" aria-hidden="true" />
            </div>
            <p className="font-mono tabular-nums text-3xl font-semibold text-[#161915]">
              1,480+
            </p>
            <p className="text-xs text-[#464E44] mt-1.5 leading-relaxed">
              240 permanent mill, lab &amp; export staff plus 1,240+ seasonal harvest &amp; sorting roles
            </p>
          </div>

          <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#525B51]">Cumulative Exported</span>
              <TrendingUp className="w-4 h-4 text-[#3F6212]" aria-hidden="true" />
            </div>
            <p className="font-mono tabular-nums text-3xl font-semibold text-[#161915]">
              44,500 MT
            </p>
            <p className="text-xs text-[#464E44] mt-1.5 leading-relaxed">
              741,600+ sixty-kg green coffee bags shipped FOB Djibouti with 99.2% on-time dispatch
            </p>
          </div>

          <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#525B51]">Global Footprint</span>
              <Globe className="w-4 h-4 text-[#3F6212]" aria-hidden="true" />
            </div>
            <p className="font-mono tabular-nums text-3xl font-semibold text-[#161915]">
              38 Countries
            </p>
            <p className="text-xs text-[#464E44] mt-1.5 leading-relaxed">
              Supporting 18,000+ smallholder farming households across 6 Ethiopian highland origins
            </p>
          </div>
        </div>

        {/* Interactive 20-Year Milestone & Workforce Growth Explorer */}
        <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E1E5DC] mb-6">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#161915]">
                20-Year Volume &amp; Employment Trajectory
              </h3>
              <p className="text-xs text-[#525B51] mt-0.5">
                Select any 5-year period to inspect export tonnage, job creation, and operational milestones
              </p>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
              role="tablist"
              aria-label="20-year performance periods"
            >
              {ERAS.map((era) => {
                const selected = era.id === activeEra.id;
                return (
                  <button
                    key={era.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveEraId(era.id)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-white text-[#161915] shadow-xs'
                        : 'text-[#525B51] hover:text-[#161915]'
                    }`}
                  >
                    {era.period}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 6 Cols: Interactive Dual-Metric Bar Chart */}
            <div className="lg:col-span-6 bg-white border border-[#E1E5DC] rounded-lg p-5">
              <div className="flex items-center justify-between text-xs text-[#525B51] mb-4">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#3F6212]" aria-hidden="true" />
                    <span>Export Volume (MT)</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#161915]" aria-hidden="true" />
                    <span>Jobs Sustained</span>
                  </span>
                </div>
                <span className="font-mono tabular-nums">5-Year Intervals</span>
              </div>

              <div className="space-y-4">
                {ERAS.map((era) => {
                  const isActive = era.id === activeEra.id;
                  const volPct = Math.round((era.volumeMt / maxVolume) * 100);
                  const jobPct = Math.round((era.jobsCreated / maxJobs) * 100);

                  return (
                    <button
                      key={era.id}
                      type="button"
                      onClick={() => setActiveEraId(era.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#3F6212] bg-[#F7F8F5]'
                          : 'border-transparent hover:bg-[#F7F8F5]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-mono font-semibold text-[#161915]">
                          {era.period} · {era.title}
                        </span>
                        <span className="font-mono tabular-nums text-[#525B51]">
                          {era.volumeMt.toLocaleString()} MT · {era.jobsCreated.toLocaleString()} jobs
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="w-full h-2 bg-[#ECEFE8] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3F6212] rounded-full transition-all duration-200"
                            style={{ width: `${volPct}%` }}
                          />
                        </div>
                        <div className="w-full h-2 bg-[#ECEFE8] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#161915] rounded-full transition-all duration-200"
                            style={{ width: `${jobPct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 6 Cols: Selected Era Detailed Summary */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-[#3F6212] mb-1">
                  Era {activeEra.period}
                </p>
                <h4 className="font-display text-2xl font-semibold text-[#161915] mb-2">
                  {activeEra.title}
                </h4>
                <p className="text-sm sm:text-base text-[#464E44] leading-relaxed">
                  {activeEra.summary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#E1E5DC]">
                <div>
                  <span className="text-[11px] text-[#525B51] block">Period Volume</span>
                  <span className="font-mono tabular-nums text-lg font-semibold text-[#161915]">
                    {activeEra.volumeMt.toLocaleString()} MT
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#525B51] block">Workforce Impact</span>
                  <span className="font-mono tabular-nums text-lg font-semibold text-[#3F6212]">
                    {activeEra.jobsCreated.toLocaleString()} jobs
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#525B51] block">Export Reach</span>
                  <span className="font-mono tabular-nums text-lg font-semibold text-[#161915]">
                    {activeEra.destinations} countries
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#161915] mb-2">
                  Key Operational &amp; Community Milestones ({activeEra.partnerFarmers})
                </p>
                <ul className="space-y-2 text-sm text-[#464E44]">
                  {activeEra.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#3F6212] mt-1 shrink-0">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
