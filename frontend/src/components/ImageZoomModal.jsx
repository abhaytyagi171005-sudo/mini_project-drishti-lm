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

  // Normalize bbox in case backend sends 0..1 instead of pixels
  const normalizedBBox = useMemo(() => {
    if (!activeBox) return null;
    let [x1, y1, x2, y2] = activeBox.bbox;
    if (x2 <= 1 && y2 <= 1) {
      x1 *= imgW;
      x2 *= imgW;
      y1 *= imgH;
      y2 *= imgH;
    }
    return [x1, y1, x2, y2];
  }, [activeBox, imgW, imgH]);

  // Auto-zoom transform to center the active box
  const zoomTransform = useMemo(() => {
    if (!normalizedBBox) return { scale: 1, tx: 0, ty: 0 };

    const [x1, y1, x2, y2] = normalizedBBox;
    const boxW = Math.max(20, x2 - x1);
    const boxH = Math.max(20, y2 - y1);
    const cx = x1 + boxW / 2;
    const cy = y1 + boxH / 2;

    // Zoom so the box fills roughly 40% of the image dimension, clamped 2.2x–4.5x
    const scaleX = (imgW * 0.40) / boxW;
    const scaleY = (imgH * 0.40) / boxH;
    const scale = Math.min(4.5, Math.max(2.2, Math.min(scaleX, scaleY)));

    // Translate in un-scaled coordinates before scaling around center
    const tx = imgW / 2 - cx;
    const ty = imgH / 2 - cy;

    return { scale, tx, ty };
  }, [normalizedBBox, imgW, imgH]);

  if (!isOpen || !imageSrc) return null;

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
          width: `min(90vw, ${(80 * imgW) / imgH}vh)`,
          aspectRatio: `${imgW} / ${imgH}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Transformed layer */}
        <div
          className="w-full h-full transition-transform duration-500 ease-out"
          style={{
            transform: activeBox
              ? `scale(${zoomTransform.scale}) translate(${zoomTransform.tx}px, ${zoomTransform.ty}px)`
              : 'scale(1) translate(0px, 0px)',
          }}
        >
          <img
            src={imageSrc}
            alt="Package Label"
            className="absolute inset-0 w-full h-full object-fill select-none"
          />

          {/* Blinking active bounding box */}
          {normalizedBBox && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox={`0 0 ${imgW} ${imgH}`}
              preserveAspectRatio="none"
            >
              <rect
                x={normalizedBBox[0]}
                y={normalizedBBox[1]}
                width={Math.max(1, normalizedBBox[2] - normalizedBBox[0])}
                height={Math.max(1, normalizedBBox[3] - normalizedBBox[1])}
                className="bbox-pulse"
                fill="rgba(245, 158, 11, 0.18)"
                stroke="#f59e0b"
                strokeWidth={5}
                rx={4}
                ry={4}
              />
            </svg>
          )}
        </div>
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