import React, { useState } from 'react';
import { Image as ImageIcon, Trash2, RefreshCw, CheckCircle2, Maximize2 } from 'lucide-react';
import ImageZoomModal from './ImageZoomModal';

const FIELD_LABELS = {
  manufacturer: 'Manufacturer',
  quantity: 'Net Quantity',
  mrp: 'MRP',
  dates: 'Dates',
  consumer_care: 'Consumer Care',
  country_of_origin: 'Country of Origin',
};

export default function ImagePreviewCard({
  imageSrc,
  fileInfo,
  imageMetadata,
  product,
  highlightedField,
  onBoxClick,
  onRemove,
  onReplace,
}) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  if (!imageSrc) return null;

  const quality = imageMetadata?.quality_label || 'GOOD';
  const textVis = imageMetadata?.text_visibility || 'CLEAR';
  const imgW = imageMetadata?.width || 900;
  const imgH = imageMetadata?.height || 900;

  const availableFields = [];
  if (product) {
    ['manufacturer', 'quantity', 'mrp', 'dates', 'consumer_care'].forEach((key) => {
      const bbox = product[key]?.bbox;
      if (Array.isArray(bbox) && bbox.length === 4) {
        availableFields.push({ field: key, bbox });
      }
    });
  }
  const hasBoxes = availableFields.length > 0;
  const activeBox = availableFields.find((b) => b.field === highlightedField);

  // Normalize bbox to 0..1 fractions
  const frac = (() => {
    if (!activeBox) return null;
    let [x1, y1, x2, y2] = activeBox.bbox;
    if (x2 > 1.01 || y2 > 1.01) {
      if (x2 > 100 || y2 > 100 || imgW > 200) {
        x1 /= imgW; x2 /= imgW;
        y1 /= imgH; y2 /= imgH;
      } else {
        x1 /= 100; x2 /= 100;
        y1 /= 100; y2 /= 100;
      }
    }
    x1 = Math.max(0, Math.min(1, x1));
    y1 = Math.max(0, Math.min(1, y1));
    x2 = Math.max(0, Math.min(1, x2));
    y2 = Math.max(0, Math.min(1, y2));
    const w = Math.max(0.02, x2 - x1);
    const h = Math.max(0.02, y2 - y1);
    return { x1, y1, w, h };
  })();

  // Crop with generous padding around the declaration
  const pad = 0.45;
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
    <>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <ImageIcon size={15} className="text-blue-800" />
            <span>Uploaded Package Image</span>
          </div>
          <div className="flex items-center gap-2">
            {onReplace && (
              <button
                onClick={onReplace}
                className="text-xs font-semibold text-slate-600 hover:text-blue-800 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200/60 transition-colors"
              >
                <RefreshCw size={12} />
                Replace
              </button>
            )}
            {onRemove && (
              <button
                onClick={onRemove}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 px-2 py-1 rounded hover:bg-rose-50 transition-colors"
              >
                <Trash2 size={12} />
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Body: vertical layout so image + chips are full width and clearly visible */}
        <div className="p-4 space-y-3">
          {/* Auto-cropped image viewport */}
          <div
            className="relative w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-200"
            style={{
              aspectRatio: `${crop.w * imgW} / ${crop.h * imgH}`,
              maxHeight: '440px',
            }}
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

            {/* Blinking highlight around the declaration */}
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

            {/* Fullscreen button */}
            <button
              onClick={() => setIsZoomOpen(true)}
              className="absolute top-2 right-2 bg-black/75 hover:bg-black text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 z-10 cursor-zoom-in border border-white/15"
            >
              <Maximize2 size={12} />
              Fullscreen Zoom
            </button>

            {/* Reset crop button when active */}
            {highlightedField && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBoxClick && onBoxClick(highlightedField);
                }}
                className="absolute top-2 left-2 bg-black/75 hover:bg-black text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg z-10 border border-white/15"
              >
                Show Full Image
              </button>
            )}
          </div>

          {/* Helper text */}
          {hasBoxes && (
            <div className="text-[11px] text-slate-500 text-center font-medium">
              {highlightedField
                ? `Auto-zoomed on: ${FIELD_LABELS[highlightedField]} — click chip again to reset`
                : 'Click a declaration chip below to auto-zoom & highlight'}
            </div>
          )}

          {/* Field chips — always visible right under the image */}
          {hasBoxes && (
            <div className="flex flex-wrap gap-2">
              {availableFields.map(({ field }) => (
                <button
                  key={field}
                  onClick={() => onBoxClick && onBoxClick(field)}
                  className={`px-3 py-1.5 rounded-full border text-xs font-bold transition-all ${
                    highlightedField === field
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40'
                  }`}
                >
                  {FIELD_LABELS[field]}
                </button>
              ))}
            </div>
          )}

          {/* Metadata row */}
          <div className="grid grid-cols-3 gap-2 text-xs border-t border-slate-100 pt-3">
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Quality</span>
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                <CheckCircle2 size={12} /> {quality}
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Visibility</span>
              <span className="text-xs font-bold text-blue-800 flex items-center gap-1 mt-0.5">
                <CheckCircle2 size={12} /> {textVis}
              </span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Size</span>
              <span className="font-mono text-[11px] font-semibold text-slate-700 block mt-0.5">
                {imgW} × {imgH}px
              </span>
            </div>
          </div>
        </div>
      </div>

      <ImageZoomModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        imageSrc={imageSrc}
        imageMetadata={imageMetadata}
        product={product}
        highlightedField={highlightedField}
        onBoxClick={onBoxClick}
      />
    </>
  );
}