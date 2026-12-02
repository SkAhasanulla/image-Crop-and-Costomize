import React from 'react';
import { Trash2, CheckCircle2, Clock, AlertCircle, CopyCheck } from 'lucide-react';
import { ImageItem } from '../types';

interface ImageQueueProps {
  items: ImageItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onApplyToAll: () => void;
  applyToAllCount: number;
}

export const ImageQueue: React.FC<ImageQueueProps> = ({
  items,
  selectedId,
  onSelect,
  onRemove,
  onApplyToAll,
  applyToAllCount,
}) => {
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Queue ({items.length}/5)
          </h3>
        </div>
        {items.length > 1 && (
          <button
            id="apply-settings-all-btn"
            type="button"
            onClick={onApplyToAll}
            title="Apply current settings to all images in the queue"
            className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700 transition-colors"
          >
            <CopyCheck className="h-3 w-3 text-emerald-400" />
            <span>Apply to All ({applyToAllCount})</span>
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
        {items.map((item, index) => {
          const isSelected = item.id === selectedId;

          return (
            <div
              key={item.id}
              id={`queue-item-${item.id}`}
              onClick={() => onSelect(item.id)}
              className={`group relative flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-emerald-500 bg-neutral-900 shadow-sm shadow-emerald-500/10 ring-1 ring-emerald-500/40'
                  : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-700 hover:bg-neutral-900'
              }`}
            >
              {/* Index Number */}
              <span className="text-[11px] font-mono text-neutral-400 w-4 text-center shrink-0">
                0{index + 1}
              </span>

              {/* Thumbnail Thumbnail */}
              <div className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden bg-checkerboard border border-neutral-800">
                <img
                  src={item.previewUrl}
                  alt={item.originalName}
                  className="h-full w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-neutral-200 truncate" title={item.originalName}>
                  {item.originalName}
                </p>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-neutral-400 font-mono">
                  <span>
                    {item.originalWidth}×{item.originalHeight}
                  </span>
                  <span>•</span>
                  <span>{formatBytes(item.originalSizeBytes)}</span>
                </div>

                {/* Status Badges */}
                <div className="mt-1 flex items-center gap-1.5">
                  {item.status === 'idle' && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
                      <Clock className="h-2.5 w-2.5" /> Ready
                    </span>
                  )}
                  {item.status === 'processing' && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium animate-pulse">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Optimizing…
                    </span>
                  )}
                  {item.status === 'optimized' && item.result && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                      <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                      <span>{formatBytes(item.result.fileSizeBytes)}</span>
                      <span className="text-emerald-500/80 font-bold">
                        (-{item.result.savedPercentage}%)
                      </span>
                    </span>
                  )}
                  {item.status === 'error' && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-red-400 font-medium">
                      <AlertCircle className="h-2.5 w-2.5" />
                      Failed
                    </span>
                  )}
                </div>
              </div>

              {/* Remove button */}
              <button
                id={`remove-image-${item.id}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(item.id);
                }}
                title="Remove image"
                className="opacity-60 group-hover:opacity-100 p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
