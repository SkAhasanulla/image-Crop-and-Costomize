import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadDropzone } from './components/UploadDropzone';
import { ImageQueue } from './components/ImageQueue';
import { CropCanvas } from './components/CropCanvas';
import { SettingsPanel } from './components/SettingsPanel';
import { ResultCard } from './components/ResultCard';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { BatchActionBar } from './components/BatchActionBar';
import { HowItWorksView } from './components/HowItWorksView';
import { PrivacyView } from './components/PrivacyView';
import { BloggerToolPageView } from './components/BloggerToolPageView';
import { ImageItem, ThumbnailSettings, ProcessedResult } from './types';
import { DEFAULT_SETTINGS, MAX_BATCH_IMAGES } from './lib/constants';
import { loadImageElement, processThumbnail } from './lib/image/processor';
import {
  calculateOutputDimensions,
  detectSmartCropFocus,
  getAspectRatioValue,
} from './lib/image/crop';
import { Check } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'studio' | 'blogger' | 'how-it-works' | 'privacy' | 'plans'>('studio');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [globalSettings, setGlobalSettings] = useState<ThumbnailSettings>(DEFAULT_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Toggle Theme
  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Active selected item
  const activeItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const activeSettings = activeItem?.customSettings || globalSettings;
  const activeTargetRatio = getAspectRatioValue(
    activeSettings.aspectRatio,
    activeSettings.customRatio
  );
  const activeOutputDims = calculateOutputDimensions(
    activeSettings.outputWidth,
    activeTargetRatio,
    activeSettings.isRetina
  );

  // Add files to queue
  const handleFilesAdded = useCallback(async (newFiles: File[]) => {
    const slotsAvailable = MAX_BATCH_IMAGES - items.length;
    const filesToProcess = newFiles.slice(0, Math.max(0, slotsAvailable));

    const newItems: ImageItem[] = [];

    for (const file of filesToProcess) {
      try {
        const previewUrl = URL.createObjectURL(file);
        const img = await loadImageElement(previewUrl);
        const smartFocus = detectSmartCropFocus(img);

        const item: ImageItem = {
          id: Math.random().toString(36).substring(2, 9),
          file,
          previewUrl,
          originalName: file.name,
          originalWidth: img.naturalWidth,
          originalHeight: img.naturalHeight,
          originalSizeBytes: file.size,
          fileType: file.type || 'image/png',
          status: 'idle',
          smartCropCenter: smartFocus,
          customSettings: {
            ...globalSettings,
            cropPosition: smartFocus,
          },
        };
        newItems.push(item);
      } catch (err) {
        console.error('Error loading image:', err);
      }
    }

    if (newItems.length > 0) {
      setItems((prev) => {
        const updated = [...prev, ...newItems];
        if (!selectedId && updated.length > 0) {
          setSelectedId(updated[0].id);
        }
        return updated;
      });

      if (items.length === 0 && newItems.length > 0) {
        setSelectedId(newItems[0].id);
      }
    }
  }, [items.length, globalSettings, selectedId]);

  // Remove single item with memory cleanup
  const handleRemoveItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.result?.objectUrl) {
          URL.revokeObjectURL(target.result.objectUrl);
        }
      }
      const filtered = prev.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(filtered[0]?.id || null);
      }
      return filtered;
    });
    setShowComparison(false);
  }, [selectedId]);

  // Clear all items with memory cleanup
  const handleClearAll = useCallback(() => {
    items.forEach((item) => {
      URL.revokeObjectURL(item.previewUrl);
      if (item.result?.objectUrl) {
        URL.revokeObjectURL(item.result.objectUrl);
      }
    });
    setItems([]);
    setSelectedId(null);
    setShowComparison(false);
    showToast('All screenshots cleared from memory.');
  }, [items]);

  // Update settings for selected item or globally
  const handleSettingsChange = useCallback((updated: Partial<ThumbnailSettings>) => {
    if (!activeItem) {
      setGlobalSettings((prev) => ({ ...prev, ...updated }));
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.id === activeItem.id) {
          const current = item.customSettings || globalSettings;
          return {
            ...item,
            customSettings: { ...current, ...updated },
          };
        }
        return item;
      })
    );
  }, [activeItem, globalSettings]);

  // Apply active item's settings to all items in queue
  const handleApplyToAll = useCallback(() => {
    if (!activeItem) return;
    const settingsToCopy = activeItem.customSettings || globalSettings;
    setGlobalSettings(settingsToCopy);
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        customSettings: { ...settingsToCopy },
      }))
    );
    showToast(`Applied current settings to all ${items.length} images.`);
  }, [activeItem, globalSettings, items.length]);

  // Optimize single image
  const handleProcessSingle = useCallback(async (id?: string) => {
    const targetId = id || selectedId;
    const targetItem = items.find((i) => i.id === targetId);
    if (!targetItem) return;

    setIsProcessing(true);
    setProgressText(`Optimizing ${targetItem.originalName}…`);

    // Set item status to processing
    setItems((prev) =>
      prev.map((i) => (i.id === targetItem.id ? { ...i, status: 'processing' } : i))
    );

    try {
      const settings = targetItem.customSettings || globalSettings;
      const result = await processThumbnail(
        targetItem.file,
        settings,
        targetItem.smartCropCenter
      );

      setItems((prev) =>
        prev.map((i) => {
          if (i.id === targetItem.id) {
            if (i.result?.objectUrl) {
              URL.revokeObjectURL(i.result.objectUrl);
            }
            return {
              ...i,
              status: 'optimized',
              result,
            };
          }
          return i;
        })
      );
      showToast(`Optimized ${result.filename} (${result.savedPercentage}% saved)`);
    } catch (err) {
      console.error('Processing error:', err);
      setItems((prev) =>
        prev.map((i) => (i.id === targetItem.id ? { ...i, status: 'error' } : i))
      );
      showToast(`Failed to process ${targetItem.originalName}.`);
    } finally {
      setIsProcessing(false);
      setProgressText('');
    }
  }, [items, selectedId, globalSettings]);

  // Process all queued images sequentially
  const handleProcessAll = useCallback(async () => {
    if (items.length === 0) return;
    setIsProcessing(true);

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      setProgressText(`Processing ${i + 1} of ${items.length}: ${item.originalName}`);

      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, status: 'processing' } : it))
      );

      try {
        const settings = item.customSettings || globalSettings;
        const result = await processThumbnail(item.file, settings, item.smartCropCenter);

        setItems((prev) =>
          prev.map((it) => {
            if (it.id === item.id) {
              if (it.result?.objectUrl) {
                URL.revokeObjectURL(it.result.objectUrl);
              }
              return {
                ...it,
                status: 'optimized',
                result,
              };
            }
            return it;
          })
        );
      } catch (err) {
        console.error(`Failed item ${item.originalName}:`, err);
        setItems((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, status: 'error' } : it))
        );
      }

      // Small pause to yield UI event loop
      await new Promise((resolve) => setTimeout(resolve, 30));
    }

    setIsProcessing(false);
    setProgressText('');
    showToast(`Batch optimization complete for ${items.length} images!`);
  }, [items, globalSettings]);

  // Format bytes
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
        isDarkMode
          ? 'bg-neutral-950 text-neutral-100'
          : 'bg-neutral-50 text-neutral-900 light-theme'
      }`}
    >
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        imageCount={items.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'blogger' && (
          <BloggerToolPageView onGoToStudio={() => setCurrentTab('studio')} />
        )}

        {currentTab === 'how-it-works' && (
          <HowItWorksView onGoToStudio={() => setCurrentTab('studio')} />
        )}

        {currentTab === 'privacy' && <PrivacyView />}

        {currentTab === 'studio' && (
          <>
            {items.length === 0 ? (
              /* Empty State when no screenshots uploaded */
              <div className="py-8 sm:py-12">
                <UploadDropzone
                  onFilesAdded={handleFilesAdded}
                  currentCount={items.length}
                />
              </div>
            ) : (
              /* Workspace: 3-column desktop layout */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24">
                {/* Left Column: Image Queue & Upload Slot */}
                <div className="lg:col-span-3 space-y-4">
                  <ImageQueue
                    items={items}
                    selectedId={selectedId}
                    onSelect={(id) => {
                      setSelectedId(id);
                      setShowComparison(false);
                    }}
                    onRemove={handleRemoveItem}
                    onApplyToAll={handleApplyToAll}
                    applyToAllCount={items.length}
                  />

                  {items.length < MAX_BATCH_IMAGES && (
                    <UploadDropzone
                      onFilesAdded={handleFilesAdded}
                      currentCount={items.length}
                      compact
                    />
                  )}
                </div>

                {/* Center Column: Interactive Crop Canvas / Comparison & Result Card */}
                <div className="lg:col-span-5 space-y-4">
                  {activeItem && (
                    <>
                      {showComparison && activeItem.result ? (
                        <BeforeAfterSlider
                          originalSrc={activeItem.previewUrl}
                          optimizedSrc={activeItem.result.objectUrl}
                          originalSize={formatBytes(activeItem.originalSizeBytes)}
                          optimizedSize={formatBytes(activeItem.result.fileSizeBytes)}
                          savedPercentage={activeItem.result.savedPercentage}
                        />
                      ) : (
                        <CropCanvas
                          imageSrc={activeItem.previewUrl}
                          originalWidth={activeItem.originalWidth}
                          originalHeight={activeItem.originalHeight}
                          aspectRatioPreset={activeSettings.aspectRatio}
                          customRatio={activeSettings.customRatio}
                          outputWidth={activeOutputDims.width}
                          outputHeight={activeOutputDims.height}
                          cropMode={activeSettings.cropMode}
                          cropPosition={activeSettings.cropPosition}
                          cropZoom={activeSettings.cropZoom}
                          smartCropCenter={activeItem.smartCropCenter}
                          originalSizeBytes={activeItem.originalSizeBytes}
                          targetSizeBytes={
                            activeSettings.targetSizeEnabled &&
                            activeSettings.outputFormat !== 'png'
                              ? activeSettings.targetSizeBytes
                              : undefined
                          }
                          onPositionChange={(pos) =>
                            handleSettingsChange({ cropPosition: pos, cropMode: 'manual' })
                          }
                          onZoomChange={(zoom) =>
                            handleSettingsChange({ cropZoom: zoom, cropMode: 'manual' })
                          }
                          onResetCrop={() =>
                            handleSettingsChange({
                              cropPosition: activeItem.smartCropCenter || { x: 0.5, y: 0.25 },
                              cropZoom: 1,
                              cropMode: 'auto',
                            })
                          }
                          onToggleCropMode={(mode) => handleSettingsChange({ cropMode: mode })}
                        />
                      )}

                      {/* Result Card (shown when active item is optimized) */}
                      {activeItem.result && (
                        <ResultCard
                          result={activeItem.result}
                          targetSizeRequested={
                            activeSettings.targetSizeEnabled &&
                            activeSettings.outputFormat !== 'png'
                              ? activeSettings.targetSizeBytes
                              : undefined
                          }
                          showComparison={showComparison}
                          onToggleComparison={() => setShowComparison((prev) => !prev)}
                        />
                      )}
                    </>
                  )}
                </div>

                {/* Right Column: Settings & Fine Tuning */}
                <div className="lg:col-span-4 space-y-4">
                  {activeItem && (
                    <SettingsPanel
                      settings={activeSettings}
                      onChange={handleSettingsChange}
                      originalFileName={activeItem.originalName}
                      originalSizeBytes={activeItem.originalSizeBytes}
                      processedSizeBytes={activeItem.result?.fileSizeBytes}
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Floating Bottom Batch Action Bar */}
      {currentTab === 'studio' && items.length > 0 && (
        <BatchActionBar
          items={items}
          isProcessing={isProcessing}
          progressText={progressText}
          onProcessAll={handleProcessAll}
          onProcessSelected={() => handleProcessSingle()}
          onClearAll={handleClearAll}
          selectedItem={activeItem}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 border border-emerald-500/40 text-neutral-100 text-xs shadow-2xl shadow-black">
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
