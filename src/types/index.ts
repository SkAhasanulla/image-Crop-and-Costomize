export type AspectRatioPreset =
  | '47/80'
  | '3/4'
  | '16:9'
  | '1.91:1'
  | '1:1'
  | '7:4'
  | '1:1.734'
  | 'custom';

export type OutputFormat = 'webp' | 'jpeg' | 'png';

export type SharpenLevel = 'off' | 'auto' | 'low' | 'medium' | 'high';

export type QualityMode = 'auto' | 'manual';

export interface CustomRatio {
  width: number;
  height: number;
}

export interface ResolutionPreset {
  width: number;
  height: number;
}

export interface ThumbnailSettings {
  aspectRatio: AspectRatioPreset;
  customRatio: CustomRatio;
  outputWidth: number; // e.g. 940
  outputFormat: OutputFormat;
  isRetina: boolean; // 2x
  cropMode: 'auto' | 'manual';
  cropPosition: { x: number; y: number }; // normalized 0 to 1
  cropZoom: number; // 1 to 3
  sharpen: SharpenLevel;
  qualityMode: QualityMode;
  quality: number; // 10 to 100, default 80
  targetSizeEnabled: boolean;
  targetSizeBytes: number; // in bytes, e.g. 200 * 1024
  removeMetadata: boolean;
  customFilename?: string;
}

export type ProcessingStatus = 'idle' | 'processing' | 'optimized' | 'error';

export interface ProcessedResult {
  blob: Blob;
  objectUrl: string;
  filename: string;
  outputFormat: OutputFormat;
  width: number;
  height: number;
  fileSizeBytes: number;
  originalSizeBytes: number;
  savedPercentage: number;
  actualQuality: number;
  targetDifferenceBytes?: number;
  processingTimeMs: number;
}

export interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  originalName: string;
  originalWidth: number;
  originalHeight: number;
  originalSizeBytes: number;
  fileType: string;
  status: ProcessingStatus;
  statusMessage?: string;
  customSettings?: ThumbnailSettings;
  result?: ProcessedResult;
  smartCropCenter?: { x: number; y: number };
}

export interface PresetOption {
  id: AspectRatioPreset;
  label: string;
  ratioWidth: number;
  ratioHeight: number;
  description: string;
  category?: 'blogger' | 'standard' | 'custom';
  badge?: string;
}
