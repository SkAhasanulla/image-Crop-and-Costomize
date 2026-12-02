import JSZip from 'jszip';
import { ProcessedResult } from '../../types';
import { ensureUniqueFilenames } from './naming';

/**
 * Creates a client-side ZIP archive of all processed WebP thumbnails
 * and triggers immediate browser download.
 */
export async function downloadAllAsZip(
  results: ProcessedResult[],
  zipFilename = 'advance-thumbnail-maker-export.zip'
): Promise<void> {
  if (results.length === 0) return;

  const zip = new JSZip();
  const rawFilenames = results.map((r) => r.filename);
  const uniqueFilenames = ensureUniqueFilenames(rawFilenames);

  // Add each blob to the zip
  results.forEach((item, index) => {
    const filename = uniqueFilenames[index];
    zip.file(filename, item.blob);
  });

  // Generate zip blob in browser
  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  // Trigger download
  const downloadUrl = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = zipFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Revoke object URL after delay
  setTimeout(() => {
    URL.revokeObjectURL(downloadUrl);
  }, 4000);
}

/**
 * Triggers a direct download of a single processed image
 */
export function downloadSingleImage(result: ProcessedResult): void {
  const link = document.createElement('a');
  link.href = result.objectUrl;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
