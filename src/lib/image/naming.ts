/**
 * Sanitizes a filename into a clean, web-safe kebab-case .webp filename.
 * Handles duplicate collisions within a batch.
 */
export function sanitizeFilename(originalName: string): string {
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

  return `${clean}.webp`;
}

/**
 * Ensures unique filenames in a collection by appending -2, -3 etc. if needed.
 */
export function ensureUniqueFilenames(filenames: string[]): string[] {
  const counts = new Map<string, number>();
  return filenames.map((name) => {
    const base = name.endsWith('.webp') ? name.slice(0, -5) : name;
    const count = counts.get(base) || 0;
    counts.set(base, count + 1);

    if (count === 0) {
      return `${base}.webp`;
    }
    return `${base}-${count + 1}.webp`;
  });
}
