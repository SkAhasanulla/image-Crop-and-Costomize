import { AspectRatioPreset, CustomRatio, ResolutionPreset } from '../../types';
import { ASPECT_RATIO_RESOLUTION_PRESETS, OUTPUT_WIDTH_PRESETS } from '../constants';

export interface CropRect {
  sourceX: number;
  sourceY: number;
  sourceWidth: number;
  sourceHeight: number;
}

/**
 * Calculates aspect ratio decimal (width / height)
 */
export function getAspectRatioValue(
  preset: AspectRatioPreset,
  customRatio: CustomRatio
): number {
  switch (preset) {
    case '47/80':
      return 47 / 80; // 0.5875 (~1:1.7021)
    case '3/4':
      return 3 / 4; // 0.75
    case '1:1.734':
      return 1 / 1.734;
    case '16:9':
      return 16 / 9;
    case '1.91:1':
      return 1200 / 630; // ~1.9047 standard Open Graph / Google Discover
    case '1:1':
      return 1;
    case '7:4':
      return 7 / 4; // 1.75 Blogger popular posts / widget
    case 'custom': {
      const w = Math.max(0.01, customRatio.width || 1);
      const h = Math.max(0.01, customRatio.height || 1);
      return w / h;
    }
    default:
      return 47 / 80;
  }
}

/**
 * Returns selectable pixel resolution presets ordered from smallest to largest
 * strictly matching the selected aspect ratio.
 */
export function getResolutionPresetsForRatio(
  preset: AspectRatioPreset,
  customRatio: CustomRatio
): ResolutionPreset[] {
  if (preset !== 'custom') {
    return ASPECT_RATIO_RESOLUTION_PRESETS[preset];
  }
  const ratio = getAspectRatioValue(preset, customRatio);
  return OUTPUT_WIDTH_PRESETS.map((width) => ({
    width,
    height: Math.max(1, Math.round(width / ratio)),
  }));
}

/**
 * Client-side visual heuristic for website screenshots:
 * Analyzes vertical edge density on a small downscaled canvas
 * to detect the most informative region (hero section, headline, prominent visuals)
 * rather than blank margins or empty footers.
 */
export function detectSmartCropFocus(img: HTMLImageElement): { x: number; y: number } {
  try {
    const sampleWidth = 100;
    const sampleHeight = Math.min(250, Math.round((sampleWidth * img.naturalHeight) / img.naturalWidth));
    const canvas = document.createElement('canvas');
    canvas.width = sampleWidth;
    canvas.height = sampleHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { x: 0.5, y: 0.2 }; // Default top-biased for websites

    ctx.drawImage(img, 0, 0, sampleWidth, sampleHeight);
    const data = ctx.getImageData(0, 0, sampleWidth, sampleHeight).data;

    // Calculate vertical slice gradient variance
    const sliceCount = 10;
    const sliceHeight = Math.floor(sampleHeight / sliceCount);
    const sliceScores: number[] = [];

    for (let s = 0; s < sliceCount; s++) {
      let score = 0;
      const startY = s * sliceHeight;
      const endY = Math.min(sampleHeight - 1, startY + sliceHeight);

      for (let y = startY; y < endY; y++) {
        for (let x = 1; x < sampleWidth - 1; x++) {
          const idx = (y * sampleWidth + x) * 4;
          const idxNext = (y * sampleWidth + x + 1) * 4;
          // Simple color diff / edge gradient
          const diff =
            Math.abs(data[idx] - data[idxNext]) +
            Math.abs(data[idx + 1] - data[idxNext + 1]) +
            Math.abs(data[idx + 2] - data[idxNext + 2]);
          score += diff;
        }
      }
      // Slightly boost top 1-3 slices because website hero is naturally at the top
      const topBias = s === 0 ? 1.3 : s === 1 ? 1.4 : s === 2 ? 1.2 : 0.9;
      sliceScores.push(score * topBias);
    }

    // Find highest scoring slice
    let bestSlice = 1;
    let maxScore = -1;
    for (let s = 0; s < sliceScores.length; s++) {
      if (sliceScores[s] > maxScore) {
        maxScore = sliceScores[s];
        bestSlice = s;
      }
    }

    const normalizedY = (bestSlice + 0.5) / sliceCount;
    // Clamp to reasonable website view range [0.15, 0.6]
    return {
      x: 0.5,
      y: Math.max(0.12, Math.min(0.65, normalizedY)),
    };
  } catch {
    return { x: 0.5, y: 0.25 };
  }
}

/**
 * Calculates the exact source rectangle to crop from the original image
 * without stretching or distorting.
 */
export function calculateCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetRatio: number, // target width / target height
  position: { x: number; y: number }, // 0..1 normalized focus center
  zoom: number = 1 // 1..3
): CropRect {
  const sourceRatio = sourceWidth / sourceHeight;
  let baseCropWidth: number;
  let baseCropHeight: number;

  if (sourceRatio > targetRatio) {
    // Source is wider than target: height is bound, width is cropped
    baseCropHeight = sourceHeight;
    baseCropWidth = sourceHeight * targetRatio;
  } else {
    // Source is taller than target: width is bound, height is cropped
    baseCropWidth = sourceWidth;
    baseCropHeight = sourceWidth / targetRatio;
  }

  // Apply zoom (zoom > 1 crops tighter into the image)
  const clampedZoom = Math.max(1, Math.min(5, zoom));
  const finalCropWidth = baseCropWidth / clampedZoom;
  const finalCropHeight = baseCropHeight / clampedZoom;

  // Center based on position (x: 0..1, y: 0..1)
  const maxOriginX = Math.max(0, sourceWidth - finalCropWidth);
  const maxOriginY = Math.max(0, sourceHeight - finalCropHeight);

  // position (0.5, 0.5) centers the crop
  const targetCenterX = position.x * sourceWidth;
  const targetCenterY = position.y * sourceHeight;

  const rawOriginX = targetCenterX - finalCropWidth / 2;
  const rawOriginY = targetCenterY - finalCropHeight / 2;

  // Clamp within image bounds
  const clampedX = Math.max(0, Math.min(maxOriginX, rawOriginX));
  const clampedY = Math.max(0, Math.min(maxOriginY, rawOriginY));

  return {
    sourceX: Math.round(clampedX),
    sourceY: Math.round(clampedY),
    sourceWidth: Math.round(finalCropWidth),
    sourceHeight: Math.round(finalCropHeight),
  };
}

/**
 * Calculates exact output dimensions based on requested width, ratio and 2x retina
 */
export function calculateOutputDimensions(
  requestedWidth: number,
  targetRatio: number,
  isRetina: boolean
): { width: number; height: number } {
  const multiplier = isRetina ? 2 : 1;
  const finalWidth = Math.round(requestedWidth * multiplier);
  const finalHeight = Math.round(finalWidth / targetRatio);

  return {
    width: Math.max(1, finalWidth),
    height: Math.max(1, finalHeight),
  };
}
