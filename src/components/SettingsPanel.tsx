import React, { useState } from 'react';
import {
  Sliders,
  Ratio,
  Maximize2,
  Sparkles,
  Zap,
  FileCode,
  Shield,
  HardDrive,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  TrendingDown,
  FileImage,
  Info,
} from 'lucide-react';
import {
  AspectRatioPreset,
  OutputFormat,
  SharpenLevel,
  ThumbnailSettings,
} from '../types';
import {
  ASPECT_RATIO_PRESETS,
  DEFAULT_WIDTH_BY_RATIO,
  OUTPUT_FORMAT_OPTIONS,
  TARGET_SIZE_GUIDES,
  getFormatExtension,
  getFormatLabel,
} from '../lib/constants';
import {
  calculateOutputDimensions,
  getAspectRatioValue,
  getResolutionPresetsForRatio,
} from '../lib/image/crop';
import { sanitizeFilename } from '../lib/image/naming';

interface SettingsPanelProps {
  settings: ThumbnailSettings;
  onChange: (updated: Partial<ThumbnailSettings>) => void;
  originalFileName: string;
  originalSizeBytes?: number;
  processedSizeBytes?: number;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onChange,
  originalFileName,
  originalSizeBytes,
  processedSizeBytes,
}) => {
  const [showKbGuide, setShowKbGuide] = useState(false);

  const outputFormat: OutputFormat = settings.outputFormat || 'webp';
  const formatExt = getFormatExtension(outputFormat);
  const formatLabel = getFormatLabel(outputFormat);
  const isPng = outputFormat === 'png';

  const targetRatio = getAspectRatioValue(settings.aspectRatio, settings.customRatio);
  const dims = calculateOutputDimensions(settings.outputWidth, targetRatio, settings.isRetina);
  const resolutionPresets = getResolutionPresetsForRatio(
    settings.aspectRatio,
    settings.customRatio
  );

  const previewFilename = settings.customFilename
    ? sanitizeFilename(settings.customFilename, outputFormat)
    : sanitizeFilename(originalFileName, outputFormat);

  const filenameBaseValue = settings.customFilename
    ? settings.customFilename.replace(/\.(webp|jpe?g|png)$/i, '')
    : previewFilename.replace(/\.(webp|jpe?g|png)$/i, '');

  const targetKB = Math.round(settings.targetSizeBytes / 1024);
  const originalKB = originalSizeBytes ? Math.round(originalSizeBytes / 1024) : null;
  const processedKB = processedSizeBytes ? (processedSizeBytes / 1024).toFixed(1) : null;

  // Estimated savings calculation
  const estimatedSavingsPercent = originalKB
    ? Math.max(0, Math.min(99, Math.round(((originalKB - targetKB) / originalKB) * 100)))
    : null;

  const handleAspectRatioSelect = (presetId: AspectRatioPreset) => {
    if (presetId === 'custom') {
      onChange({ aspectRatio: presetId });
      return;
    }
    const defaultWidth = DEFAULT_WIDTH_BY_RATIO[presetId];
    onChange({
      aspectRatio: presetId,
      outputWidth: defaultWidth,
    });
  };

  const getAspectRatioHint = (ratio: AspectRatioPreset): string => {
    switch (ratio) {
      case '47/80':
        return '~1:1.7021 portrait';
      case '3/4':
        return '0.75 vertical card';
      case '16:9':
        return 'Google Blogger Header standard';
      default:
        return '';
    }
  };

  const activePresetLabel =
    ASPECT_RATIO_PRESETS.find((p) => p.id === settings.aspectRatio)?.label ||
    settings.aspectRatio;

  return (
    <div className="flex flex-col gap-5 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-emerald-400" />
          <h3 className="font-bold text-sm text-white">Thumbnail Settings</h3>
        </div>
        <span className="font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[11px] font-semibold border border-emerald-500/20">
          {dims.width} × {dims.height} px • {formatLabel}
        </span>
      </div>

      {/* Quick Blogger Preset Bar */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-orange-500/10 via-neutral-900 to-neutral-900 border border-orange-500/25">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500 text-neutral-950 font-bold text-xs">
            B
          </span>
          <div>
            <span className="font-bold text-white text-xs block">Google Blogger Post Mode</span>
            <span className="text-[10px] text-neutral-400 block">16:9 • 1200px • 150 KB WebP • Auto-Sharp</span>
          </div>
        </div>
        <button
          id="apply-blogger-preset-btn"
          type="button"
          onClick={() =>
            onChange({
              aspectRatio: '16:9',
              outputWidth: 1200,
              outputFormat: 'webp',
              targetSizeEnabled: true,
              targetSizeBytes: 150 * 1024,
              sharpen: 'auto',
              removeMetadata: true,
            })
          }
          className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-neutral-950 font-bold text-[11px] shadow-sm transition-all active:scale-95"
        >
          Apply 1-Click
        </button>
      </div>

      {/* 1. Aspect Ratio */}
      <div className="space-y-2">
        <label className="flex items-center justify-between text-neutral-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <Ratio className="h-3.5 w-3.5 text-neutral-400" />
            Aspect Ratio
          </span>
          <span className="text-[11px] text-neutral-400 font-normal">
            {getAspectRatioHint(settings.aspectRatio)}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-1.5">
          {ASPECT_RATIO_PRESETS.map((p) => {
            const isSelected = settings.aspectRatio === p.id;
            return (
              <button
                key={p.id}
                id={`ratio-preset-${p.id.replace('/', '-')}`}
                type="button"
                onClick={() => handleAspectRatioSelect(p.id)}
                className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all ${
                  isSelected
                    ? p.category === 'blogger'
                      ? 'border-orange-500 bg-neutral-800/90 text-white font-semibold ring-1 ring-orange-500/30'
                      : 'border-emerald-500 bg-neutral-800/90 text-white font-semibold ring-1 ring-emerald-500/30'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold">{p.label}</span>
                  {p.badge && (
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                        p.category === 'blogger'
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {p.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">
                  {p.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Ratio Inputs */}
        {settings.aspectRatio === 'custom' && (
          <div className="mt-2 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center gap-2">
            <div className="flex-1">
              <span className="text-[10px] text-neutral-400 block mb-1">Width Ratio</span>
              <input
                id="custom-ratio-width-input"
                type="number"
                min="0.1"
                step="0.1"
                value={settings.customRatio.width}
                onChange={(e) =>
                  onChange({
                    customRatio: {
                      ...settings.customRatio,
                      width: Math.max(0.1, parseFloat(e.target.value) || 1),
                    },
                  })
                }
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
            <span className="text-neutral-500 font-bold mt-4">:</span>
            <div className="flex-1">
              <span className="text-[10px] text-neutral-400 block mb-1">Height Ratio</span>
              <input
                id="custom-ratio-height-input"
                type="number"
                min="0.1"
                step="0.1"
                value={settings.customRatio.height}
                onChange={(e) =>
                  onChange({
                    customRatio: {
                      ...settings.customRatio,
                      height: Math.max(0.1, parseFloat(e.target.value) || 1),
                    },
                  })
                }
                className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. Dynamic Pixel Resolution List (Small to Large) & Retina */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-neutral-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-neutral-400" />
            Output Resolution
          </span>
          <span className="text-[11px] font-mono text-emerald-400 font-semibold">
            {dims.width} × {dims.height} px
          </span>
        </div>

        {/* Dynamic Small-to-Large Resolution Presets for Selected Aspect Ratio */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] text-neutral-400">
            <span>{activePresetLabel} presets (Small → Large)</span>
            <span className="font-mono text-neutral-500">Exact W × H</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {resolutionPresets.map((preset) => {
              const isSelected = settings.outputWidth === preset.width;
              return (
                <button
                  key={`${preset.width}x${preset.height}`}
                  id={`resolution-preset-${preset.width}x${preset.height}`}
                  type="button"
                  onClick={() => onChange({ outputWidth: preset.width })}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border font-mono text-xs transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/15 text-white font-bold ring-1 ring-emerald-500/30'
                      : 'border-neutral-800 bg-neutral-900/50 text-neutral-300 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <span>
                    {preset.width} × {preset.height}
                  </span>
                  {isSelected && <Check className="h-3 w-3 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Custom Width Input with Live Matched Height */}
          <div className="flex items-center justify-between gap-2 bg-neutral-950 border border-neutral-800 rounded-xl px-2.5 py-1.5">
            <span className="text-[10px] text-neutral-400 font-medium">Custom Width</span>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <input
                id="custom-width-input"
                type="number"
                min="100"
                max="4000"
                value={settings.outputWidth}
                onChange={(e) =>
                  onChange({ outputWidth: Math.max(100, parseInt(e.target.value) || 800) })
                }
                className="w-16 bg-neutral-900 border border-neutral-700 rounded-md px-2 py-0.5 text-white text-right font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
              <span className="text-neutral-500">×</span>
              <span className="text-neutral-300 min-w-[44px]">
                {Math.max(1, Math.round(settings.outputWidth / targetRatio))}
              </span>
              <span className="text-[10px] text-neutral-500">px</span>
            </div>
          </div>
        </div>

        {/* Retina 2x toggle */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950 border border-neutral-800/80">
          <div>
            <p className="font-semibold text-neutral-200">2× Retina Display Export</p>
            <p className="text-[10px] text-neutral-400">
              Doubles physical export pixels ({dims.width}×{dims.height}px) for crisp high-DPI screens
            </p>
          </div>
          <button
            id="retina-toggle-btn"
            type="button"
            onClick={() => onChange({ isRetina: !settings.isRetina })}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              settings.isRetina ? 'bg-emerald-500' : 'bg-neutral-800'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                settings.isRetina ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 3. Output Format Selector (WebP, JPEG, PNG) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-neutral-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <FileImage className="h-3.5 w-3.5 text-neutral-400" />
            Output Format
          </span>
          <span className="text-[11px] font-mono text-emerald-400">
            {formatLabel} ({formatExt})
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {OUTPUT_FORMAT_OPTIONS.map((fmt) => {
            const isSelected = outputFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                id={`output-format-${fmt.id}`}
                type="button"
                onClick={() => onChange({ outputFormat: fmt.id })}
                className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-neutral-800/90 text-white font-semibold ring-1 ring-emerald-500/30'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold">{fmt.label}</span>
                  <span
                    className={`text-[9px] font-mono px-1 py-0.2 rounded ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {fmt.extension}
                  </span>
                </div>
                <span className="text-[9px] text-neutral-400 mt-0.5 line-clamp-1">
                  {fmt.description}
                </span>
              </button>
            );
          })}
        </div>

        {outputFormat === 'jpeg' && (
          <p className="text-[10px] text-neutral-400 flex items-center gap-1.5 px-1">
            <Info className="h-3 w-3 text-neutral-500 shrink-0" />
            <span>JPEG fills transparent areas with a clean white background.</span>
          </p>
        )}
      </div>

      {/* 4. DEDICATED SECTION: CUSTOMIZE IMAGE FILE SIZE (KB) */}
      <div className="space-y-3 p-3.5 rounded-2xl bg-neutral-950 border border-emerald-500/30 shadow-sm shadow-emerald-500/5">
        {/* Section Title & Toggle */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mt-0.5">
              <HardDrive className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-neutral-100 text-xs sm:text-sm">
                  Customize Image File Size
                </h4>
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                    isPng
                      ? 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                      : settings.targetSizeEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {isPng
                    ? 'Lossless PNG'
                    : settings.targetSizeEnabled
                      ? `${targetKB} KB Target`
                      : 'Quality Mode'}
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                {isPng
                  ? 'PNG uses lossless compression; switch to WebP or JPEG to enforce exact KB targets'
                  : 'Target exact kilobytes (KB) to accelerate web load times and Core Web Vitals'}
              </p>
            </div>
          </div>

          <button
            id="target-size-toggle-btn"
            type="button"
            disabled={isPng}
            title={
              isPng
                ? 'Target KB compression is available for WebP and JPEG formats'
                : 'Toggle exact target file size optimizer'
            }
            onClick={() => onChange({ targetSizeEnabled: !settings.targetSizeEnabled })}
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isPng
                ? 'bg-neutral-800/60 opacity-50 cursor-not-allowed'
                : settings.targetSizeEnabled
                  ? 'bg-emerald-500 cursor-pointer'
                  : 'bg-neutral-800 cursor-pointer'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                !isPng && settings.targetSizeEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Live File Size Inspection Cards: "How many KB in image" */}
        <div className="grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-neutral-900/90 border border-neutral-800 text-center">
          <div className="p-1.5 rounded-lg bg-neutral-950/60">
            <span className="text-[9px] uppercase tracking-wider text-neutral-400 block font-medium">
              Original KB
            </span>
            <span className="font-mono text-white text-xs font-bold mt-0.5 block truncate">
              {originalKB ? `${originalKB.toLocaleString()} KB` : '—'}
            </span>
            <span className="text-[9px] text-neutral-400">Source screenshot</span>
          </div>

          <div className="p-1.5 rounded-lg bg-neutral-950/60 border border-emerald-500/20">
            <span className="text-[9px] uppercase tracking-wider text-emerald-400 block font-medium">
              Target KB
            </span>
            <span className="font-mono text-emerald-400 text-xs font-bold mt-0.5 block truncate">
              {isPng ? 'Lossless' : settings.targetSizeEnabled ? `${targetKB} KB` : 'Auto'}
            </span>
            <span className="text-[9px] text-neutral-400">
              {isPng ? 'PNG native' : settings.targetSizeEnabled ? 'Enforced' : 'Uncapped'}
            </span>
          </div>

          <div className="p-1.5 rounded-lg bg-neutral-950/60">
            <span className="text-[9px] uppercase tracking-wider text-neutral-400 block font-medium">
              Output KB
            </span>
            <span
              className={`font-mono text-xs font-bold mt-0.5 block truncate ${
                processedKB ? 'text-emerald-400' : 'text-neutral-400'
              }`}
            >
              {processedKB ? `${processedKB} KB` : 'Pending'}
            </span>
            <span className="text-[9px] text-neutral-400">
              {processedKB ? 'Ready to export' : 'Run optimize'}
            </span>
          </div>
        </div>

        {/* Lossless PNG notice OR interactive Target KB controls */}
        {isPng ? (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 text-[10px] text-neutral-300">
            <Info className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              PNG preserves 100% lossless pixel clarity and alpha transparency. To reduce file size
              further in PNG, pick a smaller pixel resolution above, or switch Output Format to{' '}
              <strong className="text-white">WebP</strong> or{' '}
              <strong className="text-white">JPEG</strong> for Target KB control.
            </span>
          </div>
        ) : (
          <>
            {/* Dynamic File Size Reduction Gauge */}
            {originalKB && originalKB > targetKB && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <TrendingDown className="h-3 w-3" />
                    <span>Estimated saving: ~{Math.round(originalKB - targetKB)} KB</span>
                  </span>
                  <span className="font-mono text-neutral-300 font-bold">
                    {estimatedSavingsPercent}% lighter
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden flex">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(5, Math.min(100, Math.round((targetKB / originalKB) * 100)))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Interactive Controls (always accessible for WebP & JPEG) */}
            <div className="space-y-2 pt-1 border-t border-neutral-800/80">
              <div className="flex items-center justify-between text-[11px] text-neutral-300 font-semibold">
                <span>Quick Target Presets (KB)</span>
                <span className="text-[10px] text-neutral-400 font-normal">Click to set target</span>
              </div>

              {/* Preset Buttons Grid */}
              <div className="grid grid-cols-3 gap-1.5">
                {TARGET_SIZE_GUIDES.map((item) => {
                  const isSelected = settings.targetSizeEnabled && targetKB === item.kb;
                  return (
                    <button
                      key={item.kb}
                      id={`target-preset-kb-${item.kb}`}
                      type="button"
                      onClick={() =>
                        onChange({
                          targetSizeEnabled: true,
                          targetSizeBytes: item.kb * 1024,
                        })
                      }
                      className={`flex flex-col items-start p-1.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40 shadow-sm'
                          : 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-800'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-mono font-bold text-xs">{item.label}</span>
                        {isSelected && <Check className="h-3 w-3 text-emerald-400" />}
                      </div>
                      <span className="text-[9px] text-neutral-400 truncate mt-0.5">{item.tag}</span>
                    </button>
                  );
                })}
              </div>

              {/* Interactive KB Slider & Custom Input */}
              <div className="p-2.5 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-300">Custom Target Weight</span>
                  <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-0.5">
                    <input
                      id="target-size-custom-input"
                      type="number"
                      min="20"
                      max="2000"
                      step="10"
                      value={targetKB}
                      onChange={(e) => {
                        const val = Math.max(20, Math.min(2000, parseInt(e.target.value) || 200));
                        onChange({
                          targetSizeEnabled: true,
                          targetSizeBytes: val * 1024,
                        });
                      }}
                      className="w-14 bg-transparent text-emerald-400 font-mono text-xs font-bold focus:outline-none"
                    />
                    <span className="text-[10px] text-neutral-400 font-mono">KB</span>
                  </div>
                </div>

                {/* Slider */}
                <input
                  id="target-size-kb-slider"
                  type="range"
                  min="20"
                  max="1000"
                  step="10"
                  value={targetKB}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    onChange({
                      targetSizeEnabled: true,
                      targetSizeBytes: val * 1024,
                    });
                  }}
                  className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-neutral-400 font-mono">
                  <span>20 KB (Ultra-Light)</span>
                  <span className="text-emerald-400 font-bold">{targetKB} KB</span>
                  <span>1,000 KB (Max)</span>
                </div>
              </div>

              {/* "How many KB in image" Educational Guide */}
              <div className="rounded-xl border border-neutral-800/80 bg-neutral-900/40 overflow-hidden">
                <button
                  id="toggle-kb-guide-btn"
                  type="button"
                  onClick={() => setShowKbGuide((prev) => !prev)}
                  className="w-full flex items-center justify-between p-2 text-[11px] text-neutral-300 hover:text-white transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
                    <span>How many KB should an image be?</span>
                  </span>
                  {showKbGuide ? (
                    <ChevronUp className="h-3.5 w-3.5 text-neutral-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  )}
                </button>

                {showKbGuide && (
                  <div className="p-2.5 pt-0 text-[10px] text-neutral-400 space-y-2 border-t border-neutral-800/60 mt-1">
                    <p>
                      <strong className="text-neutral-200">1,024 KB = 1 MB.</strong> Reducing image weight
                      directly cuts page load time, reduces mobile data consumption, and improves Google
                      Lighthouse Core Web Vitals.
                    </p>
                    <div className="space-y-1 font-mono text-[10px]">
                      <div className="flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold shrink-0">&lt; 100 KB:</span>
                        <span>Best for quick-loading gallery cards & mobile app previews</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold shrink-0">100 - 200 KB:</span>
                        <span>The ideal sweet spot for website screenshots (sharp text & fast download)</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-emerald-400 font-bold shrink-0">200 - 400 KB:</span>
                        <span>Great for high-DPI 2× Retina screens and rich UI screenshots</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <span className="text-neutral-400 font-bold shrink-0">&gt; 500 KB:</span>
                        <span>Heavier hero banners; generally unneeded for thumbnail cards</span>
                      </div>
                    </div>
                    <p className="text-[9px] text-neutral-400 italic pt-1 border-t border-neutral-800">
                      Tip: When the Target Optimizer is turned on, our client-side engine uses a binary
                      search loop over 5–7 passes to achieve the closest possible match to your requested KB.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* 5. Sharpening Filter */}
      <div className="space-y-1.5">
        <label className="flex items-center justify-between text-neutral-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-neutral-400" />
            Sharpening Filter
          </span>
          <span className="text-[11px] text-neutral-400 font-normal">
            Enhances text clarity after resizing
          </span>
        </label>

        <div className="grid grid-cols-5 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 text-center">
          {(['auto', 'off', 'low', 'medium', 'high'] as SharpenLevel[]).map((level) => (
            <button
              key={level}
              id={`sharpen-level-${level}`}
              type="button"
              onClick={() => onChange({ sharpen: level })}
              className={`py-1 rounded-lg capitalize text-xs transition-colors ${
                settings.sharpen === level
                  ? 'bg-neutral-800 text-white font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Baseline Quality & Compression Mode (WebP & JPEG when Target Size is disabled) */}
      {!isPng && !settings.targetSizeEnabled && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-neutral-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-neutral-400" />
              {formatLabel} Quality & Compression
            </span>
            <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-0.5">
              <button
                id="quality-mode-auto-btn"
                type="button"
                onClick={() => onChange({ qualityMode: 'auto' })}
                className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                  settings.qualityMode === 'auto'
                    ? 'bg-neutral-800 text-emerald-400 font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Auto
              </button>
              <button
                id="quality-mode-manual-btn"
                type="button"
                onClick={() => onChange({ qualityMode: 'manual' })}
                className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                  settings.qualityMode === 'manual'
                    ? 'bg-neutral-800 text-white font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Manual
              </button>
            </div>
          </div>

          {/* Manual Quality Slider */}
          {settings.qualityMode === 'manual' && (
            <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span>Compression Level</span>
                <span className="font-mono text-emerald-400 font-bold">{settings.quality}%</span>
              </div>
              <input
                id="quality-slider"
                type="range"
                min="10"
                max="100"
                step="1"
                value={settings.quality}
                onChange={(e) => onChange({ quality: parseInt(e.target.value) })}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
              />
              <div className="flex justify-between text-[9px] text-neutral-500 font-mono">
                <span>Small Size (10%)</span>
                <span>Balanced (80%)</span>
                <span>Lossless-like (100%)</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. Privacy & Metadata */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950 border border-neutral-800/80">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          <div>
            <p className="font-semibold text-neutral-200">Strip Image Metadata (EXIF)</p>
            <p className="text-[10px] text-neutral-400">
              Removes camera, location, and software tags for privacy & lower KB
            </p>
          </div>
        </div>
        <button
          id="remove-metadata-toggle-btn"
          type="button"
          onClick={() => onChange({ removeMetadata: !settings.removeMetadata })}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            settings.removeMetadata ? 'bg-emerald-500' : 'bg-neutral-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
              settings.removeMetadata ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* 8. Output Filename */}
      <div className="space-y-1">
        <label className="flex items-center justify-between text-neutral-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <FileCode className="h-3.5 w-3.5 text-neutral-400" />
            Output Filename
          </span>
          <span className="text-[10px] font-mono text-emerald-400">{formatExt}</span>
        </label>
        <div className="flex items-center rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-1.5">
          <input
            id="output-filename-input"
            type="text"
            value={filenameBaseValue}
            onChange={(e) => onChange({ customFilename: e.target.value })}
            placeholder="e.g. homepage-screenshot"
            className="w-full bg-transparent text-white font-mono text-xs focus:outline-none"
          />
          <span className="text-neutral-500 font-mono text-xs shrink-0">{formatExt}</span>
        </div>
      </div>
    </div>
  );
};
