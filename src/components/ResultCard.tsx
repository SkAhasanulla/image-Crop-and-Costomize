import React, { useState } from 'react';
import { Download, CheckCircle2, SlidersHorizontal, Code2 } from 'lucide-react';
import { ProcessedResult } from '../types';
import { getFormatLabel } from '../lib/constants';
import { downloadSingleImage } from '../lib/image/zip';
import { BloggerSnippetModal } from './BloggerSnippetModal';

interface ResultCardProps {
  result: ProcessedResult;
  targetSizeRequested?: number;
  showComparison: boolean;
  onToggleComparison: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  targetSizeRequested,
  showComparison,
  onToggleComparison,
}) => {
  const [showBloggerModal, setShowBloggerModal] = useState(false);

  const formatLabel = getFormatLabel(result.outputFormat || 'webp');
  const isPng = result.outputFormat === 'png';

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const absBytes = Math.abs(bytes);
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(absBytes) / Math.log(k));
    const formatted = parseFloat((absBytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    return bytes < 0 ? `-${formatted}` : formatted;
  };

  return (
    <div className="p-4 rounded-2xl bg-neutral-900/80 border border-emerald-500/30 shadow-lg shadow-emerald-500/5 space-y-4 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-white text-sm">Thumbnail Optimized</span>
            <p className="text-[11px] text-neutral-400 font-mono">{result.filename}</p>
          </div>
        </div>

        <button
          id="toggle-comparison-slider-btn"
          type="button"
          onClick={onToggleComparison}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
            showComparison
              ? 'bg-emerald-500 text-neutral-950 font-bold border-emerald-400'
              : 'bg-neutral-800 text-neutral-300 hover:text-white border-neutral-700'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{showComparison ? 'Close Comparison' : 'Compare Before/After'}</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
          <span className="text-[10px] text-neutral-400 block">Dimensions</span>
          <span className="font-bold font-mono text-white text-xs mt-0.5 block">
            {result.width} × {result.height}
          </span>
          <span className="text-[10px] text-neutral-500">Format: {formatLabel}</span>
        </div>

        <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
          <span className="text-[10px] text-neutral-400 block">File Size (KB)</span>
          <span className="font-bold font-mono text-emerald-400 text-xs mt-0.5 block">
            {(result.fileSizeBytes / 1024).toFixed(1)} KB
          </span>
          <span className="text-[10px] text-neutral-500 line-through block truncate">
            {(result.originalSizeBytes / 1024).toFixed(1)} KB original
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
          <span className="text-[10px] text-neutral-400 block">Compression Saved</span>
          <span className="font-bold font-mono text-emerald-400 text-xs mt-0.5 block">
            {result.savedPercentage}% Saved
          </span>
          <span className="text-[10px] text-neutral-500">
            {isPng ? 'Quality: Lossless' : `Quality: ${result.actualQuality}%`}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
          <span className="text-[10px] text-neutral-400 block">Processing Speed</span>
          <span className="font-bold font-mono text-white text-xs mt-0.5 block">
            {result.processingTimeMs} ms
          </span>
          {targetSizeRequested && !isPng && (
            <span className="text-[10px] text-emerald-400 font-mono">
              Target: {formatBytes(targetSizeRequested)}
            </span>
          )}
          {(!targetSizeRequested || isPng) && (
            <span className="text-[10px] text-neutral-500">100% In-Browser</span>
          )}
        </div>
      </div>

      {/* Target difference notice if applicable */}
      {result.targetDifferenceBytes !== undefined && !isPng && (
        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-mono">
          <span>
            Target: {formatBytes(targetSizeRequested || 0)} | Actual: {formatBytes(result.fileSizeBytes)}
          </span>
          <span>
            Diff: {result.targetDifferenceBytes > 0 ? '+' : ''}
            {formatBytes(result.targetDifferenceBytes)}
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
        <button
          id="open-blogger-snippet-btn"
          type="button"
          onClick={() => setShowBloggerModal(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-orange-400 hover:text-orange-300 border border-orange-500/30 px-4 py-2.5 font-bold shadow-sm transition-all active:scale-95"
        >
          <Code2 className="h-4 w-4" />
          <span>Get Blogger Post HTML</span>
        </button>

        <button
          id="download-single-webp-btn"
          type="button"
          onClick={() => downloadSingleImage(result)}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 px-5 py-2.5 font-bold shadow-md shadow-emerald-500/20 transition-transform active:scale-95"
        >
          <Download className="h-4 w-4" />
          <span>
            Download {formatLabel} ({formatBytes(result.fileSizeBytes)})
          </span>
        </button>
      </div>

      {/* Google Blogger Code Generator Modal */}
      <BloggerSnippetModal
        isOpen={showBloggerModal}
        onClose={() => setShowBloggerModal(false)}
        result={result}
      />
    </div>
  );
};
