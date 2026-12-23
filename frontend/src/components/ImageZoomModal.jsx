import React, { useEffect, useMemo } from 'react';
import { X, RotateCcw } from 'lucide-react';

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
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const imgW = imageMetadata?.width || 900;
  const imgH = imageMetadata?.height || 900;

  const availableFields = useMemo(() => {
    const list = [];
    if (product) {
      ['manufacturer', 'quantity', 'mrp', 'dates', 'consumer_care'].forEach((key) => {
        const bbox = product[key]?.bbox;
        if (Array.isArray(bbox) && bbox.length === 4) {
          list.push({ field: key, bbox });
        }
      });
    }
    return list;
  }, [product]);

  const activeBox = availableFields.find((b) => b.field === highlightedField);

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
          width: `min(85vw, ${(75 * crop.w * imgW) / (crop.h * imgH)}vh)`,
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
            className="absolute border-4 border-amber-400 bg-amber-400/15 animate-pulse pointer-events-none"
            style={{
              left: `${boxInCrop.left}%`,
              top: `${boxInCrop.top}%`,
              width: `${boxInCrop.width}%`,
              height: `${boxInCrop.height}%`,
            }}
          />
        )}
      </div>

      {availableFields.length > 0 && (
        <div
          className="absolute bottom-6 flex flex-wrap justify-center gap-2 max-w-3xl z-20"
          onClick={(e) => e.stopPropagation()}
        >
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
      )}
    </div>
  );
}