import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { MAX_BATCH_IMAGES } from '../lib/constants';
import { generateSampleWebsiteScreenshot } from '../lib/image/sampleImages';

interface UploadDropzoneProps {
  onFilesAdded: (files: File[]) => void;
  currentCount: number;
  compact?: boolean;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onFilesAdded,
  currentCount,
  compact = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remainingSlots = MAX_BATCH_IMAGES - currentCount;

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);

    const validExtensions = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    const filesArray = Array.from(fileList);

    // Validate type
    const validFiles = filesArray.filter((f) => validExtensions.includes(f.type) || f.type.startsWith('image/'));

    if (validFiles.length === 0) {
      setErrorMessage('Please upload valid image files (PNG, JPG, WebP, or GIF).');
      return;
    }

    if (currentCount + validFiles.length > MAX_BATCH_IMAGES) {
      setErrorMessage(
        `Batch limit is ${MAX_BATCH_IMAGES} images. Only adding first ${remainingSlots} image(s).`
      );
    }

    const filesToAdd = validFiles.slice(0, remainingSlots);
    if (filesToAdd.length > 0) {
      onFilesAdded(filesToAdd);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const loadSample = async (type: 'saas' | 'portfolio' | 'ecommerce') => {
    if (remainingSlots <= 0) {
      setErrorMessage(`Queue is full (max ${MAX_BATCH_IMAGES} images). Remove an image to add more.`);
      return;
    }
    setIsGeneratingSample(true);
    try {
      const sampleFile = await generateSampleWebsiteScreenshot(type);
      onFilesAdded([sampleFile]);
    } catch {
      setErrorMessage('Failed to generate sample screenshot.');
    } finally {
      setIsGeneratingSample(false);
    }
  };

  if (compact) {
    return (
      <div
        id="compact-upload-dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex items-center justify-between p-3 rounded-xl border border-dashed transition-all cursor-pointer ${
          isDragging
            ? 'border-emerald-400 bg-emerald-500/10 scale-[1.01]'
            : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700 hover:bg-neutral-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-neutral-800 text-emerald-400">
            <UploadCloud className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-200">
              Add more screenshots ({currentCount}/{MAX_BATCH_IMAGES})
            </p>
            <p className="text-[11px] text-neutral-400">Drop files or click to browse</p>
          </div>
        </div>
        <button
          type="button"
          className="px-2.5 py-1 text-xs font-medium rounded-lg bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700"
        >
          Browse
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div
        id="main-upload-dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative group rounded-2xl border-2 border-dashed transition-all duration-200 p-8 sm:p-12 text-center ${
          isDragging
            ? 'border-emerald-400 bg-emerald-500/10 scale-[1.01] shadow-2xl shadow-emerald-500/10'
            : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 hover:bg-neutral-900/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-neutral-800 to-neutral-900 border border-neutral-700/60 shadow-lg text-emerald-400 group-hover:scale-105 transition-transform duration-200">
          <UploadCloud className="h-8 w-8" />
        </div>

        <div className="mt-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold mb-2">
            <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
            <span>Google Blogger & Blogspot Post Image Optimizer</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Drop your website screenshots or blog images here
          </h2>
          <p className="mt-2 text-sm text-neutral-400 max-w-md mx-auto">
            Convert, crop, and compress into fast WebP thumbnails formatted for Google Blogger posts and Discover feeds. 100% client-side privacy.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            id="browse-files-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 px-5 py-2.5 text-sm font-semibold shadow-md shadow-emerald-500/20 transition-all active:scale-95"
          >
            <ImageIcon className="h-4 w-4" />
            <span>Browse Files</span>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-3 text-xs text-neutral-400">
          <span>PNG, JPG, WebP</span>
          <span>•</span>
          <span>Up to 5 images</span>
          <span>•</span>
          <span>Zero Server Uploads</span>
        </div>

        {/* Quick Sample Screenshots */}
        <div className="mt-8 pt-6 border-t border-neutral-800/80">
          <p className="text-xs font-medium text-neutral-400 mb-3 flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Or try instantly with a realistic sample website screenshot:</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              id="sample-saas-btn"
              type="button"
              disabled={isGeneratingSample}
              onClick={() => loadSample('saas')}
              className="px-3 py-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 text-xs font-medium text-neutral-300 hover:text-white border border-neutral-700/80 transition-colors"
            >
              🚀 SaaS Cloud Platform
            </button>
            <button
              id="sample-portfolio-btn"
              type="button"
              disabled={isGeneratingSample}
              onClick={() => loadSample('portfolio')}
              className="px-3 py-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 text-xs font-medium text-neutral-300 hover:text-white border border-neutral-700/80 transition-colors"
            >
              🎨 Designer Portfolio
            </button>
            <button
              id="sample-ecommerce-btn"
              type="button"
              disabled={isGeneratingSample}
              onClick={() => loadSample('ecommerce')}
              className="px-3 py-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 text-xs font-medium text-neutral-300 hover:text-white border border-neutral-700/80 transition-colors"
            >
              🛍️ Store Showcase
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
