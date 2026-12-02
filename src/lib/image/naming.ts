import { OutputFormat } from '../../types';
import { getFormatExtension } from '../constants';

/**
 * Sanitizes a filename into a clean, web-safe kebab-case filename
 * with the dynamically selected output format extension (.webp, .jpg, .png).
 */
export function sanitizeFilename(
  originalName: string,
  format: OutputFormat = 'webp'
): string {
  // Strip existing extension
  const lastDotIndex = originalName.lastIndexOf('.');
  const baseName = lastDotIndex !== -1 ? originalName.slice(0, lastDotIndex) : originalName;

  // Clean characters: lowercase, replace spaces & underscores with hyphens
  let clean = baseName
    .toLowerCase()
    .trim()
    // Replace spaces, underscores and dots with hyphens
    .replace(/[\s_.]+/g, '-')
    // Remove unsafe characters (keep alphanumerics and hyphens)
    .replace(/[^a-z0-9-]/g, '')
    // Collapse multiple hyphens
    .replace(/-+/g, '-')
    // Trim hyphens from ends
    .replace(/^-+|-+$/g, '');

  if (!clean) {
    clean = 'thumbnail';
  }

  const ext = getFormatExtension(format);
  return `${clean}${ext}`;
}

/**
 * Ensures unique filenames in a collection by appending -2, -3 etc. if needed,
 * while preserving each file's dynamic extension (.webp, .jpg, .png).
 */
export function ensureUniqueFilenames(filenames: string[]): string[] {
  const counts = new Map<string, number>();
  return filenames.map((name) => {
    const lastDot = name.lastIndexOf('.');
    const hasExt = lastDot > 0;
    const base = hasExt ? name.slice(0, lastDot) : name;
    const ext = hasExt ? name.slice(lastDot) : '.webp';
    const key = `${base}${ext}`.toLowerCase();

    const count = counts.get(key) || 0;
    counts.set(key, count + 1);

    if (count === 0) {
      return `${base}${ext}`;
    }
    return `${base}-${count + 1}${ext}`;
  });
}
