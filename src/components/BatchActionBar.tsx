import React from 'react';
import { Play, Download, Archive, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { ImageItem } from '../types';
import { downloadAllAsZip } from '../lib/image/zip';

interface BatchActionBarProps {
  items: ImageItem[];
  isProcessing: boolean;
  progressText: string;
  onProcessAll: () => void;
  onProcessSelected: () => void;
  onClearAll: () => void;
  selectedItem: ImageItem | null;
}

export const BatchActionBar: React.FC<BatchActionBarProps> = ({
  items,
  isProcessing,
  progressText,
  onProcessAll,
  onProcessSelected,
  onClearAll,
  selectedItem,
}) => {
  const optimizedItems = items.filter((i) => i.status === 'optimized' && i.result);
  const allOptimized = items.length > 0 && items.every((i) => i.status === 'optimized');

  const handleDownloadZip = () => {
    const results = items
      .map((i) => i.result)
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
    downloadAllAsZip(results);
  };

  return (
    <div className="sticky bottom-4 z-30 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl bg-neutral-900/95 backdrop-blur-lg border border-neutral-800 shadow-2xl shadow-black/80">
        {/* Status / Progress */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {isProcessing ? (
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs animate-pulse">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{progressText || 'Optimizing thumbnails…'}</span>
            </div>
          ) : allOptimized ? (
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
              <CheckCircle className="h-4 w-4" />
              <span>All {items.length} thumbnails optimized!</span>
            </div>
          ) : (
            <div className="text-xs text-neutral-400">
              <span className="font-semibold text-neutral-200">{items.length} images queued</span>
              <span className="mx-2">•</span>
              <span>{optimizedItems.length} optimized</span>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            id="clear-all-queue-btn"
            type="button"
            onClick={onClearAll}
            disabled={isProcessing}
            className="px-3 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-red-400 hover:bg-neutral-800/80 transition-colors disabled:opacity-40"
            title="Clear all images and free memory"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>

          {/* Process Selected */}
          {selectedItem && (
            <button
              id="process-selected-btn"
              type="button"
              disabled={isProcessing}
              onClick={onProcessSelected}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold border border-neutral-700 transition-colors disabled:opacity-40"
            >
              <Play className="h-3.5 w-3.5 text-emerald-400 fill-emerald-400" />
              <span>Optimize Selected</span>
            </button>
          )}

          {/* Process All */}
          <button
            id="process-all-btn"
            type="button"
            disabled={isProcessing}
            onClick={onProcessAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Processing…</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-neutral-950" />
                <span>Optimize All ({items.length})</span>
              </>
            )}
          </button>

          {/* Download All as ZIP (visible when at least 1 image is optimized) */}
          {optimizedItems.length > 0 && (
            <button
              id="download-all-zip-btn"
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold border border-emerald-500/30 transition-all active:scale-95"
            >
              <Archive className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                Download ZIP ({optimizedItems.length})
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
