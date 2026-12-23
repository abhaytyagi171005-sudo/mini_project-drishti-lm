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

        {/* Body */}
        <div className="p-4 space-y-3">
          {/* Full package image with blinking box on active declaration */}
                    <div
            className="relative w-full max-w-sm mx-auto bg-slate-950 rounded-lg overflow-hidden border border-slate-200 cursor-pointer"
            style={{
              aspectRatio: `${imgW} / ${imgH}`,
              maxHeight: '280px',
            }}
            onClick={() => setIsZoomOpen(true)}
            title="Click to open fullscreen auto-zoom inspector"
          >
            <img
              src={imageSrc}
              alt="Package Label"
              className="absolute inset-0 w-full h-full object-fill select-none"
            />

            {/* Blinking active declaration box */}
            {activeBox && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox={`0 0 ${imgW} ${imgH}`}
                preserveAspectRatio="none"
              >
                <rect
                  x={activeBox.bbox[0]}
                  y={activeBox.bbox[1]}
                  width={Math.max(1, activeBox.bbox[2] - activeBox.bbox[0])}
                  height={Math.max(1, activeBox.bbox[3] - activeBox.bbox[1])}
                  className="bbox-pulse"
                  fill="rgba(245, 158, 11, 0.18)"
                  stroke="#f59e0b"
                  strokeWidth={4}
                  rx={4}
                  ry={4}
                />
              </svg>
            )}

            {/* Fullscreen button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(true);
              }}
              className="absolute top-2 right-2 bg-black/75 hover:bg-black text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 z-10 cursor-zoom-in border border-white/15"
            >
              <Maximize2 size={12} />
              Fullscreen Zoom
            </button>
          </div>

          {/* Helper text */}
          {hasBoxes && (
            <div className="text-[11px] text-slate-500 text-center font-medium">
              {highlightedField
                ? `Highlighting: ${FIELD_LABELS[highlightedField]} — click image for auto-zoom`
                : 'Click a chip below or a statutory rule to highlight on label'}
            </div>
          )}

          {/* Field chips */}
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