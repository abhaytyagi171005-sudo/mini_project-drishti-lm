import React from 'react';
import { ChevronRight, FileSearch, MapPin } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function CheckCard({ check, onClick, isActive = false }) {
  const norm = (check.status || '').toUpperCase();

  // Left accent bar color by status
  const leftAccent =
    norm === 'FAIL'
      ? 'border-l-4 border-l-rose-500'
      : norm === 'REVIEW'
      ? 'border-l-4 border-l-amber-400'
      : norm === 'PASS'
      ? 'border-l-4 border-l-emerald-500'
      : 'border-l-4 border-l-slate-300';

  // Background tint by status when not active
  const statusTint =
    norm === 'FAIL'
      ? 'border-rose-200 bg-rose-50/20 hover:border-rose-300'
      : norm === 'REVIEW'
      ? 'border-amber-200 bg-amber-50/20 hover:border-amber-300'
      : norm === 'PASS'
      ? 'border-slate-200 hover:border-emerald-300'
      : 'border-slate-200 bg-slate-50/50';

  return (
    <div
      onClick={onClick}
      className={`group relative p-4 rounded-xl border bg-white shadow-2xs transition-all duration-200 hover:shadow-md cursor-pointer ${leftAccent} ${
        isActive
          ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/30 shadow-md'
          : statusTint
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span
              className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-slate-600 bg-slate-100 border-slate-200'
              }`}
            >
              {check.rule_id}
            </span>
            <h4
              className={`text-sm font-bold truncate ${
                isActive ? 'text-blue-900' : 'text-slate-900'
              }`}
            >
              {check.rule_name}
            </h4>
          </div>

          {/* Detected Value Preview */}
          <div className="text-xs text-slate-600 mt-1.5 flex items-baseline gap-1.5">
            <span className="font-semibold text-slate-500">Detected:</span>
            <span className="font-mono text-slate-800 font-medium truncate max-w-md">
              {check.detected_value || (
                <span className="text-slate-400 italic">Not detected on label</span>
              )}
            </span>
          </div>

          {/* Reason Summary */}
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">
            {check.reason}
          </p>
        </div>

        {/* Status Badge & Action */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <StatusBadge status={check.status} size="sm" />
          <span
            className={`inline-flex items-center text-xs font-semibold transition-colors ${
              isActive
                ? 'text-blue-900'
                : 'text-blue-800 group-hover:text-blue-900'
            }`}
          >
            {isActive ? (
              <>
                <MapPin size={13} className="mr-1 text-blue-600" />
                Highlighted
              </>
            ) : (
              <>
                <FileSearch size={13} className="mr-1" />
                Inspect
                <ChevronRight
                  size={13}
                  className="ml-0.5 transition-transform group-hover:translate-x-0.5"
                />
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}