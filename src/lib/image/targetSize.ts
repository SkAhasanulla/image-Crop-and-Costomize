/**
 * Encodes canvas to WebP blob with specified quality (0.01 to 1.0)
 */
export function canvasToWebPBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode canvas to WebP'));
        }
      },
      'image/webp',
      Math.max(0.05, Math.min(1.0, quality))
    );
  });
}

export interface OptimizeResult {
  blob: Blob;
  actualQuality: number;
  actualSizeBytes: number;
  targetDifferenceBytes: number;
  iterations: number;
}

/**
 * Optimizes WebP quality via binary search to get as close to targetSizeBytes as possible.
 * Runs 5 to 7 iterations maximum.
 */
export async function optimizeWebPToTargetSize(
  canvas: HTMLCanvasElement,
  targetSizeBytes: number,
  maxIterations = 6
): Promise<OptimizeResult> {
  let lowQ = 0.1;
  let highQ = 0.95;
  let bestBlob: Blob | null = null;
  let bestQuality = 0.8;
  let minDiff = Infinity;
  let iterations = 0;

  // First try default 0.8
  const initialBlob = await canvasToWebPBlob(canvas, 0.8);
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
    const blob = await canvasToWebPBlob(canvas, currentQ);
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

  return {
    blob: bestBlob || initialBlob,
    actualQuality: Math.round(bestQuality * 100),
    actualSizeBytes: (bestBlob || initialBlob).size,
    targetDifferenceBytes: (bestBlob || initialBlob).size - targetSizeBytes,
    iterations,
  };
}
