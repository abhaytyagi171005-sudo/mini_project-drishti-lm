import React from 'react';
import StatusBadge from './StatusBadge';
import { ChevronRight, MapPin } from 'lucide-react';

export default function RuleCheckCard({ check, onClick, isActive = false }) {
  const status = (check.status || '').toUpperCase();

  const leftAccent =
    status === 'FAIL'
      ? 'border-l-4 border-l-rose-500'
      : status === 'REVIEW'
      ? 'border-l-4 border-l-amber-400'
      : status === 'PASS'
      ? 'border-l-4 border-l-emerald-500'
      : 'border-l-4 border-l-slate-300';

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border p-4 transition-all cursor-pointer group flex items-center justify-between ${leftAccent} ${
        isActive
          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/20'
          : 'border-slate-200 hover:border-blue-300 hover:shadow-sm'
      }`}
    >
      <div className="space-y-1.5 pr-4 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
            {check.rule_id}
          </span>
          <h4
            className={`text-sm font-bold truncate transition-colors ${
              isActive ? 'text-blue-900' : 'text-slate-900 group-hover:text-blue-800'
            }`}
          >
            {check.rule_name}
          </h4>
        </div>

        <p className="text-xs text-slate-500 line-clamp-1">
          <span className="font-semibold text-slate-700">Detected:</span>{' '}
          {check.detected_value || <span className="italic text-slate-400">Not detected on label</span>}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <StatusBadge status={check.status} size="sm" />
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
            isActive
              ? 'bg-blue-600 text-white'
              : 'bg-slate-50 group-hover:bg-blue-50 text-slate-400 group-hover:text-blue-600'
          }`}
          title="Locate declaration on label"
        >
          {isActive ? <MapPin className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </div>
      </div>
    </div>
  );
}