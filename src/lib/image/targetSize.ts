import { OutputFormat } from '../../types';
import { getFormatLabel, getFormatMimeType } from '../constants';

/**
 * Encodes canvas to WebP, JPEG, or PNG blob.
 * Quality (0.05 to 1.0) is applied for WebP and JPEG; PNG is always lossless.
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat = 'webp',
  quality: number = 0.85
): Promise<Blob> {
  const mimeType = getFormatMimeType(format);
  const label = getFormatLabel(format);

  return new Promise((resolve, reject) => {
    const callback = (blob: Blob | null) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error(`Failed to encode canvas to ${label}`));
      }
    };

    if (format === 'png') {
      canvas.toBlob(callback, mimeType);
    } else {
      canvas.toBlob(callback, mimeType, Math.max(0.05, Math.min(1.0, quality)));
    }
  });
}

/**
 * Backwards-compatible helper for WebP encoding.
 */
export function canvasToWebPBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return canvasToBlob(canvas, 'webp', quality);
}

export interface OptimizeResult {
  blob: Blob;
  actualQuality: number;
  actualSizeBytes: number;
  targetDifferenceBytes: number;
  iterations: number;
}

/**
 * Optimizes WebP or JPEG quality via binary search to get as close to targetSizeBytes as possible.
 * For lossless PNG, encodes cleanly in a single pass.
 */
export async function optimizeToTargetSize(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  targetSizeBytes: number,
  maxIterations = 6
): Promise<OptimizeResult> {
  // PNG is lossless; browser toBlob ignores quality, so encode once cleanly
  if (format === 'png') {
    const blob = await canvasToBlob(canvas, 'png', 1);
    return {
      blob,
      actualQuality: 100,
      actualSizeBytes: blob.size,
      targetDifferenceBytes: blob.size - targetSizeBytes,
      iterations: 1,
    };
  }

  let lowQ = 0.08;
  let highQ = 0.96;
  let bestBlob: Blob | null = null;
  let bestQuality = 0.8;
  let minDiff = Infinity;
  let iterations = 0;

  // First try default 0.8
  const initialBlob = await canvasToBlob(canvas, format, 0.8);
  bestBlob = initialBlob;
  bestQuality = 0.8;
  minDiff = Math.abs(initialBlob.size - targetSizeBytes);

  if (initialBlob.size <= targetSizeBytes * 1.05 && initialBlob.size >= targetSizeBytes * 0.95) {
    return {
      blob: initialBlob,
      actualQuality: 80,
      actualSizeBytes: initialBlob.size,
      targetDifferenceBytes: initialBlob.size - targetSizeBytes,
      iterations: 1,
    };
  }

  if (initialBlob.size > targetSizeBytes) {
    highQ = 0.8;
  } else {
    lowQ = 0.8;
  }

  for (let i = 0; i < maxIterations; i++) {
    iterations++;
    const currentQ = (lowQ + highQ) / 2;
    const blob = await canvasToBlob(canvas, format, currentQ);
    const diff = Math.abs(blob.size - targetSizeBytes);

    if (diff < minDiff) {
      minDiff = diff;
      bestBlob = blob;
      bestQuality = currentQ;
    }

    // Stop early if within 3% tolerance
    if (diff / targetSizeBytes < 0.03) {
      break;
    }

    if (blob.size > targetSizeBytes) {
      highQ = currentQ;
    } else {
      lowQ = currentQ;
    }

    // Yield control slightly so UI thread doesn't choke
    if (i % 2 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const chosenBlob = bestBlob || initialBlob;
  return {
    blob: chosenBlob,
    actualQuality: Math.round(bestQuality * 100),
    actualSizeBytes: chosenBlob.size,
    targetDifferenceBytes: chosenBlob.size - targetSizeBytes,
    iterations,
  };
}

/**
 * Backwards-compatible wrapper for WebP target size optimization.
 */
export async function optimizeWebPToTargetSize(
  canvas: HTMLCanvasElement,
  targetSizeBytes: number,
  maxIterations = 6
): Promise<OptimizeResult> {
  return optimizeToTargetSize(canvas, 'webp', targetSizeBytes, maxIterations);
}
