import React, { useState, useMemo } from 'react';
import { Image as ImageIcon, Trash2, RefreshCw, CheckCircle2, ZoomIn, Maximize2 } from 'lucide-react';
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

  // Fields that have a bbox available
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

  // Only render the bbox for the currently highlighted field
  const activeBox = availableFields.find((b) => b.field === highlightedField);

  // Calculate auto-zoom transform to center the active bbox
  const zoomTransform = useMemo(() => {
    if (!activeBox) return { scale: 1, tx: 0, ty: 0 };

    const [x1, y1, x2, y2] = activeBox.bbox;
    const boxW = Math.max(10, x2 - x1);
    const boxH = Math.max(10, y2 - y1);
    const boxCenterX = x1 + boxW / 2;
    const boxCenterY = y1 + boxH / 2;

    // Target scale: make the box fill ~45% of the frame width or height
    const scaleX = (imgW * 0.45) / boxW;
    const scaleY = (imgH * 0.45) / boxH;
    // Clamp scale between 2.2x and 4x so it zooms in nicely without pixelating too much
    const scale = Math.min(4, Math.max(2.2, Math.min(scaleX, scaleY)));

    // Translate so boxCenter aligns with image center
    // Using percentage-based translation relative to image natural dimensions
    const tx = (imgW / 2 - boxCenterX) * scale;
    const ty = (imgH / 2 - boxCenterY) * scale;

    return { scale, tx, ty };
  }, [activeBox, imgW, imgH]);

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Header bar */}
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

        {/* Image display */}
        <div className="p-4 flex flex-col md:flex-row gap-4 items-start">
          <div className="w-full md:w-64 shrink-0">
            {/* Viewport container with overflow hidden for auto-zoom */}
            <div
              className="relative w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-200"
              style={{ aspectRatio: `${imgW} / ${imgH}` }}
            >
              {/* Transformed layer */}
              <div
                className="w-full h-full origin-center transition-transform duration-500 ease-out"
                style={{
                  transform: activeBox
                    ? `scale(${zoomTransform.scale}) translate(${zoomTransform.tx / zoomTransform.scale}px, ${zoomTransform.ty / zoomTransform.scale}px)`
                    : 'scale(1) translate(0px, 0px)',
                }}
              >
                <img
                  src={imageSrc}
                  alt="Package Label"
                  className="w-full h-full object-fill select-none"
                />

                {/* Active Box Overlay */}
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
                      fill="rgba(245, 158, 11, 0.15)"
                      stroke="#f59e0b"
                      strokeWidth={4}
                      rx={4}
                      ry={4}
                    />
                  </svg>
                )}
              </div>

              {/* Reset Zoom button (only when zoomed) */}
              {activeBox && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onBoxClick && onBoxClick(activeBox.field);
                  }}
                  className="absolute top-2 left-2 bg-black/75 hover:bg-black text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 z-10"
                >
                  Reset Zoom
                </button>
              )}

              {/* Expand to Fullscreen Modal button */}
              <button
                onClick={() => setIsZoomOpen(true)}
                className="absolute top-2 right-2 bg-black/70 hover:bg-black text-white text-[10px] font-semibold px-2 py-1 rounded flex items-center gap-1 z-10 cursor-zoom-in"
                title="Open fullscreen inspector"
              >
                <Maximize2 size={11} />
                Fullscreen
              </button>
            </div>

            {hasBoxes && (
              <div className="text-[10px] text-slate-500 text-center mt-2 font-medium">
                {highlightedField
                  ? `Auto-zoomed on: ${FIELD_LABELS[highlightedField]}`
                  : 'Click a chip below to auto-zoom & highlight'}
              </div>
            )}
          </div>

          {/* Metadata Details */}
          <div className="flex-1 w-full space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block">Filename</span>
                <span className="font-semibold text-slate-800 truncate block mt-0.5" title={fileInfo?.name || 'package_label.jpg'}>
                  {fileInfo?.name || 'package_label.jpg'}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-500 block">Dimensions</span>
                <span className="font-mono font-semibold text-slate-800 block mt-0.5">
                  {imageMetadata?.width ? `${imageMetadata.width} × ${imageMetadata.height} px` : 'Approx. 1200 × 800 px'}
                </span>
              </div>
            </div>

            {/* Quality indicators */}
            <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold block">
                  Image Quality
                </span>
                <span className="text-xs font-bold text-emerald-800 flex items-center gap-1 mt-0.5">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  {quality}
                </span>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold block">
                  Text Visibility
                </span>
                <span className="text-xs font-bold text-blue-900 flex items-center gap-1 mt-0.5">
                  <CheckCircle2 size={13} className="text-blue-600" />
                  {textVis}
                </span>
              </div>
            </div>

            {/* Field chips — clicking toggles the box on/off */}
            {hasBoxes && (
              <div className="flex flex-wrap gap-2 text-[10px] pt-1">
                {availableFields.map(({ field }) => (
                  <button
                    key={field}
                    onClick={() => onBoxClick && onBoxClick(field)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full border transition-all ${
                      highlightedField === field
                        ? 'bg-amber-500 text-white border-amber-600 font-bold shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {FIELD_LABELS[field]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen zoom modal */}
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