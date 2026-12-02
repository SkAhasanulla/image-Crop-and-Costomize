import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Move, Sparkles, AlertTriangle } from 'lucide-react';
import { AspectRatioPreset, CustomRatio } from '../types';
import { getAspectRatioValue, calculateCropRect } from '../lib/image/crop';

interface CropCanvasProps {
  imageSrc: string;
  originalWidth: number;
  originalHeight: number;
  aspectRatioPreset: AspectRatioPreset;
  customRatio: CustomRatio;
  outputWidth?: number;
  outputHeight?: number;
  cropMode: 'auto' | 'manual';
  cropPosition: { x: number; y: number };
  cropZoom: number;
  smartCropCenter?: { x: number; y: number };
  originalSizeBytes?: number;
  targetSizeBytes?: number;
  onPositionChange: (pos: { x: number; y: number }) => void;
  onZoomChange: (zoom: number) => void;
  onResetCrop: () => void;
  onToggleCropMode: (mode: 'auto' | 'manual') => void;
}

export const CropCanvas: React.FC<CropCanvasProps> = ({
  imageSrc,
  originalWidth,
  originalHeight,
  aspectRatioPreset,
  customRatio,
  outputWidth,
  outputHeight,
  cropMode,
  cropPosition,
  cropZoom,
  smartCropCenter,
  originalSizeBytes,
  targetSizeBytes,
  onPositionChange,
  onZoomChange,
  onResetCrop,
  onToggleCropMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerDims, setContainerDims] = useState<{ width: number; height: number }>({
    width: 600,
    height: 480,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startPos: { x: number; y: number } }>({
    clientX: 0,
    clientY: 0,
    startPos: { x: 0.5, y: 0.25 },
  });

  // Calculate target aspect ratio value
  const targetRatio = getAspectRatioValue(aspectRatioPreset, customRatio);

  // Resize observer to handle dynamic responsive container sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerDims({
          width: Math.floor(entry.contentRect.width),
          height: Math.max(340, Math.floor(entry.contentRect.height)),
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Effective focus position
  const effectivePosition =
    cropMode === 'auto' && smartCropCenter ? smartCropCenter : cropPosition;

  // Calculate crop rectangle in original image pixel space
  const cropRect = calculateCropRect(
    originalWidth,
    originalHeight,
    targetRatio,
    effectivePosition,
    cropZoom
  );

  // Calculate how to fit the crop preview frame into containerDims while maintaining targetRatio
  const framePadding = 24;
  const maxFrameW = containerDims.width - framePadding * 2;
  const maxFrameH = containerDims.height - framePadding * 2;

  let frameDisplayW: number;
  let frameDisplayH: number;

  if (maxFrameW / maxFrameH > targetRatio) {
    frameDisplayH = maxFrameH;
    frameDisplayW = maxFrameH * targetRatio;
  } else {
    frameDisplayW = maxFrameW;
    frameDisplayH = maxFrameW / targetRatio;
  }

  // Handle Dragging
  const handleStartDrag = (clientX: number, clientY: number) => {
    if (cropMode === 'auto') {
      onToggleCropMode('manual');
    }
    setIsDragging(true);
    dragStartRef.current = {
      clientX,
      clientY,
      startPos: { ...effectivePosition },
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    handleStartDrag(e.clientX, e.clientY);
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStartRef.current.clientX;
      const deltaY = e.clientY - dragStartRef.current.clientY;

      // Map display pixels to normalized image coordinate delta
      // Dragging right moves the view right (position x decreases)
      const scaleX = (cropRect.sourceWidth / frameDisplayW) / originalWidth;
      const scaleY = (cropRect.sourceHeight / frameDisplayH) / originalHeight;

      const newX = Math.max(0, Math.min(1, dragStartRef.current.startPos.x - deltaX * scaleX));
      const newY = Math.max(0, Math.min(1, dragStartRef.current.startPos.y - deltaY * scaleY));

      onPositionChange({ x: newX, y: newY });
    },
    [isDragging, cropRect, frameDisplayW, frameDisplayH, originalWidth, originalHeight, onPositionChange]
  );

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (cropMode === 'auto') onToggleCropMode('manual');
    const zoomDelta = e.deltaY * -0.001;
    const newZoom = Math.max(1, Math.min(5, cropZoom + zoomDelta));
    onZoomChange(parseFloat(newZoom.toFixed(2)));
  };

  // Zoom control
  const handleZoom = (direction: 'in' | 'out') => {
    if (cropMode === 'auto') onToggleCropMode('manual');
    const step = 0.2;
    const newZoom = direction === 'in' ? Math.min(5, cropZoom + step) : Math.max(1, cropZoom - step);
    onZoomChange(parseFloat(newZoom.toFixed(2)));
  };

  const handleZoomSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (cropMode === 'auto') onToggleCropMode('manual');
    onZoomChange(parseFloat(e.target.value));
  };

  // Compute transform inside the crop frame
  // Scale of the source image inside this frameDisplay
  const scale = frameDisplayW / cropRect.sourceWidth;
  const imageRenderW = originalWidth * scale;
  const imageRenderH = originalHeight * scale;
  const imageOffsetX = -cropRect.sourceX * scale;
  const imageOffsetY = -cropRect.sourceY * scale;

  return (
    <div className="flex flex-col gap-3">
      {/* Top Crop Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
            <button
              id="crop-mode-auto-btn"
              type="button"
              onClick={() => onToggleCropMode('auto')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                cropMode === 'auto'
                  ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>Smart Crop</span>
            </button>
            <button
              id="crop-mode-manual-btn"
              type="button"
              onClick={() => onToggleCropMode('manual')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                cropMode === 'manual'
                  ? 'bg-neutral-800 text-white font-semibold'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Move className="h-3 w-3" />
              <span>Manual Position</span>
            </button>
          </div>

          <span className="text-neutral-400 hidden sm:inline">•</span>
          <span className="text-neutral-400 font-mono text-[11px] hidden sm:inline">
            Crop: {cropRect.sourceWidth}×{cropRect.sourceHeight} px
          </span>
          {originalSizeBytes && (
            <>
              <span className="text-neutral-400 hidden md:inline">•</span>
              <span className="text-neutral-300 font-mono text-[11px] hidden md:inline">
                {(originalSizeBytes / 1024).toLocaleString(undefined, { maximumFractionDigits: 0 })} KB
              </span>
            </>
          )}
          {targetSizeBytes && (
            <span className="text-emerald-400 font-mono text-[10px] hidden lg:inline bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-semibold">
              Target: {Math.round(targetSizeBytes / 1024)} KB
            </span>
          )}
        </div>

        {/* Zoom and Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 gap-1">
            <button
              id="zoom-out-btn"
              type="button"
              disabled={cropZoom <= 1}
              onClick={() => handleZoom('out')}
              className="p-1 rounded text-neutral-400 hover:text-white disabled:opacity-40"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center gap-1.5 px-1">
              <input 
                type="range"
                min="1"
                max="5"
                step="0.05"
                value={cropZoom}
                onChange={handleZoomSlider}
                className="w-16 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                title="Zoom level"
              />
              <span className="w-9 font-mono text-[10px] text-neutral-300 text-center">
                {Math.round(cropZoom * 100)}%
              </span>
            </div>
            <button
              id="zoom-in-btn"
              type="button"
              disabled={cropZoom >= 5}
              onClick={() => handleZoom('in')}
              className="p-1 rounded text-neutral-400 hover:text-white disabled:opacity-40"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            id="reset-crop-btn"
            type="button"
            onClick={onResetCrop}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700 transition-colors"
            title="Reset position and zoom"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Preview Container */}
      <div
        ref={containerRef}
        id="crop-canvas-viewport"
        className="relative h-[480px] w-full rounded-2xl bg-neutral-950 border border-neutral-800/80 flex items-center justify-center overflow-hidden select-none"
      >
        {/* Subtle grid background to indicate canvas environment */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370f_1px,transparent_1px),linear-gradient(to_bottom,#1f29370f_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* The Target Crop Frame */}
        <div
          id="crop-frame-boundary"
          style={{
            width: `${frameDisplayW}px`,
            height: `${frameDisplayH}px`,
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className={`relative rounded-xl bg-checkerboard overflow-hidden shadow-2xl transition-shadow cursor-grab active:cursor-grabbing border-2 ${
            isDragging ? 'border-emerald-400 shadow-emerald-500/20' : 'border-neutral-700/80 hover:border-neutral-500'
          }`}
        >
          {/* Rendered source image strictly mapped */}
          <div
            style={{
              width: `${imageRenderW}px`,
              height: `${imageRenderH}px`,
              transform: `translate(${imageOffsetX}px, ${imageOffsetY}px)`,
              pointerEvents: 'none',
            }}
            className="absolute top-0 left-0 will-change-transform"
          >
            <img
              src={imageSrc}
              alt="Source crop preview"
              className="w-full h-full object-fill block"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Rule of thirds grid lines (visible on drag or hover) */}
          <div
            className={`absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 transition-opacity duration-150 ${
              isDragging ? 'opacity-40' : 'opacity-0 hover:opacity-20'
            }`}
          >
            <div className="border-r border-b border-white/60" />
            <div className="border-r border-b border-white/60" />
            <div className="border-b border-white/60" />
            <div className="border-r border-b border-white/60" />
            <div className="border-r border-b border-white/60" />
            <div className="border-b border-white/60" />
            <div className="border-r border-white/60" />
            <div className="border-r border-white/60" />
            <div />
          </div>

          {/* Corner Guides */}
          <div className="absolute top-2 left-2 pointer-events-none flex items-center gap-1.5 bg-neutral-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
            <span>{aspectRatioPreset}</span>
            {outputWidth && outputHeight && (
              <>
                <span className="text-neutral-500">•</span>
                <span className="text-neutral-200">
                  {outputWidth}×{outputHeight}
                </span>
              </>
            )}
          </div>

          {/* Drag instruction overlay hint */}
          <div
            className={`absolute inset-x-0 bottom-2 flex justify-center pointer-events-none transition-opacity duration-200 ${
              isDragging ? 'opacity-0' : 'opacity-80'
            }`}
          >
            <span className="bg-neutral-950/80 backdrop-blur-md text-neutral-300 text-[10px] font-medium px-2.5 py-1 rounded-full border border-neutral-700/80 shadow">
              Drag to reposition crop
            </span>
          </div>
        </div>
      </div>

      {/* Upscaling warning notice if output width is larger than cropped source */}
      {cropRect.sourceWidth < (outputWidth || 800) && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Selected crop width ({cropRect.sourceWidth}px) is smaller than output resolution (
            {outputWidth || 800}px). Upscaling will occur and may reduce sharpness.
          </span>
        </div>
      )}
    </div>
  );
};
