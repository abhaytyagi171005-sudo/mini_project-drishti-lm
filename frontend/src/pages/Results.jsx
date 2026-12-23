import React, { useState } from 'react';
import {
  FileText,
  PlusCircle,
  ShieldCheck,
  ShieldAlert,
  Printer,
  Info,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Layers,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import CheckCard from '../components/CheckCard';
import CheckDetailModal from '../components/CheckDetailModal';
import ScoreMeter from '../components/ScoreMeter';
import ExtractedInfoTable from '../components/ExtractedInfoTable';
import ImagePreviewCard from '../components/ImagePreviewCard';

const RULE_FIELD_MAP = {
  LM_001: 'manufacturer',
  LM_002: 'country_of_origin',
  LM_003: null,
  LM_004: 'quantity',
  LM_005: 'dates',
  LM_006: 'dates',
  LM_007: 'mrp',
  LM_008: 'consumer_care',
  LM_009: 'consumer_care',
};

function resolveFieldFromRule(check) {
  if (!check) return null;
  const normalized = (check.rule_id || '').replace('-', '_');
  if (RULE_FIELD_MAP[normalized]) return RULE_FIELD_MAP[normalized];
  const f = (check.field || '').toLowerCase();
  if (f.includes('manufacturer') || f.includes('packer') || f.includes('importer')) return 'manufacturer';
  if (f.includes('quantity')) return 'quantity';
  if (f.includes('mrp') || f.includes('price')) return 'mrp';
  if (f.includes('date') || f.includes('best_before') || f.includes('packing')) return 'dates';
  if (f.includes('consumer')) return 'consumer_care';
  if (f.includes('origin')) return 'country_of_origin';
  return null;
}

const FIELD_LABELS = {
  manufacturer: 'Manufacturer',
  quantity: 'Net Quantity',
  mrp: 'MRP',
  dates: 'Dates',
  consumer_care: 'Consumer Care',
  country_of_origin: 'Country of Origin',
};

export default function Results({
  inspection,
  onNewInspection,
  onViewReport,
  onPrint,
}) {
  const [activeView, setActiveView] = useState('checks');
  const [selectedCheck, setSelectedCheck] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [highlightedField, setHighlightedField] = useState(null);

  if (!inspection) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
        <div className="text-slate-400 mb-2">No active inspection selected.</div>
        <button
          onClick={onNewInspection}
          className="px-4 py-2 text-xs font-bold text-white bg-[#0F2942] rounded-lg"
        >
          Start New Inspection
        </button>
      </div>
    );
  }

  const {
    inspection_id,
    status,
    score = 0,
    category = 'Food',
    product = {},
    checks = [],
    summary = {},
    image_metadata,
    created_at,
    is_demo,
  } = inspection;

  const handleOpenCheckModal = (chk) => {
    setSelectedCheck(chk);
    setIsModalOpen(true);
    const field = resolveFieldFromRule(chk);
    if (field) setHighlightedField(field);
  };

  const handleCloseModal = () => {
    setSelectedCheck(null);
    setIsModalOpen(false);
    // Keep highlightedField active so the officer can still see the box on the label
  };

  const handleBoxClick = (field) => {
    setHighlightedField((prev) => (prev === field ? null : field));
  };

  const fallbackImage =
    product.image_url ||
    (is_demo
      ? product.product_name?.includes('Butter')
        ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="%230F2942"/><text x="50" y="80" fill="%23FFF" font-size="28">ROYAL TREATS</text><text x="50" y="130" fill="%23FFF" font-size="20">Butter Delight Biscuits</text><text x="50" y="200" fill="%23FCD34D" font-size="16">Net Wt: 200g | MRP: Rs. 80.00</text><text x="50" y="250" fill="%23FFF" font-size="14">Mfg: 07/2026 | Best Before: 6 mos</text><text x="50" y="300" fill="%23CBD5E1" font-size="12">ABC Foods, Hyderabad - 500076</text></svg>'
        : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="%237F1D1D"/><text x="50" y="80" fill="%23FFF" font-size="28">CRUNCHY BITES</text><text x="50" y="130" fill="%23FECACA" font-size="18">Price: Rs. 120 | Net: 500g</text><text x="50" y="200" fill="%23FCA5A5" font-size="14">[MISSING ADDRESS, MFG DATE &amp; CARE]</text></svg>'
      : '/package_placeholder.png');

  const passCount = summary.pass_count ?? summary.pass ?? 0;
  const failCount = summary.fail_count ?? summary.fail ?? 0;
  const reviewCount = summary.review_count ?? summary.review ?? 0;
  const naCount = summary.na_count ?? summary.na ?? 0;

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner: Product ID & Overall Status */}
      <div className="bg-gradient-to-r from-[#0B2034] via-[#0F2942] to-[#163A5F] rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-amber-400/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-md">
                {inspection_id}
              </span>
              <span className="text-xs font-semibold text-slate-200 bg-white/10 border border-white/15 px-2 py-1 rounded-md">
                {category || product.category || 'General Commodity'}
              </span>
              {is_demo && (
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-400 px-2 py-0.5 rounded">
                  Demo Sample
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-2">
              {product.product_name || product.generic_name || 'Packaged Commodity'}
            </h1>
            <div className="text-xs text-slate-300 mt-1 flex items-center gap-2 flex-wrap">
              <span>
                Manufacturer: <strong className="text-white">{product.manufacturer?.name || 'Unverified'}</strong>
              </span>
              <span>•</span>
              <span className="font-mono text-slate-300">
                {new Date(created_at || Date.now()).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 p-2 rounded-xl backdrop-blur-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 pl-1.5">
                Determination:
              </span>
              <StatusBadge status={status} size="lg" />
            </div>

            <button
              onClick={onViewReport}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-xl transition-colors"
            >
              <FileText size={15} className="text-amber-300" />
              <span>Full Report</span>
            </button>

            <button
              onClick={onNewInspection}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-extrabold text-[#0F2942] bg-amber-400 hover:bg-amber-300 rounded-xl shadow-xs transition-colors"
            >
              <PlusCircle size={15} />
              <span>+ New Inspection</span>
            </button>
          </div>
        </div>
      </div>

      {/* Score Meter and Summary Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ScoreMeter score={score} status={status} />
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">PASS</span>
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-2">
              {passCount}
            </div>
            <div className="text-[10px] text-emerald-700/80 mt-1 font-medium">Rules Verified</div>
          </div>

          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-800">FAIL</span>
              <XCircle size={16} className="text-rose-600" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-rose-700 mt-2">
              {failCount}
            </div>
            <div className="text-[10px] text-rose-700/80 mt-1 font-medium">Definite Violations</div>
          </div>

          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">REVIEW</span>
              <AlertTriangle size={16} className="text-amber-600" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-700 mt-2">
              {reviewCount}
            </div>
            <div className="text-[10px] text-amber-700/80 mt-1 font-medium">Needs Officer Check</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">N/A</span>
              <Layers size={16} className="text-slate-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-700 mt-2">
              {naCount}
            </div>
            <div className="text-[10px] text-slate-500 mt-1 font-medium">Not Applicable</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs + Active Highlight Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('checks')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeView === 'checks'
                ? 'bg-[#0F2942] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            Compliance Checks ({checks.length})
          </button>

          <button
            onClick={() => setActiveView('extracted')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeView === 'extracted'
                ? 'bg-[#0F2942] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            Extracted Product Information
          </button>
        </div>

        {highlightedField && (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-full text-xs font-bold text-amber-900">
            <MapPin size={13} className="text-amber-600" />
            <span>Highlighting: {FIELD_LABELS[highlightedField] || highlightedField}</span>
            <button
              onClick={() => setHighlightedField(null)}
              className="ml-1 inline-flex items-center gap-1 text-[11px] text-amber-800 hover:text-amber-950 underline"
            >
              <RotateCcw size={11} />
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Tab 1: Compliance Checks */}
      {activeView === 'checks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Image Preview with bbox overlay */}
          <div className="lg:col-span-4 space-y-4">
            <ImagePreviewCard
              imageSrc={fallbackImage}
              fileInfo={{ name: 'uploaded_label.jpg' }}
              imageMetadata={image_metadata}
              product={product}
              highlightedField={highlightedField}
              onBoxClick={handleBoxClick}
            />
          </div>

          {/* Right Column: Compliance Checks */}
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Statutory Legal Metrology Checks (LM-001 — LM-009)
              </h3>
              <span className="text-xs text-slate-500 hidden sm:inline">
                Click any check to highlight the declaration &amp; view evidence
              </span>
            </div>

            <div className="space-y-3">
              {checks.map((chk) => {
                const mappedField = resolveFieldFromRule(chk);
                const isActive = mappedField && mappedField === highlightedField;
                return (
                  <CheckCard
                    key={chk.rule_id}
                    check={chk}
                    isActive={isActive}
                    onClick={() => handleOpenCheckModal(chk)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Extracted Info */}
      {activeView === 'extracted' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Extracted Package Declarations</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Structured representation of declarations identified by AI on visible label surfaces.
            </p>
          </div>
          <ExtractedInfoTable product={product} />
        </div>
      )}

      {/* Disclaimer */}
      <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Legal Disclaimer:</strong> Prototype screening result. Final regulatory determination should be verified by an authorized Legal Metrology officer.
        </p>
      </div>

      <CheckDetailModal
        check={selectedCheck}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}