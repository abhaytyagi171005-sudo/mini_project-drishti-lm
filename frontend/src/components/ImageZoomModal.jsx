import React, { useEffect, useMemo } from 'react';
import { X, RotateCcw, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

const FIELD_LABELS = {
  manufacturer: 'Manufacturer',
  quantity: 'Net Quantity',
  mrp: 'MRP',
  dates: 'Dates',
  consumer_care: 'Consumer Care',
  country_of_origin: 'Country of Origin',
};

export default function ImageZoomModal({
  isOpen,
  onClose,
  imageSrc,
  imageMetadata,
  product,
  highlightedField,
  onBoxClick,
}) {
  const imgW = imageMetadata?.width || 900;
  const imgH = imageMetadata?.height || 900;

  const availableFields = useMemo(() => {
    const list = [];
    if (product) {
      ['manufacturer', 'quantity', 'mrp', 'dates', 'consumer_care'].forEach((key) => {
        const bbox = product[key]?.bbox;
        if (Array.isArray(bbox) && bbox.length === 4) {
          list.push({ field: key, bbox, value: product[key]?.value });
        }
      });
    }
    return list;
  }, [product]);

  const activeBox = availableFields.find((b) => b.field === highlightedField);

  // Arrow key navigation between chips
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (availableFields.length === 0) return;
        const idx = availableFields.findIndex((b) => b.field === highlightedField);
        let nextIdx = idx;
        if (e.key === 'ArrowRight') {
          nextIdx = idx < 0 ? 0 : (idx + 1) % availableFields.length;
        } else {
          nextIdx = idx < 0 ? 0 : (idx - 1 + availableFields.length) % availableFields.length;
        }
        if (onBoxClick) onBoxClick(availableFields[nextIdx].field);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, availableFields, highlightedField, onBoxClick]);

  const frac = useMemo(() => {
    if (!activeBox) return null;
    let [x1, y1, x2, y2] = activeBox.bbox;
    if (x2 > 1.01 || y2 > 1.01) {
      if (x2 > 100 || y2 > 100 || imgW > 200) {
        x1 = x1 / imgW; x2 = x2 / imgW;
        y1 = y1 / imgH; y2 = y2 / imgH;
      } else {
        x1 = x1 / 100; x2 = x2 / 100;
        y1 = y1 / 100; y2 = y2 / 100;
      }
    }
    x1 = Math.max(0, Math.min(1, x1));
    y1 = Math.max(0, Math.min(1, y1));
    x2 = Math.max(0, Math.min(1, x2));
    y2 = Math.max(0, Math.min(1, y2));
    const w = Math.max(0.02, x2 - x1);
    const h = Math.max(0.02, y2 - y1);
    return { x1, y1, w, h };
  }, [activeBox, imgW, imgH]);

  // Determine status color from product (fallback to amber)
  const status = (activeBox?.value?.status || product?.[highlightedField]?.status || 'REVIEW').toUpperCase();
  const pulseClass =
    status.includes('FAIL') || status.includes('VIOLATION')
      ? 'bbox-pulse-red'
      : status.includes('PASS')
      ? 'bbox-pulse-green'
      : 'bbox-pulse-amber';

  if (!isOpen || !imageSrc) return null;

  const pad = 0.35;
  const crop = frac
    ? {
        x: Math.max(0, frac.x1 - frac.w * pad),
        y: Math.max(0, frac.y1 - frac.h * pad),
        w: Math.min(1, frac.w * (1 + 2 * pad)),
        h: Math.min(1, frac.h * (1 + 2 * pad)),
      }
    : { x: 0, y: 0, w: 1, h: 1 };

  const boxInCrop = frac
    ? {
        left: ((frac.x1 - crop.x) / crop.w) * 100,
        top: ((frac.y1 - crop.y) / crop.h) * 100,
        width: (frac.w / crop.w) * 100,
        height: (frac.h / crop.h) * 100,
      }
    : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-20"
        aria-label="Close"
      >
        <X size={24} />
      </button>

      <div className="absolute top-4 left-4 text-white text-sm font-semibold z-20 flex items-center gap-3">
        <span>
          {highlightedField
            ? `Highlighting: ${FIELD_LABELS[highlightedField]}`
            : 'Click a chip below to locate a declaration'}
        </span>
        {activeBox && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBoxClick && onBoxClick(activeBox.field);
            }}
            className="flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-2.5 py-1 rounded-full border border-white/30"
          >
            <RotateCcw size={12} />
            Reset Zoom
          </button>
        )}
      </div>

      <div
        className="relative bg-slate-950 rounded-lg overflow-hidden shadow-2xl border border-white/10"
        style={{
          width: `min(85vw, ${(70 * crop.w * imgW) / (crop.h * imgH)}vh)`,
          aspectRatio: `${crop.w * imgW} / ${crop.h * imgH}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageSrc}
          alt="Package Label"
          className="absolute max-w-none select-none transition-all duration-500 ease-out"
          style={{
            width: `${(1 / crop.w) * 100}%`,
            height: `${(1 / crop.h) * 100}%`,
            left: `-${(crop.x / crop.w) * 100}%`,
            top: `-${(crop.y / crop.h) * 100}%`,
          }}
        />

        {boxInCrop && (
          <div
            className={`absolute border-4 bg-amber-400/15 pointer-events-none ${
              pulseClass === 'bbox-pulse-red'
                ? 'border-red-500'
                : pulseClass === 'bbox-pulse-green'
                ? 'border-emerald-500'
                : 'border-amber-400'
            } animate-pulse`}
            style={{
              left: `${boxInCrop.left}%`,
              top: `${boxInCrop.top}%`,
              width: `${boxInCrop.width}%`,
              height: `${boxInCrop.height}%`,
            }}
          />
        )}
      </div>

      {/* Evidence caption bar */}
      {activeBox && (
        <div
          className="mt-3 max-w-2xl w-full bg-slate-900/90 border border-white/15 rounded-lg px-4 py-2.5 text-white flex items-start gap-2.5 z-20 shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <FileText size={16} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-bold text-amber-300 uppercase tracking-wide text-[10px]">
              Extracted Evidence — {FIELD_LABELS[activeBox.field]}
            </div>
            <div className="font-mono text-white/95 mt-0.5 break-words">
              {activeBox.value || product?.[activeBox.field]?.value || product?.[activeBox.field]?.extracted || 'Value detected on label'}
            </div>
          </div>
        </div>
      )}

      {availableFields.length > 0 && (
        <div
          className="absolute bottom-5 flex items-center justify-center gap-2 max-w-3xl z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              const idx = availableFields.findIndex((b) => b.field === highlightedField);
              const prev = idx <= 0 ? availableFields.length - 1 : idx - 1;
              onBoxClick && onBoxClick(availableFields[prev].field);
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20"
            title="Previous declaration (Left Arrow)"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex flex-wrap justify-center gap-2">
            {availableFields.map(({ field }) => (
              <button
                key={field}
                onClick={() => onBoxClick && onBoxClick(field)}
                className={`px-4 py-2 rounded-full border text-sm font-bold transition-all ${
                  highlightedField === field
                    ? 'bg-amber-500 text-white border-amber-400 shadow-lg'
                    : 'bg-black/60 text-white border-white/30 hover:border-white'
                }`}
              >
                {FIELD_LABELS[field]}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              const idx = availableFields.findIndex((b) => b.field === highlightedField);
              const next = idx < 0 || idx === availableFields.length - 1 ? 0 : idx + 1;
              onBoxClick && onBoxClick(availableFields[next].field);
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20"
            title="Next declaration (Right Arrow)"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}