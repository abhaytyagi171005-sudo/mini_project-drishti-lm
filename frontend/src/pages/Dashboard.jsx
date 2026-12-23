import React, { useState } from 'react';
import {
  PlusCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Package,
  Layers,
  FlaskConical,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { DEMO_PRODUCTS } from '../data/demoSamples';

export default function Dashboard({
  inspections = [],
  onNavigate,
  onSelectInspection,
  onStartDemoInspection,
}) {
  const [showSamples, setShowSamples] = useState(false);

  const totalCount = inspections.length;
  const compliantCount = inspections.filter((i) => i.status === 'COMPLIANT').length;
  const nonCompliantCount = inspections.filter((i) => i.status === 'NON_COMPLIANT').length;
  const reviewCount = inspections.filter((i) => i.status === 'NEEDS_REVIEW').length;
  const avgScore =
    totalCount > 0
      ? Math.round(inspections.reduce((acc, i) => acc + (i.score || 0), 0) / totalCount)
      : 0;

  const statCards = [
    {
      label: 'Total Inspections',
      value: totalCount,
      sub: `${avgScore}% avg score`,
      icon: Layers,
      accent: 'text-slate-800',
      bg: 'bg-white',
      border: 'border-slate-200',
      iconBg: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Compliant Packages',
      value: compliantCount,
      sub: totalCount ? `${Math.round((compliantCount / totalCount) * 100)}% rate` : '0% rate',
      icon: CheckCircle2,
      accent: 'text-emerald-700',
      bg: 'bg-emerald-50/40',
      border: 'border-emerald-200',
      iconBg: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Non-Compliant',
      value: nonCompliantCount,
      sub: 'Definite violations',
      icon: XCircle,
      accent: 'text-rose-700',
      bg: 'bg-rose-50/40',
      border: 'border-rose-200',
      iconBg: 'bg-rose-100 text-rose-700',
    },
    {
      label: 'Needs Review',
      value: reviewCount,
      sub: 'Officer check required',
      icon: AlertTriangle,
      accent: 'text-amber-700',
      bg: 'bg-amber-50/40',
      border: 'border-amber-200',
      iconBg: 'bg-amber-100 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0B2034] via-[#0F2942] to-[#163A5F] rounded-2xl p-6 sm:p-7 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-amber-400/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles size={12} />
              <span>Drishti-LM • Legal Metrology Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Packaged Commodity Compliance Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Deterministic verification of Legal Metrology (Packaged Commodities) Rules, 2011 with bounding-box evidence and statutory reports.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <button
              onClick={() => onNavigate('new-inspection')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-extrabold text-[#0F2942] bg-amber-400 hover:bg-amber-300 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle size={16} />
              <span>Start New Inspection</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`p-4 rounded-xl border ${stat.border} ${stat.bg} shadow-2xs flex flex-col justify-between`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 leading-tight">
                  {stat.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${stat.iconBg}`}>
                  <Icon size={16} />
                </div>
              </div>
              <div className="mt-3">
                <div className={`text-2xl sm:text-3xl font-black ${stat.accent}`}>
                  {stat.value}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  {stat.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Inspections Table (Primary Focus) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Recent Inspections
            </h3>
          </div>
          {inspections.length > 0 && (
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-bold text-blue-900 hover:underline inline-flex items-center gap-1"
            >
              <span>View All ({inspections.length})</span>
              <ChevronRight size={12} />
            </button>
          )}
        </div>

        {inspections.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
              <Package size={22} />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No inspections yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Upload a packaged commodity label image to begin automated compliance screening.
            </p>
            <button
              onClick={() => onNavigate('new-inspection')}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#0F2942] hover:bg-[#18395B] rounded-lg shadow-xs transition-colors"
            >
              <PlusCircle size={14} />
              <span>Start First Inspection</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 whitespace-nowrap">Inspection ID</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Score</th>
                  <th className="py-3 px-4 whitespace-nowrap">Date / Time</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {inspections.slice(0, 8).map((insp) => (
                  <tr
                    key={insp.inspection_id}
                    onClick={() => onSelectInspection(insp)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>{insp.inspection_id}</span>
                        {insp.is_demo && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                            DEMO
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">
                        {insp.product?.product_name || insp.product?.generic_name || 'Packaged Commodity'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                        {insp.product?.manufacturer?.name || 'Manufacturer Unverified'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 whitespace-nowrap">
                      {insp.category || insp.product?.category || 'General'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={insp.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-800">
                        {insp.score}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(insp.created_at || Date.now()).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-800 hover:text-blue-900 text-xs">
                        <span>Inspect</span>
                        <ArrowUpRight size={13} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Collapsible Instant Verification Samples (Demo) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          onClick={() => setShowSamples((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <FlaskConical size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Instant Verification Samples
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded">
                  1-Click Test Cases
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Run instant compliance checks on compliant and non-compliant sample packages without uploading a photo.
              </p>
            </div>
          </div>

          <span className="flex items-center gap-1 text-xs font-bold text-slate-600 shrink-0 ml-3">
            {showSamples ? 'Hide' : 'Show'}
            {showSamples ? <ChevronDown size={15} className="rotate-180 transition-transform" /> : <ChevronDown size={15} />}
          </span>
        </button>

        {showSamples && (
          <div className="p-5 border-t border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DEMO_PRODUCTS.map((prod) => {
                const isCompliant = prod.id === 'sample_compliant';
                return (
                  <div
                    key={prod.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-200 hover:shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                            {prod.category} Pack
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                            {prod.name}
                          </h4>
                        </div>
                        <StatusBadge status={prod.expected_status} size="sm" />
                      </div>

                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {prod.description}
                      </p>

                      <ul className="mt-3 space-y-1.5 text-[11px] text-slate-600">
                        {prod.highlights.slice(0, 3).map((hl, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                                isCompliant ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Expected: <strong className="text-slate-800 font-mono">{prod.score_estimate}</strong>
                      </span>
                      <button
                        onClick={() => onStartDemoInspection(prod.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-blue-900 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
                      >
                        <span>Run Test Inspection</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}