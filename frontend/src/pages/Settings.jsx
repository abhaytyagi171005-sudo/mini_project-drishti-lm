import React from 'react';
import {
  Cpu,
  Shield,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Database,
  Layers,
} from 'lucide-react';

export default function Settings({ systemConfig }) {
  const rules = [
    {
      id: 'LM-001',
      title: 'Manufacturer / Packer / Importer Details',
      section: 'Rule 6(1)(a) — Legal Metrology (Packaged Commodities) Rules',
      desc: 'Mandatory declaration of complete name and registered/operational address of the manufacturer, packer, or importer.',
      applicability: 'All packaged commodities',
    },
    {
      id: 'LM-002',
      title: 'Country of Origin Declaration',
      section: 'Rule 6(1)(aa) — Mandatory Country of Origin / Import Declarations',
      desc: 'Mandatory declaration of country of origin for imported goods or clear domestic manufacturing indication.',
      applicability: 'Mandatory for imports; conditional for domestic goods',
    },
    {
      id: 'LM-003',
      title: 'Generic / Common Commodity Name',
      section: 'Rule 6(1)(b) — Generic Identity Requirement',
      desc: 'Common or generic name of the commodity must be declared distinctly on the principal display panel (separate from brand name).',
      applicability: 'All packaged commodities',
    },
    {
      id: 'LM-004',
      title: 'Net Quantity Declaration in SI Units',
      section: 'Rule 6(1)(c) — Standard Units of Weight/Measure',
      desc: 'Net quantity in standard SI units (g, kg, ml, L, N). Must not use non-standard units.',
      applicability: 'All packaged commodities',
    },
    {
      id: 'LM-005',
      title: 'Date of Manufacture or Pre-Packing',
      section: 'Rule 6(1)(d) — Manufacturing / Packing Timeline',
      desc: 'Month and year of manufacture or pre-packing must be explicitly declared.',
      applicability: 'All packaged commodities',
    },
    {
      id: 'LM-006',
      title: 'Best Before / Use By / Expiry Date',
      section: 'Rule 6(1)(e) — Perishable Commodity Expiry Regulation',
      desc: 'Statutory expiry period or best before date for food, cosmetics, pharmaceuticals, and perishable items.',
      applicability: 'Perishable & ingestible commodities (Food, Pharma, Cosmetics)',
    },
    {
      id: 'LM-007',
      title: 'Maximum Retail Price (MRP in INR)',
      section: 'Rule 6(1)(f) — Maximum Retail Price Regulation',
      desc: 'Conspicuous declaration of Maximum Retail Price (MRP) in Indian Rupees (₹).',
      applicability: 'All retail packaged commodities',
    },
    {
      id: 'LM-008',
      title: 'MRP Tax-Inclusive Indication',
      section: 'Rule 6(1)(f) — Tax Inclusivity Requirement',
      desc: "Requirement that MRP is accompanied by 'Inclusive of all taxes' or equivalent statutory wording.",
      applicability: 'All commodities where MRP is declared',
    },
    {
      id: 'LM-009',
      title: 'Consumer Care Helpline & Redressal',
      section: 'Rule 6(1)(g) — Grievance Redressal Mechanism',
      desc: 'Name, address, telephone number, and email address of the consumer redressal cell / officer.',
      applicability: 'All packaged commodities',
    },
  ];

  const pipelineSteps = [
    'Image Capture',
    'Gemini Vision Extraction',
    'Structured Pydantic Model',
    'Deterministic Rule Engine',
    'Legal Determination',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0B2034] via-[#0F2942] to-[#163A5F] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-amber-400/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
              <Shield size={13} /> Drishti-LM • Configuration & Statutory Reference
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              System Settings &amp; Rule Definitions
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Legal Metrology (Packaged Commodities) Rules, 2011 — deterministic compliance engine rules (LM-001 to LM-009).
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-2 rounded-xl">
            <span className={`w-2 h-2 rounded-full ${systemConfig?.ai_service_configured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-xs font-bold">
              {systemConfig?.ai_service_configured ? 'Gemini Vision Live' : 'Rule Engine Demo'}
            </span>
          </div>
        </div>
      </div>

      {/* Architecture Principle */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-900 flex items-center justify-center">
              <Cpu size={15} />
            </div>
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">
              System Architecture Principle
            </h2>
          </div>
          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
            AI Extract ≠ Legal Decision
          </span>
        </div>

        <div className="p-5">
          <div className="p-4 bg-[#0B2034] text-slate-100 rounded-xl font-mono text-xs leading-relaxed border border-slate-800 space-y-3">
            <div>
              <span className="text-amber-400 font-black">PRINCIPLE:</span>{' '}
              <span className="text-slate-200">
                AI EXTRACTS AND INTERPRETS. DETERMINISTIC RULES MAKE COMPLIANCE DECISIONS.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-[11px]">
              {pipelineSteps.map((step, idx) => (
                <React.Fragment key={step}>
                  <span className="px-2 py-1 rounded bg-white/10 border border-white/10 text-amber-200 font-semibold">
                    {step}
                  </span>
                  {idx < pipelineSteps.length - 1 && (
                    <ArrowRight size={13} className="text-slate-400 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Configured Rules Catalog */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <BookOpen size={15} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Configured Statutory Compliance Rules
              </h3>
              <p className="text-[11px] text-slate-500">
                Derived from Legal Metrology (Packaged Commodities) Rules, 2011 and statutory amendments.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-900 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded shrink-0">
            {rules.length} Rules Active
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {rules.map((r, idx) => (
            <div
              key={r.id}
              className="p-4 sm:px-5 hover:bg-slate-50/70 transition-colors border-l-4 border-l-transparent hover:border-l-amber-400"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-black text-[#0F2942] bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md">
                    {r.id}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{r.title}</h4>
                </div>
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full self-start sm:self-auto">
                  {r.applicability}
                </span>
              </div>

              <div className="text-[11px] font-mono font-semibold text-blue-800 mt-1.5">
                {r.section}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Runtime Diagnostics */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Database size={15} />
          </div>
          <h3 className="text-sm font-bold text-slate-900">
            Engine Runtime Diagnostics
          </h3>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              AI Service Status
            </span>
            <strong
              className={`flex items-center gap-1.5 mt-1 text-xs ${
                systemConfig?.ai_service_configured ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {systemConfig?.ai_service_configured ? (
                <>
                  <CheckCircle2 size={14} /> Configured (Gemini Active)
                </>
              ) : (
                <>
                  <AlertCircle size={14} /> Demo Mode (No API Key)
                </>
              )}
            </strong>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Active Vision Model
            </span>
            <strong className="text-slate-800 block mt-1 font-mono text-xs">
              {systemConfig?.model || 'gemini-2.5-flash'}
            </strong>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Storage Engine
            </span>
            <strong className="text-slate-800 block mt-1 text-xs">
              Local JSON / Memory Abstraction
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}