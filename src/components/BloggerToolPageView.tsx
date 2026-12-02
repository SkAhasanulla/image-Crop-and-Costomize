import React, { useState } from 'react';
import {
  Globe,
  Copy,
  Check,
  ExternalLink,
  Code2,
  FileText,
  Sparkles,
  Layout,
  Zap,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';

interface BloggerToolPageViewProps {
  onGoToStudio: () => void;
}

export const BloggerToolPageView: React.FC<BloggerToolPageViewProps> = ({ onGoToStudio }) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedWidget, setCopiedWidget] = useState(false);
  const [selectedBloggerTheme, setSelectedBloggerTheme] = useState<'notable' | 'contempo' | 'soho' | 'custom'>('notable');

  // Embed URL for iframe
  const currentAppUrl = typeof window !== 'undefined' ? window.location.href : 'https://advance-thumbnail-maker.app';

  // 1. Full Page Embed Code for Blogger (Pages > New Page > HTML view)
  const fullPageEmbedCode = `<!-- Advance Thumbnail Maker & WebP Optimizer for Google Blogger -->
<div class="thumbnail-tool-container" style="width: 100%; max-width: 1280px; margin: 0 auto; padding: 10px 0;">
  <div style="background: #121212; border-radius: 16px; padding: 20px; text-align: center; margin-bottom: 16px; border: 1px solid #262626;">
    <h2 style="color: #ffffff; margin: 0 0 8px 0; font-size: 22px; font-weight: 700;">Free Thumbnail & WebP Image Optimizer</h2>
    <p style="color: #a3a3a3; margin: 0; font-size: 14px;">Crop, sharpen, and compress post screenshots directly in your browser. 100% Client-Side Privacy.</p>
  </div>
  <iframe 
    src="${currentAppUrl}" 
    title="Advance Thumbnail Maker Tool" 
    width="100%" 
    height="920" 
    style="border: none; border-radius: 16px; width: 100%; min-height: 850px; box-shadow: 0 12px 40px rgba(0,0,0,0.25);" 
    loading="lazy" 
    allow="clipboard-write; clipboard-read">
  </iframe>
</div>`;

  // 2. Blogger Layout Gadget (Layout > Add a Gadget > HTML/JavaScript)
  const gadgetEmbedCode = `<div style="text-align:center; padding: 14px; background: #171717; border-radius: 12px; border: 1px solid #333;">
  <a href="/p/thumbnail-maker.html" target="_blank" style="display:inline-block; background: #f97316; color: #000; font-weight: bold; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 13px;">
    Launch Thumbnail Maker Tool ➔
  </a>
</div>`;

  const copyToClipboard = async (text: string, type: 'page' | 'widget') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'page') {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2500);
      } else {
        setCopiedWidget(true);
        setTimeout(() => setCopiedWidget(false), 2500);
      }
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-4 animate-in fade-in duration-300">
      {/* Top Banner / Hero for Blogger */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-6 sm:p-10 border border-orange-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400 border border-orange-500/20">
              <Globe className="h-3.5 w-3.5" />
              <span>Google Blogger Tool Page Integration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Turn This App Into a Free Tool on Your Google Blogger Site
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Drive organic search traffic to your Blogspot website by hosting this complete, 
              interactive Thumbnail & WebP Optimizer directly on a custom Blogger page.
            </p>
          </div>

          <button
            id="blogger-view-launch-btn"
            type="button"
            onClick={onGoToStudio}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-neutral-950 font-bold text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95 shrink-0"
          >
            <span>Open Tool Studio</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grid: How to Add to Blogger */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Layout className="h-5 w-5 text-orange-400" />
          <h2 className="text-lg font-bold text-white">How to Embed in Your Google Blogger Site</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Method A: Create a Standalone Page */}
          <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Method 1 (Recommended)</span>
              <span className="text-[11px] font-mono text-neutral-400">Pages &gt; New Page</span>
            </div>
            <h3 className="text-base font-bold text-white">Create a Dedicated Blogger Tool Page</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Creates a dedicated URL like <code className="text-neutral-200">yourblog.blogspot.com/p/thumbnail-maker.html</code> that ranks high on Google for thumbnail & image keywords.
            </p>
            <ol className="list-decimal list-inside text-xs text-neutral-300 space-y-1.5 pl-1">
              <li>Log into your Blogger Dashboard at <strong className="text-white">blogger.com</strong>.</li>
              <li>In the left sidebar, click <strong className="text-orange-400">Pages</strong> &gt; <strong className="text-white">+ New Page</strong>.</li>
              <li>Title the page <strong className="text-white">Thumbnail Maker & WebP Optimizer</strong>.</li>
              <li>Click the pencil icon top-left, switch to <strong className="text-orange-400">&lt;&gt; HTML view</strong>.</li>
              <li>Paste the embed code below and click <strong className="text-white">Publish</strong>!</li>
            </ol>
          </div>

          {/* Method B: Add as a Sidebar Gadget */}
          <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Method 2</span>
              <span className="text-[11px] font-mono text-neutral-400">Layout &gt; Add a Gadget</span>
            </div>
            <h3 className="text-base font-bold text-white">Add as a Blogger Sidebar / Footer Gadget</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Place a sleek utility button or mini widget in your Blogger blog's sidebar to give visitors fast access anytime.
            </p>
            <ol className="list-decimal list-inside text-xs text-neutral-300 space-y-1.5 pl-1">
              <li>In your Blogger Dashboard, navigate to <strong className="text-emerald-400">Layout</strong>.</li>
              <li>In the Sidebar or Footer section, click <strong className="text-white">+ Add a Gadget</strong>.</li>
              <li>Select <strong className="text-white">HTML/JavaScript</strong> gadget from the list.</li>
              <li>Title it <strong className="text-white">Free Image Tools</strong>.</li>
              <li>Paste the Gadget HTML code below and click <strong className="text-white">Save</strong>!</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Copy Embed Code Box */}
      <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-orange-400" />
            <h3 className="text-sm font-bold text-white">Blogger Page Embed Code (HTML View)</h3>
          </div>
          <button
            id="copy-blogger-embed-btn"
            type="button"
            onClick={() => copyToClipboard(fullPageEmbedCode, 'page')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-neutral-950 text-xs font-bold shadow-md transition-all active:scale-95"
          >
            {copiedCode ? (
              <>
                <Check className="h-3.5 w-3.5 text-neutral-950" />
                <span>Copied Code!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Page HTML</span>
              </>
            )}
          </button>
        </div>

        <div className="relative rounded-xl bg-neutral-900 border border-neutral-800 overflow-hidden">
          <pre className="p-4 text-neutral-300 font-mono text-[11px] overflow-x-auto whitespace-pre leading-relaxed selection:bg-orange-500/30 selection:text-orange-200">
            {fullPageEmbedCode}
          </pre>
        </div>
        <p className="text-[11px] text-neutral-400">
          The code includes responsive containers and mobile-friendly CSS so it renders smoothly across all Blogger themes (Contempo, Notable, Soho, Emporio, and custom XML templates).
        </p>
      </div>

      {/* Blogger Thumbnail & SEO Best Practices */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Google Blogger Thumbnail & SEO Guidelines</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-orange-400">Post Header</span>
            <p className="text-white font-mono font-bold text-xs">1200 × 675 px (16:9)</p>
            <p className="text-[11px] text-neutral-400">
              Standard for modern Blogger themes (Notable, Contempo, Emporio) and featured slider gadgets.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-emerald-400">Google Discover</span>
            <p className="text-white font-mono font-bold text-xs">1200 × 630 px (1.91:1)</p>
            <p className="text-[11px] text-neutral-400">
              Google Discover requires large images (min 1200px width) with <code className="text-neutral-300">max-image-preview:large</code>.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-blue-400">Post Grid & Cards</span>
            <p className="text-white font-mono font-bold text-xs">600 × 600 px (1:1)</p>
            <p className="text-[11px] text-neutral-400">
              Square ratio for archive feeds, popular posts widgets, and masonry card catalog themes.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-purple-400">PageSpeed Target</span>
            <p className="text-white font-mono font-bold text-xs">&lt; 150 KB (WebP)</p>
            <p className="text-[11px] text-neutral-400">
              Keeps mobile Largest Contentful Paint (LCP) under 1.8s for green Core Web Vitals scores.
            </p>
          </div>
        </div>

        {/* Why WebP on Blogger */}
        <div className="p-4 rounded-xl bg-neutral-950 border border-emerald-500/20 text-xs space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <Zap className="h-4 w-4" />
            <span>Why WebP is crucial for Google Blogger ranking</span>
          </div>
          <p className="text-neutral-300 leading-relaxed">
            Google's Core Web Vitals directly evaluate image file weights. Traditional PNG screenshots from Mac/Windows can weigh 2–5 MB. By converting screenshots into modern WebP with intelligent unsharp sharpening and exact target file sizes (~150 KB), your Blogger post loads up to 4× faster and achieves higher Google Discover eligibility.
          </p>
        </div>
      </div>
    </div>
  );
};
