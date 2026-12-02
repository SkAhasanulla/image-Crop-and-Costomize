import React from 'react';
import { ShieldCheck, Lock, EyeOff, Cpu, HardDrive, Check, X } from 'lucide-react';

export const PrivacyView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4 space-y-8 text-xs">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
          <ShieldCheck className="h-4 w-4" />
          <span>Zero-Knowledge Architecture</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Your Images Never Leave Your Browser
        </h1>
        <p className="text-neutral-400">
          We built Advance Thumbnail Maker specifically so designers and developers can process
          internal screenshots, confidential client designs, and unpublished staging sites with
          100% confidence.
        </p>
      </div>

      {/* Architecture Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Advance Thumbnail Maker */}
        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="font-bold text-sm text-white">Advance Thumbnail Maker</h3>
          </div>
          <ul className="space-y-2.5 text-neutral-300">
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>100% Client-Side:</strong> Decoded into local RAM via HTML5 Canvas & Blob
                APIs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Zero Network Transfers:</strong> Your screenshot files are never sent over
                HTTP or WebSocket.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Instant Memory Revocation:</strong> Closing the tab or clicking "Clear"
                immediately purges memory.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Confidential & Staging Safe:</strong> Perfect for pre-launch client
                websites, NDA projects, and internal dashboards.
              </span>
            </li>
          </ul>
        </div>

        {/* Traditional Cloud Tools */}
        <div className="p-5 rounded-2xl bg-neutral-900/40 border border-neutral-800 space-y-4 opacity-75">
          <div className="flex items-center gap-2 text-neutral-400">
            <Lock className="h-5 w-5" />
            <h3 className="font-bold text-sm text-neutral-300">Traditional Image Converters</h3>
          </div>
          <ul className="space-y-2.5 text-neutral-400">
            <li className="flex items-start gap-2">
              <X className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>Uploads full-size screenshots to remote cloud servers.</span>
            </li>
            <li className="flex items-start gap-2">
              <X className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>Potential temporary or permanent disk storage on third-party servers.</span>
            </li>
            <li className="flex items-start gap-2">
              <X className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>Slow network latency uploading 5MB–20MB files before processing begins.</span>
            </li>
            <li className="flex items-start gap-2">
              <X className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>Risk of leaking internal staging URLs or sensitive client dashboard data.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Technical Pipeline Details */}
      <div className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <h3 className="font-bold text-sm text-white flex items-center gap-2">
          <Cpu className="h-4 w-4 text-emerald-400" />
          <span>Under the Hood: Native Browser Image Engine</span>
        </h3>
        <p className="text-neutral-400 leading-relaxed">
          When you upload an image, your browser creates a temporary memory pointer via{' '}
          <code className="text-emerald-400 font-mono bg-neutral-950 px-1 py-0.5 rounded">
            URL.createObjectURL()
          </code>
          . Saliency and edge heuristics analyze content density directly on an off-screen canvas.
          Sharpening is computed using a 3×3 matrix unsharp convolution kernel on raw{' '}
          <code className="text-emerald-400 font-mono bg-neutral-950 px-1 py-0.5 rounded">
            ImageData
          </code>
          , and WebP compression utilizes the browser's hardware-accelerated encoder via{' '}
          <code className="text-emerald-400 font-mono bg-neutral-950 px-1 py-0.5 rounded">
            canvas.toBlob('image/webp')
          </code>
          .
        </p>
      </div>
    </div>
  );
};
