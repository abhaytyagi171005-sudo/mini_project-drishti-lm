import React, { useState, useRef } from 'react';
import {
  Upload,
  AlertCircle,
  ArrowRight,
  Info,
  Camera,
  Image as ImageIcon,
  CheckCircle2,
  ScanLine,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import ImagePreviewCard from '../components/ImagePreviewCard';

export default function NewInspection({
  onStartAnalysis,
  systemConfig,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [category, setCategory] = useState('Auto Detect');
  const [activeDemoSample, setActiveDemoSample] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const categories = [
    'Auto Detect',
    'Food',
    'Cosmetics',
    'Household',
    'Electronics',
    'Other',
  ];

  const steps = [
    { num: 1, label: 'Upload Label', icon: Upload, active: true },
    { num: 2, label: 'AI Extraction', icon: ScanLine, active: false },
    { num: 3, label: 'Rule Verification', icon: ShieldCheck, active: false },
    { num: 4, label: 'Statutory Report', icon: FileText, active: false },
  ];

  const handleFileChange = (file) => {
    if (!file) return;
    setErrorMsg(null);

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image file size exceeds 10MB limit. Please upload an optimized label image.');
      return;
    }

    setSelectedFile(file);
    setActiveDemoSample(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const openCamera = async () => {
    try {
      setErrorMsg(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg('Camera access is not supported by this browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      setCameraStream(stream);
      setIsCameraOpen(true);

      setTimeout(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch (error) {
            console.error('Video play error:', error);
          }
        }
      }, 100);
    } catch (error) {
      console.error('Camera error:', error);
      if (error.name === 'NotAllowedError') {
        setErrorMsg('Camera permission was denied. Please allow camera access.');
      } else if (error.name === 'NotFoundError') {
        setErrorMsg('No camera was found on this device.');
      } else {
        setErrorMsg('Unable to open the camera.');
      }
    }
  };

  const closeCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    setCameraStream(null);
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      setErrorMsg('Camera is not ready. Please try again.');
      return;
    }

    const width = video.videoWidth;
    const height = video.videoHeight;

    if (!width || !height) {
      setErrorMsg('Camera image is not ready. Please wait a moment and try again.');
      return;
    }

    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');

    if (!context) {
      setErrorMsg('Unable to prepare photo capture.');
      return;
    }

    context.drawImage(video, 0, 0, width, height);

    try {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setErrorMsg('Unable to capture photo. Please try again.');
            return;
          }

          const file = new File(
            [blob],
            `camera-package-${Date.now()}.jpg`,
            { type: 'image/jpeg' }
          );

          closeCamera();
          handleFileChange(file);
        },
        'image/jpeg',
        0.92
      );
    } catch (error) {
      console.error('Photo capture error:', error);
      setErrorMsg('Unable to capture photo. Please try again.');
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setActiveDemoSample(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (!imagePreview) {
      setErrorMsg('Please upload a package image to proceed.');
      return;
    }

    onStartAnalysis({
      file: selectedFile,
      category: category,
      demoSampleId: activeDemoSample,
      previewUrl: imagePreview,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Step Progress Strip */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-bold ${
                  s.active
                    ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-xs'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                    s.active
                      ? 'bg-amber-400 text-[#0F2942]'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {s.num}
                </span>
                <span className="flex items-center gap-1.5 truncate">
                  <Icon size={13} className={s.active ? 'text-amber-300' : 'text-slate-400'} />
                  <span className="truncate">{s.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requirement Notice */}
      <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
        <Info size={16} className="text-blue-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Capture Tip:</strong> Ensure the principal display panel, manufacturer declaration, net quantity, MRP, and consumer care block are clearly legible and within frame.
        </div>
      </div>

      {/* Error Callout */}
      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-xs text-rose-800">
          <AlertCircle size={16} className="text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Upload Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <ImageIcon size={16} className="text-blue-800" />
            <h3 className="text-sm font-bold text-slate-900">
              Label Image Input
            </h3>
          </div>
          {systemConfig?.ai_service_configured && (
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Gemini Vision Ready
            </span>
          )}
        </div>

        <div className="p-5 space-y-5">
          {/* Camera View */}
          {isCameraOpen && (
            <div className="bg-slate-950 rounded-2xl p-4 space-y-4">
              <div className="relative w-full max-w-2xl mx-auto bg-black rounded-xl overflow-hidden border border-white/10">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-auto"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-extrabold text-[#0F2942] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors"
                >
                  <Camera size={15} />
                  Capture Photo
                </button>

                <button
                  type="button"
                  onClick={closeCamera}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Dropzone / Preview */}
          {!imagePreview ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/60'
                  : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/70'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/png,image/webp,image/jpg"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />

              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto text-blue-900 mb-3 shadow-2xs">
                <Upload size={24} />
              </div>

              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Drag &amp; drop package label image here
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                High-resolution JPEG, PNG, or WebP. Max size 10 MB.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl shadow-2xs transition-colors"
                >
                  Browse Image from Device
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openCamera();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-[#0F2942] bg-amber-400 hover:bg-amber-300 rounded-xl shadow-2xs transition-colors"
                >
                  <Camera size={14} />
                  Take Photo
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ImagePreviewCard
                imageSrc={imagePreview}
                fileInfo={
                  selectedFile
                    ? { name: selectedFile.name, size: selectedFile.size }
                    : { name: `${activeDemoSample || 'sample'}_package.jpg` }
                }
                imageMetadata={{
                  width: selectedFile ? 1280 : 600,
                  height: selectedFile ? 720 : 400,
                  quality_label: 'GOOD',
                  text_visibility: 'CLEAR',
                }}
                onRemove={handleRemoveImage}
                onReplace={() => fileInputRef.current?.click()}
              />
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/png,image/webp,image/jpg"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </div>
          )}

          {/* Category & Mode Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600 shadow-2xs"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Tunes statutory expiry / best-before rule applicability.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Inspection Mode
              </label>
              <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 flex items-center justify-between">
                <span className="font-bold">
                  {selectedFile
                    ? 'Live Uploaded Label'
                    : imagePreview
                    ? 'Demo Sample'
                    : 'Awaiting Image'}
                </span>
                {imagePreview && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    <CheckCircle2 size={11} /> Ready
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Vision extraction + deterministic Legal Metrology rule checks.
              </p>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 font-medium">
              {imagePreview
                ? 'Image ready — click to run OCR extraction and rule verification.'
                : 'Upload a label image to enable compliance analysis.'}
            </div>

            <button
              type="button"
              disabled={!imagePreview}
              onClick={handleSubmit}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-extrabold shadow-md transition-all ${
                imagePreview
                  ? 'text-[#0F2942] bg-amber-400 hover:bg-amber-300 hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5'
                  : 'text-slate-400 bg-slate-200 cursor-not-allowed shadow-none'
              }`}
            >
              <span>Start Compliance Analysis</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}