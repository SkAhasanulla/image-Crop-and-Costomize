import { SharpenLevel } from '../../types';

/**
 * Applies a 3x3 convolution sharpening filter to a canvas 2D context.
 * Uses unsharp masking convolution kernel.
 */
export function applySharpenToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  level: SharpenLevel,
  isUpscaled = false
): void {
  if (level === 'off') return;

  // Resolve 'auto': if upscaled, use medium; if downscaled significantly, use low/auto; otherwise low
  let effectiveLevel: 'low' | 'medium' | 'high' = 'low';
  if (level === 'auto') {
    effectiveLevel = isUpscaled ? 'medium' : 'low';
  } else {
    effectiveLevel = level;
  }

  // Weight strength
  let strength = 0.25; // low
  if (effectiveLevel === 'medium') strength = 0.55;
  if (effectiveLevel === 'high') strength = 0.95;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const output = ctx.createImageData(width, height);
    const outData = output.data;

    // Kernel:
    //  0, -a,  0
    // -a, 1+4a, -a
    //  0, -a,  0
    const a = strength;
    const center = 1 + 4 * a;

    // Process pixels (skip borders to preserve edge integrity)
    for (let y = 1; y < height - 1; y++) {
      const yOffset = y * width * 4;
      const yPrev = (y - 1) * width * 4;
      const yNext = (y + 1) * width * 4;

      for (let x = 1; x < width - 1; x++) {
        const i = yOffset + x * 4;
        const iUp = yPrev + x * 4;
        const iDown = yNext + x * 4;
        const iLeft = yOffset + (x - 1) * 4;
        const iRight = yOffset + (x + 1) * 4;

        for (let c = 0; c < 3; c++) {
          const val =
            data[i + c] * center -
            (data[iUp + c] + data[iDown + c] + data[iLeft + c] + data[iRight + c]) * a;
          outData[i + c] = val < 0 ? 0 : val > 255 ? 255 : val;
        }
        // Alpha unchanged
        outData[i + 3] = data[i + 3];
      }
    }

    // Fill border pixels from original
    for (let x = 0; x < width; x++) {
      const top = x * 4;
      const bottom = (height - 1) * width * 4 + x * 4;
      for (let c = 0; c < 4; c++) {
        outData[top + c] = data[top + c];
        outData[bottom + c] = data[bottom + c];
      }
    }
    for (let y = 0; y < height; y++) {
      const left = y * width * 4;
      const right = y * width * 4 + (width - 1) * 4;
      for (let c = 0; c < 4; c++) {
        outData[left + c] = data[left + c];
        outData[right + c] = data[right + c];
      }
    }

    ctx.putImageData(output, 0, 0);
  } catch (err) {
    console.warn('Canvas sharpen skipped (e.g. security/memory):', err);
  }
}
