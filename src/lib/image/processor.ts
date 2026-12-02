import { ProcessedResult, ThumbnailSettings } from '../../types';
import { calculateCropRect, calculateOutputDimensions, detectSmartCropFocus, getAspectRatioValue } from './crop';
import { sanitizeFilename } from './naming';
import { applySharpenToCanvas } from './sharpen';
import { canvasToWebPBlob, optimizeWebPToTargetSize } from './targetSize';

/**
 * Loads an image from File or Object URL into an HTMLImageElement
 */
export function loadImageElement(source: File | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = typeof source === 'string' ? source : URL.createObjectURL(source);

    img.onload = () => {
      if (typeof source !== 'string') {
        URL.revokeObjectURL(url);
      }
      resolve(img);
    };

    img.onerror = () => {
      if (typeof source !== 'string') {
        URL.revokeObjectURL(url);
      }
      reject(new Error('Failed to decode image. The file may be corrupt or an unsupported format.'));
    };

    img.src = url;
  });
}

/**
 * Main 100% client-side image processing pipeline:
 * Crop -> Resize -> Sharpen -> WebP Encode -> Target Size Optimize -> Metrics
 */
export async function processThumbnail(
  file: File,
  settings: ThumbnailSettings,
  smartCropCenter?: { x: number; y: number }
): Promise<ProcessedResult> {
  const startTime = performance.now();

  // 1. Decode image
  const img = await loadImageElement(file);
  const sourceWidth = img.naturalWidth;
  const sourceHeight = img.naturalHeight;

  if (sourceWidth === 0 || sourceHeight === 0) {
    throw new Error('Image has zero dimensions.');
  }

  // 2. Aspect Ratio & Crop coordinates
  const targetRatio = getAspectRatioValue(settings.aspectRatio, settings.customRatio);

  // Determine focus center
  let focusPosition = settings.cropPosition;
  if (settings.cropMode === 'auto') {
    focusPosition = smartCropCenter || detectSmartCropFocus(img);
  }

  const cropRect = calculateCropRect(
    sourceWidth,
    sourceHeight,
    targetRatio,
    focusPosition,
    settings.cropZoom
  );

  // 3. Output dimensions
  const dims = calculateOutputDimensions(settings.outputWidth, targetRatio, settings.isRetina);
  const isUpscaled = dims.width > cropRect.sourceWidth || dims.height > cropRect.sourceHeight;

  // 4. Create high-performance canvas
  const canvas = document.createElement('canvas');
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext('2d', { alpha: true });

  if (!ctx) {
    throw new Error('Could not create canvas 2D rendering context.');
  }

  // Clear canvas to ensure transparent background is preserved
  ctx.clearRect(0, 0, dims.width, dims.height);

  // High quality image smoothing for crisp thumbnail downscaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Draw cropped and resized portion
  ctx.drawImage(
    img,
    cropRect.sourceX,
    cropRect.sourceY,
    cropRect.sourceWidth,
    cropRect.sourceHeight,
    0,
    0,
    dims.width,
    dims.height
  );

  // 5. Sharpening filter
  if (settings.sharpen !== 'off') {
    applySharpenToCanvas(ctx, dims.width, dims.height, settings.sharpen, isUpscaled);
  }

  // 6. Encode WebP with Auto / Manual / Target Size
  let finalBlob: Blob;
  let actualQuality = settings.quality;
  let targetDiff: number | undefined;

  if (settings.targetSizeEnabled && settings.targetSizeBytes > 0) {
    const opt = await optimizeWebPToTargetSize(canvas, settings.targetSizeBytes);
    finalBlob = opt.blob;
    actualQuality = opt.actualQuality;
    targetDiff = opt.targetDifferenceBytes;
  } else {
    // Quality Mode
    let qualityDecimal = settings.quality / 100;
    if (settings.qualityMode === 'auto') {
      // Intelligently pick quality based on output dimensions:
      // Smaller icons can use slightly higher quality for sharp text (85%),
      // Large 1600px can use 78% for superior compression without perceptual artifacts
      qualityDecimal = dims.width >= 1200 ? 0.78 : dims.width >= 800 ? 0.82 : 0.86;
      actualQuality = Math.round(qualityDecimal * 100);
    }
    finalBlob = await canvasToWebPBlob(canvas, qualityDecimal);
  }

  const processingTimeMs = Math.round(performance.now() - startTime);
  const objectUrl = URL.createObjectURL(finalBlob);

  // Filename
  const filename = settings.customFilename
    ? sanitizeFilename(settings.customFilename)
    : sanitizeFilename(file.name);

  // Calculation of savings
  const savedBytes = file.size - finalBlob.size;
  const savedPercentage = Math.round(Math.max(0, (savedBytes / file.size) * 100));

  // Release canvas
  canvas.width = 0;
  canvas.height = 0;

  return {
    blob: finalBlob,
    objectUrl,
    filename,
    width: dims.width,
    height: dims.height,
    fileSizeBytes: finalBlob.size,
    originalSizeBytes: file.size,
    savedPercentage,
    actualQuality,
    targetDifferenceBytes: targetDiff,
    processingTimeMs,
  };
}
