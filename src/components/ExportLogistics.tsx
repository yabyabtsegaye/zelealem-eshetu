import { useState, FormEvent } from 'react';
import { CheckCircle2, FileCheck2, Ship, Trash2 } from 'lucide-react';
import { CoffeeLot } from '../data/coffeeLots';

export interface SavedInquiry {
  reference: string;
  companyName: string;
  email: string;
  destinationPort: string;
  inquiryType: string;
  summary: string;
  submittedAt: string;
}

interface ExportLogisticsProps {
  lots: CoffeeLot[];
  sampleLots: CoffeeLot[];
  savedInquiries: SavedInquiry[];
  onSubmitInquiry: (inquiry: SavedInquiry) => void;
  onDeleteInquiry: (reference: string) => void;
}

type ContainerType = '20ft FCL' | '40ft FCL' | 'Air Micro-Lot';
type PackagingOption = '60kg Jute + GrainPro' | '30kg Vacuum Box' | '60kg Standard Jute';
type IncotermOption = 'FOB Djibouti' | 'CIF Destination' | 'FCA Modjo Dry Port';

export function ExportLogistics({
  lots,
  sampleLots,
  savedInquiries,
  onSubmitInquiry,
  onDeleteInquiry,
}: ExportLogisticsProps) {
  const [containerType, setContainerType] = useState<ContainerType>('20ft FCL');
  const [packaging, setPackaging] = useState<PackagingOption>('60kg Jute + GrainPro');
  const [incoterm, setIncoterm] = useState<IncotermOption>('FOB Djibouti');
  const [selectedLotId, setSelectedLotId] = useState<string>(lots[0]?.id ?? '');
  const [bagCount, setBagCount] = useState<number>(320);

  // Inquiry Form State
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [destinationPort, setDestinationPort] = useState('');
  const [inquiryType, setInquiryType] = useState('Spot Container Booking');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const chosenLot = lots.find((l) => l.id === selectedLotId) ?? lots[0];
  const bagWeightKg = packaging === '30kg Vacuum Box' ? 30 : 60;
  const totalNetKg = bagCount * bagWeightKg;
  const totalNetMt = totalNetKg / 1000;
  const totalLbs = totalNetKg * 2.20462;
  const packagingPremiumPerLb =
    packaging === '60kg Jute + GrainPro' ? 0.08 : packaging === '30kg Vacuum Box' ? 0.22 : 0;
  const incotermEstimateOffset =
    incoterm === 'CIF Destination' ? 0.19 : incoterm === 'FCA Modjo Dry Port' ? -0.09 : 0;

  const unitPriceUsdLb = Math.max(
    2.4,
    (chosenLot?.fobPriceUsdLb ?? 4.0) + packagingPremiumPerLb + incotermEstimateOffset
  );
  const estimatedCargoUsd = totalLbs * unitPriceUsdLb;

  const handleContainerChange = (mode: ContainerType) => {
    setContainerType(mode);
    if (mode === '20ft FCL') {
      setBagCount(packaging === '30kg Vacuum Box' ? 600 : 320);
    } else if (mode === '40ft FCL') {
      setBagCount(packaging === '30kg Vacuum Box' ? 760 : 420);
    } else {
      setBagCount(20);
    }
  };

  const handleApplyPlannerToForm = () => {
    setInquiryType(containerType === 'Air Micro-Lot' ? 'Air Micro-Lot Dispatch' : 'Spot Container Booking');
    setNotes(
      `Container Plan: ${containerType} · ${bagCount} bags (${totalNetMt.toFixed(2)} MT) of ${chosenLot.lotCode} (${chosenLot.name}) in ${packaging}, terms ${incoterm}.`
    );
    document.getElementById('inquire-company')?.focus();
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedCompany = companyName.trim();
    const trimmedEmail = email.trim();
    const trimmedPort = destinationPort.trim();

    if (trimmedCompany.length < 2) {
      setFormError('Please enter your company or roastery name.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setFormError('Please enter a valid business email address.');
      return;
    }
    if (trimmedPort.length < 2) {
      setFormError('Please specify your destination port or city.');
      return;
    }

    const reference = `ZE-${Math.floor(100000 + Math.random() * 900000)}`;
    const sampleNames =
      sampleLots.length > 0 ? `Samples: ${sampleLots.map((s) => s.lotCode).join(', ')}. ` : '';
    const summaryText = `${sampleNames}${notes.trim() || `${bagCount} bags (${totalNetMt.toFixed(2)} MT) ${incoterm}`}`;

    onSubmitInquiry({
      reference,
      companyName: trimmedCompany,
      email: trimmedEmail,
      destinationPort: trimmedPort,
      inquiryType,
      summary: summaryText,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    });

    setConfirmedRef(reference);
    setCompanyName('');
    setEmail('');
    setDestinationPort('');
    setNotes('');
  };

  return (
    <section id="logistics" className="py-16 lg:py-20 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#3F6212] mb-2">
              05. Freight Calculator &amp; Export Desk
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161915]"
              style={{ textWrap: 'balance' }}
            >
              Container Planning &amp; Direct Inquiry
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#464E44] max-w-md leading-relaxed">
            Configure full-container loads or air-freighted micro-lots, review export documentation,
            and send your allocation request to our Addis Ababa desk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 6 Cols: Interactive Container & FOB Freight Planner */}
          <div className="lg:col-span-6 bg-[#F7F8F5] border border-[#E1E5DC] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <Ship className="w-5 h-5 text-[#3F6212]" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#161915]">
                  Interactive Container &amp; Lot Configurator
                </h3>
              </div>

              {/* Container Selector */}
              <div className="mb-5">
                <span className="text-xs font-medium text-[#464E44] block mb-2">
                  Shipment Scale
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['20ft FCL', '40ft FCL', 'Air Micro-Lot'] as ContainerType[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleContainerChange(mode)}
                      className={`py-2.5 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        containerType === mode
                          ? 'bg-[#161915] text-white border-[#161915]'
                          : 'bg-white text-[#464E44] border-[#D7DDD1] hover:border-[#9AA698]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lot + Packaging + Incoterm Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label
                    htmlFor="planner-lot"
                    className="text-xs font-medium text-[#464E44] block mb-1.5"
                  >
                    Reference Lot
                  </label>
                  <select
                    id="planner-lot"
                    value={selectedLotId}
                    onChange={(e) => setSelectedLotId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] cursor-pointer"
                  >
                    {lots.map((lot) => (
                      <option key={lot.id} value={lot.id}>
                        {lot.lotCode} · {lot.region} (${lot.fobPriceUsdLb.toFixed(2)}/lb)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="planner-packaging"
                    className="text-xs font-medium text-[#464E44] block mb-1.5"
                  >
                    Hermetic Packaging
                  </label>
                  <select
                    id="planner-packaging"
                    value={packaging}
                    onChange={(e) => setPackaging(e.target.value as PackagingOption)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] cursor-pointer"
                  >
                    <option value="60kg Jute + GrainPro">60kg Jute + GrainPro</option>
                    <option value="30kg Vacuum Box">30kg Vacuum Box (Micro-Lot)</option>
                    <option value="60kg Standard Jute">60kg Standard Jute</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label
                    htmlFor="planner-incoterm"
                    className="text-xs font-medium text-[#464E44] block mb-1.5"
                  >
                    Delivery Terms (Incoterms 2020)
                  </label>
                  <select
                    id="planner-incoterm"
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value as IncotermOption)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] cursor-pointer"
                  >
                    <option value="FOB Djibouti">FOB Djibouti Port</option>
                    <option value="CIF Destination">CIF Destination Port</option>
                    <option value="FCA Modjo Dry Port">FCA Modjo Dry Port</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[#464E44] mb-1.5">
                    <label htmlFor="planner-bags">Bag Quantity</label>
                    <span className="font-mono tabular-nums text-[#161915]">
                      {bagCount} × {bagWeightKg}kg
                    </span>
                  </div>
                  <input
                    id="planner-bags"
                    type="range"
                    min={10}
                    max={containerType === '40ft FCL' ? 760 : containerType === '20ft FCL' ? 640 : 120}
                    step={10}
                    value={bagCount}
                    onChange={(e) => setBagCount(Number(e.target.value))}
                    className="w-full accent-[#3F6212] cursor-pointer mt-2"
                  />
                </div>
              </div>

              {/* Computed Cargo Summary Panel */}
              <div className="bg-white border border-[#D7DDD1] rounded-lg p-5 mb-6">
                <div className="grid grid-cols-3 gap-4 pb-4 border-b border-[#ECEFE8]">
                  <div>
                    <span className="text-[11px] text-[#525B51] block">Net Coffee Weight</span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-[#161915]">
                      {totalNetMt.toFixed(2)} MT
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#525B51] block">Indicative Unit</span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-[#161915]">
                      ${unitPriceUsdLb.toFixed(2)}/lb
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#525B51] block">Est. Contract Value</span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-[#3F6212]">
                      ${Math.round(estimatedCargoUsd).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-4">
                  <p className="text-xs font-medium text-[#161915] mb-2">
                    Included Ethiopian Export Documentation
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#464E44]">
                    <li className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#3F6212] shrink-0" aria-hidden="true" />
                      <span>ECX Quality &amp; Grade Certificate</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#3F6212] shrink-0" aria-hidden="true" />
                      <span>ICO Certificate of Origin</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#3F6212] shrink-0" aria-hidden="true" />
                      <span>Phytosanitary &amp; Fumigation</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#3F6212] shrink-0" aria-hidden="true" />
                      <span>Pre-Shipment Cupping Approval</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleApplyPlannerToForm}
              className="w-full py-3 px-4 text-sm font-semibold rounded-md border border-[#161915] text-[#161915] hover:bg-[#161915] hover:text-white transition-colors cursor-pointer"
            >
              Load Container Spec into Inquiry Form →
            </button>
          </div>

          {/* Right 6 Cols: Direct Buyer & Sample Inquiry Form */}
          <div id="inquire" className="lg:col-span-6 bg-white border border-[#E1E5DC] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#161915] mb-1">
                Submit Sample or Container Inquiry
              </h3>
              <p className="text-sm text-[#525B51] mb-6">
                Direct response from Zelealem Eshetu Export Desk in Addis Ababa within one business day.
              </p>

              {/* Sample Box Inline Summary */}
              {sampleLots.length > 0 && (
                <div className="mb-5 p-3.5 rounded-lg bg-[#F7F8F5] border border-[#DCE5D3] text-xs">
                  <span className="font-semibold text-[#365314] block mb-1">
                    Attached 300g Green Samples ({sampleLots.length}):
                  </span>
                  <span className="text-[#464E44] font-mono">
                    {sampleLots.map((s) => `${s.lotCode} (${s.name})`).join(' · ')}
                  </span>
                </div>
              )}

              {confirmedRef && (
                <div
                  role="status"
                  className="mb-6 p-4 rounded-lg bg-[#ECFCCB] border border-[#BEF264] text-[#1A2E05] flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#3F6212] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-sm">
                    <p className="font-semibold">
                      Export Request Logged — Reference{' '}
                      <span className="font-mono tabular-nums">{confirmedRef}</span>
                    </p>
                    <p className="text-xs text-[#365314] mt-1">
                      Our quality &amp; logistics team will send pre-shipment offer sheets and DHL
                      dispatch details to your inbox.
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="inquire-company"
                      className="text-xs font-medium text-[#464E44] block mb-1.5"
                    >
                      Roastery / Importer Name *
                    </label>
                    <input
                      id="inquire-company"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Nordkapp Coffee Roasters"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] placeholder:text-[#8A9488] focus:outline-none focus:border-[#3F6212]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquire-email"
                      className="text-xs font-medium text-[#464E44] block mb-1.5"
                    >
                      Buyer Email *
                    </label>
                    <input
                      id="inquire-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="greenbuying@roastery.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] placeholder:text-[#8A9488] focus:outline-none focus:border-[#3F6212]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="inquire-port"
                      className="text-xs font-medium text-[#464E44] block mb-1.5"
                    >
                      Destination Port / City *
                    </label>
                    <input
                      id="inquire-port"
                      type="text"
                      required
                      value={destinationPort}
                      onChange={(e) => setDestinationPort(e.target.value)}
                      placeholder="e.g. Hamburg, Rotterdam, Oakland"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] placeholder:text-[#8A9488] focus:outline-none focus:border-[#3F6212]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquire-type"
                      className="text-xs font-medium text-[#464E44] block mb-1.5"
                    >
                      Allocation Type
                    </label>
                    <select
                      id="inquire-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] focus:outline-none focus:border-[#3F6212] cursor-pointer"
                    >
                      <option value="Green Sample Dispatch (300g)">
                        Green Sample Dispatch (300g)
                      </option>
                      <option value="Spot Container Booking">Spot Container Booking</option>
                      <option value="Forward New-Crop Contract">Forward New-Crop Contract</option>
                      <option value="Air Micro-Lot Dispatch">Air Micro-Lot Dispatch</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inquire-notes"
                    className="text-xs font-medium text-[#464E44] block mb-1.5"
                  >
                    Contract Notes, Target Moisture, or Courier Address
                  </label>
                  <textarea
                    id="inquire-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specify preferred harvest lots, DHL account for green samples, or target shipment month..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D7DDD1] rounded-md text-[#161915] placeholder:text-[#8A9488] focus:outline-none focus:border-[#3F6212]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 text-sm font-semibold bg-[#3F6212] text-white rounded-md hover:bg-[#365314] transition-colors cursor-pointer"
                >
                  Request Official FOB Offer &amp; Samples
                </button>
              </form>
            </div>

            {/* Saved Inquiries Ledger (Local Persistence) */}
            {savedInquiries.length > 0 && (
              <div className="mt-6 pt-5 border-t border-[#E1E5DC]">
                <p className="text-xs font-medium text-[#525B51] mb-2.5">
                  Recent Saved Requests ({savedInquiries.length})
                </p>
                <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {savedInquiries.map((req) => (
                    <li
                      key={req.reference}
                      className="flex items-start justify-between gap-3 text-xs bg-[#F7F8F5] border border-[#E1E5DC] rounded-md p-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-medium text-[#161915]">
                          <span className="font-mono tabular-nums text-[#3F6212]">
                            {req.reference}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{req.companyName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#525B51]">{req.destinationPort}</span>
                        </div>
                        <p className="text-[#525B51] truncate mt-0.5">{req.summary}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove saved request ${req.reference}`}
                        onClick={() => onDeleteInquiry(req.reference)}
                        className="text-[#788276] hover:text-red-700 p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
