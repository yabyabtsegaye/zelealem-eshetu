import { Search, SlidersHorizontal, Check, Plus, Eye, X } from 'lucide-react';
import { CoffeeLot, ORIGIN_REGIONS, ProcessMethod } from '../data/coffeeLots';

interface LotExplorerProps {
  lots: CoffeeLot[];
  selectedRegionFilter: string;
  onRegionFilterChange: (region: string) => void;
  selectedProcessFilter: 'All' | ProcessMethod;
  onProcessFilterChange: (process: 'All' | ProcessMethod) => void;
  selectedGradeFilter: 'All' | 'Specialty (G1–G2)' | 'Commercial (G3–G4)';
  onGradeFilterChange: (grade: 'All' | 'Specialty (G1–G2)' | 'Commercial (G3–G4)') => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  sampleLotIds: string[];
  onToggleSampleLot: (lotId: string) => void;
  onInspectCupping: (lotId: string) => void;
  activeCuppingLotId: string;
}

export function LotExplorer({
  lots,
  selectedRegionFilter,
  onRegionFilterChange,
  selectedProcessFilter,
  onProcessFilterChange,
  selectedGradeFilter,
  onGradeFilterChange,
  searchQuery,
  onSearchQueryChange,
  sampleLotIds,
  onToggleSampleLot,
  onInspectCupping,
  activeCuppingLotId,
}: LotExplorerProps) {
  const processOptions: Array<'All' | ProcessMethod> = ['All', 'Washed', 'Natural', 'Anaerobic'];
  const gradeOptions: Array<'All' | 'Specialty (G1–G2)' | 'Commercial (G3–G4)'> = [
    'All',
    'Specialty (G1–G2)',
    'Commercial (G3–G4)',
  ];

  const resetFilters = () => {
    onRegionFilterChange('All');
    onProcessFilterChange('All');
    onGradeFilterChange('All');
    onSearchQueryChange('');
  };

  const hasActiveFilters =
    selectedRegionFilter !== 'All' ||
    selectedProcessFilter !== 'All' ||
    selectedGradeFilter !== 'All' ||
    searchQuery.trim().length > 0;

  return (
    <section id="lots" className="py-16 lg:py-20 border-b border-[#E1E5DC] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#3F6212] mb-2">
              03. Current Export Allocation
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161915]"
              style={{ textWrap: 'balance' }}
            >
              Traceable Harvest Lots
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#464E44] max-w-md leading-relaxed">
            Filter active Addis Ababa warehouse inventory by processing method, ECX grade tier, or
            region. Request 300g green samples directly for your cupping table.
          </p>
        </div>

        {/* Interactive Filter Toolbar */}
        <div className="bg-[#F7F8F5] border border-[#E1E5DC] rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Segmented Process Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-[#525B51] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Process:
              </span>
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
                role="group"
                aria-label="Filter by processing method"
              >
                {processOptions.map((proc) => {
                  const active = selectedProcessFilter === proc;
                  return (
                    <button
                      key={proc}
                      type="button"
                      onClick={() => onProcessFilterChange(proc)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#161915] shadow-xs'
                          : 'text-[#525B51] hover:text-[#161915]'
                      }`}
                    >
                      {proc}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Segmented Grade Tier Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-[#525B51]">Grade Tier:</span>
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEFE8] rounded-lg"
                role="group"
                aria-label="Filter by coffee grade"
              >
                {gradeOptions.map((tier) => {
                  const active = selectedGradeFilter === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => onGradeFilterChange(tier)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#161915] shadow-xs'
                          : 'text-[#525B51] hover:text-[#161915]'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E1E5DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Region Filter Select + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
              <label htmlFor="region-select" className="sr-only">
                Filter by Region
              </label>
              <select
                id="region-select"
                value={selectedRegionFilter}
                onChange={(e) => onRegionFilterChange(e.target.value)}
                className="px-3.5 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] sm:w-48 cursor-pointer"
              >
                <option value="All">All Regions (6)</option>
                {ORIGIN_REGIONS.map((region) => (
                  <option key={region.id} value={region.name}>
                    {region.name}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#6B746A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                  placeholder="Search lot code, woreda, or tasting note..."
                  aria-label="Search coffee lots"
                  className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] placeholder:text-[#788276] focus:outline-none focus:border-[#3F6212]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onSearchQueryChange('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B746A] hover:text-[#161915] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#525B51]">
              <span className="font-mono tabular-nums">
                Showing {lots.length} {lots.length === 1 ? 'lot' : 'lots'}
              </span>
              {sampleLotIds.length > 0 && (
                <a
                  href="#inquire"
                  className="font-semibold text-[#3F6212] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Dispatch {sampleLotIds.length} Sample{sampleLotIds.length === 1 ? '' : 's'} →
                </a>
              )}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-medium text-[#3F6212] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lot Cards Grid */}
        {lots.length === 0 ? (
          <div className="rounded-xl border border-[#E1E5DC] bg-[#F7F8F5] py-14 px-6 text-center">
            <p className="font-display text-xl font-medium text-[#161915] mb-2">
              No matching lots in current selection
            </p>
            <p className="text-sm text-[#525B51] max-w-md mx-auto mb-5">
              Adjust your process, grade, or region filter to view available green coffee allocations
              or request a custom forward blend.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-medium bg-[#161915] text-white rounded-md hover:bg-[#2A3127] transition-colors cursor-pointer"
            >
              Show All Harvest Lots
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {lots.map((lot) => {
              const isSampleAdded = sampleLotIds.includes(lot.id);
              const isInspecting = activeCuppingLotId === lot.id;

              return (
                <article
                  key={lot.id}
                  className={`flex flex-col justify-between rounded-xl border bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 ${
                    isInspecting
                      ? 'border-[#3F6212] ring-1 ring-[#3F6212]/20'
                      : 'border-[#E1E5DC] hover:border-[#C2CBB9]'
                  }`}
                >
                  <div>
                    {/* Quiet Unboxed Kicker Line (Zero-Pill Rule) */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#525B51] mb-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-mono tabular-nums text-[#3F6212] font-medium">
                          {lot.lotCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{lot.region}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lot.process}</span>
                      </div>
                      <span className="font-mono tabular-nums font-medium text-[#161915] shrink-0">
                        {lot.grade}
                      </span>
                    </div>

                    {/* Lot Title & Station */}
                    <h3 className="font-display text-xl font-semibold text-[#161915] leading-snug mb-1">
                      {lot.name}
                    </h3>
                    <p className="text-xs text-[#525B51] mb-4">
                      {lot.washingStation} · {lot.woreda}
                    </p>

                    {/* Custom Green Bean & Screen Visualization Strip */}
                    <div className="rounded-lg bg-[#F7F8F5] border border-[#E7EBE2] px-4 py-3 mb-4 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-[#525B51] block">SCA Cupping Score</span>
                        <span className="font-mono tabular-nums text-xl font-semibold text-[#161915]">
                          {lot.scaScore.toFixed(2)}
                        </span>
                      </div>
                      <div className="h-8 w-px bg-[#DDE3D7]" aria-hidden="true" />
                      <div>
                        <span className="text-[11px] text-[#525B51] block">Altitude</span>
                        <span className="font-mono tabular-nums text-sm font-medium text-[#161915]">
                          {lot.altitudeMasl}
                        </span>
                      </div>
                      <div className="h-8 w-px bg-[#DDE3D7]" aria-hidden="true" />
                      <div className="text-right">
                        <span className="text-[11px] text-[#525B51] block">
                          {lot.pricePerFeresulaEtb ? 'Price / Feresula' : 'FOB Djibouti'}
                        </span>
                        <span className="font-mono tabular-nums text-sm font-semibold text-[#3F6212]">
                          {lot.pricePerFeresulaEtb
                            ? `${lot.pricePerFeresulaEtb.toLocaleString()} ETB`
                            : `$${lot.fobPriceUsdLb.toFixed(2)}/lb`}
                        </span>
                      </div>
                    </div>

                    {/* Unboxed Cupping Notes */}
                    <p className="text-sm font-medium text-[#161915] mb-2">
                      {lot.coffeeType ? `${lot.coffeeType} · ` : ''}
                      {lot.tastingNotes.join(' · ')}
                    </p>
                    <p className="text-sm text-[#464E44] leading-relaxed mb-3">{lot.summary}</p>
                    {lot.supplierContact && (
                      <p className="text-xs font-mono text-[#3F6212] mb-4">
                        Supplier Contact: {lot.supplierContact}
                      </p>
                    )}
                  </div>

                  {/* Specs Footer & Action Controls */}
                  <div className="pt-4 border-t border-[#E1E5DC]">
                    <div className="flex items-center justify-between text-xs text-[#525B51] mb-4 font-mono tabular-nums">
                      <span>
                        {lot.bagsAvailable} × {lot.bagWeightKg}kg bags
                      </span>
                      <span>
                        Moist {lot.moisturePct} · Scr {lot.screenSize}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleSampleLot(lot.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSampleAdded
                            ? 'bg-[#ECFCCB] text-[#365314] border border-[#BEF264] hover:bg-[#D9F99D]'
                            : 'bg-[#161915] text-white hover:bg-[#2A3127]'
                        }`}
                      >
                        {isSampleAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>In Sample Box</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add 300g Sample</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspectCupping(lot.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-md border border-[#D7DDD1] text-[#161915] hover:bg-[#F7F8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#525B51]" aria-hidden="true" />
                        <span>Cup Lab</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
