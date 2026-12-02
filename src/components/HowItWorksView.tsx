import React from 'react';
import { UploadCloud, Crop, Maximize2, Zap, Download, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface HowItWorksViewProps {
  onGoToStudio: () => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({ onGoToStudio }) => {
  const steps = [
    {
      step: '01',
      title: 'Upload Website Screenshots',
      desc: 'Drag and drop up to 5 full-page or viewport screenshots (PNG, JPG, WebP). All files are loaded directly into browser memory.',
      icon: UploadCloud,
    },
    {
      step: '02',
      title: 'Smart Crop & Focus',
      desc: 'Our engine defaults to the 1:1.734 website screenshot ratio. Edge-density heuristics center the hero headline, or you can drag and zoom manually.',
      icon: Crop,
    },
    {
      step: '03',
      title: 'Resolution & Crisp Sharpening',
      desc: 'Select output widths (600px to 1600px) with automatic proportional height calculation, optional 2× Retina export, and unsharp convolution sharpening.',
      icon: Maximize2,
    },
    {
      step: '04',
      title: 'WebP Target-Size Compression',
      desc: 'Encode directly to modern WebP with intelligent auto-quality or define an exact target file size (e.g. 200 KB) with our binary-search loop.',
      icon: Zap,
    },
    {
      step: '05',
      title: 'Direct Download or ZIP Archive',
      desc: 'Save individual WebP files or generate a packaged ZIP archive directly in your browser using JSZip with zero server interaction.',
      icon: Download,
    },
  ];

  const faqs = [
    {
      q: 'Why is 1:1.734 the default aspect ratio?',
      a: '1:1.734 is the industry standard ratio for website showcase cards, portfolio grids, and SaaS mockups. It perfectly balances viewport height with header context without cutting off critical hero components.',
    },
    {
      q: 'Are my screenshots ever sent to a server?',
      a: 'No. Never. The entire pipeline uses HTML5 Canvas, Blob, and client-side WebP encoding. Not a single byte of your images leaves your device.',
    },
    {
      q: 'How does Target File Size optimization work?',
      a: 'Instead of guessing WebP quality, the system executes an automated binary search encoder loop (5-7 iterations in milliseconds) to converge on a quality setting that gets within 3% of your target KB.',
    },
    {
      q: 'What is the 2× Retina option?',
      a: 'It exports double the physical pixel dimensions (e.g. 1600×2774 instead of 800×1387) while keeping the same crop frame. High-DPI screens render these with tack-sharp typography.',
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>High Performance Client-Side Processing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Turn Website Screenshots Into Perfect Thumbnails
        </h1>
        <p className="text-sm sm:text-base text-neutral-400">
          Crop, resize, sharpen, and compress your screenshots into lightweight WebP thumbnails
          in seconds — directly inside your browser.
        </p>
        <div>
          <button
            id="start-studio-hero-btn"
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 px-6 py-3 text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <span>Open Thumbnail Studio</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* 5 Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {s.step}
                  </span>
                  <Icon className="h-5 w-5 text-neutral-400" />
                </div>
                <h3 className="font-bold text-sm text-white">{s.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Supported Formats & Capabilities */}
      <div className="p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800 space-y-4">
        <h3 className="text-base font-bold text-white">Supported Specifications</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="space-y-1">
            <span className="text-neutral-500 block font-medium">Input Formats</span>
            <span className="text-neutral-200 font-semibold">PNG, JPG, JPEG, WebP, GIF</span>
          </div>
          <div className="space-y-1">
            <span className="text-neutral-500 block font-medium">Output Format</span>
            <span className="text-emerald-400 font-bold font-mono">WebP (Optimized)</span>
          </div>
          <div className="space-y-1">
            <span className="text-neutral-500 block font-medium">Batch Limit</span>
            <span className="text-neutral-200 font-semibold">Up to 5 images per batch</span>
          </div>
          <div className="space-y-1">
            <span className="text-neutral-500 block font-medium">Max Source File</span>
            <span className="text-neutral-200 font-semibold">Up to 25 MB per image</span>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Frequently Asked Questions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800 space-y-1.5 text-xs"
            >
              <h4 className="font-bold text-neutral-200 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{faq.q}</span>
              </h4>
              <p className="text-neutral-400 leading-relaxed pl-5">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
