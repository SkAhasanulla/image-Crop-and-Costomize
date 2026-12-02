import React, { useState, useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  originalSrc: string;
  optimizedSrc: string;
  originalSize: string;
  optimizedSize: string;
  savedPercentage: number;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  originalSrc,
  optimizedSrc,
  originalSize,
  optimizedSize,
  savedPercentage,
}) => {
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 to 100
  const containerRef = useRef<HTMLDivElement>(null);
  const [isSliding, setIsSliding] = useState(false);

  const handlePointerMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsSliding(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    handlePointerMove(e.clientX);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
          <span className="font-semibold text-neutral-200">Before / After Comparison</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-neutral-400">Original: {originalSize}</span>
          <span>→</span>
          <span className="text-emerald-400 font-semibold">WebP: {optimizedSize} (-{savedPercentage}%)</span>
        </div>
      </div>

      <div
        ref={containerRef}
        id="before-after-slider-container"
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => isSliding && handlePointerMove(e.clientX)}
        onPointerUp={() => setIsSliding(false)}
        onPointerCancel={() => setIsSliding(false)}
        className="relative h-[480px] w-full rounded-2xl bg-checkerboard border border-neutral-800 overflow-hidden cursor-ew-resize select-none"
      >
        {/* Optimized Image (Background - visible on right side) */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <img
            src={optimizedSrc}
            alt="Optimized WebP"
            className="max-h-full max-w-full object-contain rounded-lg shadow-xl"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Original Image (Clipped overlay - visible on left side) */}
        <div
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          className="absolute inset-0 flex items-center justify-center p-4 bg-neutral-950"
        >
          <img
            src={originalSrc}
            alt="Original Screenshot"
            className="max-h-full max-w-full object-contain rounded-lg shadow-xl"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Divider Bar & Handle */}
        <div
          style={{ left: `${sliderPos}%` }}
          className="absolute top-0 bottom-0 w-0.5 bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)] pointer-events-none"
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-emerald-400 text-neutral-950 flex items-center justify-center shadow-lg font-bold text-xs">
            ⇄
          </div>
        </div>

        {/* Tags */}
        <div className="absolute top-3 left-3 pointer-events-none bg-neutral-950/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold text-neutral-300 border border-neutral-800">
          Original ({originalSize})
        </div>
        <div className="absolute top-3 right-3 pointer-events-none bg-emerald-950/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold text-emerald-300 border border-emerald-500/30">
          Optimized WebP ({optimizedSize})
        </div>
      </div>
    </div>
  );
};
