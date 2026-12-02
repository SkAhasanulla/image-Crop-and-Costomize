import React, { useState, useEffect } from 'react';
import {
  Code2,
  Copy,
  Check,
  X,
  HelpCircle,
} from 'lucide-react';
import { ProcessedResult } from '../types';
import { getFormatMimeType } from '../lib/constants';

interface BloggerSnippetModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: ProcessedResult;
}

export const BloggerSnippetModal: React.FC<BloggerSnippetModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  const [altText, setAltText] = useState(
    result.filename.replace(/\.(webp|jpe?g|png)$/i, '').replace(/[-_]/g, ' ')
  );
  const [imageUrl, setImageUrl] = useState(
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/YOUR_IMAGE_ID_HERE/' + result.filename
  );
  const [caption, setCaption] = useState('');
  const [activeSnippetTab, setActiveSnippetTab] = useState<'blogger' | 'picture' | 'meta' | 'markdown'>(
    'blogger'
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setAltText(result.filename.replace(/\.(webp|jpe?g|png)$/i, '').replace(/[-_]/g, ' '));
    setImageUrl(
      'https://blogger.googleusercontent.com/img/b/R29vZ2xl/YOUR_IMAGE_ID_HERE/' + result.filename
    );
  }, [result.filename]);

  if (!isOpen) return null;

  const mimeType = getFormatMimeType(result.outputFormat || 'webp');

  // Clean filename for alt title
  const cleanTitle = altText || 'Blogger Post Thumbnail';

  // 1. Google Blogger Standard Post HTML (Matches Blogger post editor HTML standard)
  const bloggerHtmlSnippet = `<div class="separator" style="clear: both; text-align: center;">
  <a href="${imageUrl}" style="margin-left: 1em; margin-right: 1em;">
    <img alt="${cleanTitle}" border="0" data-original-height="${result.height}" data-original-width="${result.width}" src="${imageUrl}" title="${cleanTitle}" width="100%" loading="lazy" style="max-width: 100%; height: auto; border-radius: 8px;" />
  </a>${caption ? `\n  <span class="caption" style="display: block; font-size: 13px; color: #666; margin-top: 6px;">${caption}</span>` : ''}
</div>`;

  // 2. Modern Responsive HTML5 <picture> tag
  const pictureHtmlSnippet = `<figure style="margin: 1.5em 0; text-align: center;">
  <picture>
    <source type="${mimeType}" srcset="${imageUrl}">
    <img src="${imageUrl}" alt="${cleanTitle}" width="${result.width}" height="${result.height}" loading="lazy" decoding="async" style="max-width: 100%; height: auto; border-radius: 8px;" />
  </picture>${caption ? `\n  <figcaption style="font-size: 13px; color: #777; margin-top: 8px;">${caption}</figcaption>` : ''}
</figure>`;

  // 3. Blogger Theme OpenGraph & Twitter Card Meta Tags for <head>
  const metaSnippet = `<!-- Google Blogger Open Graph & Social Card Meta -->
<meta property="og:image" content="${imageUrl}" />
<meta property="og:image:width" content="${result.width}" />
<meta property="og:image:height" content="${result.height}" />
<meta property="og:image:type" content="${mimeType}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${imageUrl}" />`;

  // 4. Markdown for Bloggers using Markdown-supported themes
  const markdownSnippet = `![${cleanTitle}](${imageUrl} "${cleanTitle}")`;

  const getActiveCode = () => {
    switch (activeSnippetTab) {
      case 'blogger':
        return bloggerHtmlSnippet;
      case 'picture':
        return pictureHtmlSnippet;
      case 'meta':
        return metaSnippet;
      case 'markdown':
        return markdownSnippet;
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getActiveCode());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-950/70">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Google Blogger HTML Code Generator</h3>
                <span className="text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-mono font-semibold">
                  Blogspot Ready
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Optimized HTML code formatted specifically for Google Blogger Post Editor
              </p>
            </div>
          </div>
          <button
            id="close-blogger-modal-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-300">
                Image Alt Text & Title
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="e.g. Best Website Design Tools 2026"
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-xs focus:outline-none focus:border-orange-500 font-mono"
              />
              <span className="text-[9px] text-neutral-400">
                Google Blogger & SEO image description
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-300">
                Image URL (Hosted Link)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste uploaded image URL or leave placeholder"
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-xs focus:outline-none focus:border-orange-500 font-mono"
              />
              <span className="text-[9px] text-neutral-400">
                URL from Blogger Upload or Google Photos
              </span>
            </div>
          </div>

          {/* Code Snippet Tabs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveSnippetTab('blogger')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeSnippetTab === 'blogger'
                      ? 'bg-orange-500 text-neutral-950 shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Blogger Post HTML
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSnippetTab('picture')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeSnippetTab === 'picture'
                      ? 'bg-neutral-800 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  HTML5 &lt;picture&gt;
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSnippetTab('meta')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeSnippetTab === 'meta'
                      ? 'bg-neutral-800 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  OpenGraph Meta
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSnippetTab('markdown')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    activeSnippetTab === 'markdown'
                      ? 'bg-neutral-800 text-white shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Markdown
                </button>
              </div>

              <div className="text-[11px] text-neutral-400 font-mono hidden sm:block">
                {result.width}×{result.height} px • {(result.fileSizeBytes / 1024).toFixed(1)} KB
              </div>
            </div>

            {/* Code Box */}
            <div className="relative rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden group">
              <pre className="p-3.5 text-neutral-300 font-mono text-[11px] overflow-x-auto whitespace-pre leading-relaxed selection:bg-orange-500/30 selection:text-orange-200">
                {getActiveCode()}
              </pre>
              <button
                id="copy-blogger-code-btn"
                type="button"
                onClick={handleCopy}
                className="absolute top-2.5 right-2.5 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800/90 hover:bg-neutral-700 text-white text-xs font-semibold border border-neutral-700 transition-all shadow-md"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-neutral-400" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Blogger Instructions Box */}
          <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 text-[11px] space-y-1.5">
            <div className="flex items-center gap-1.5 text-orange-400 font-bold">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>How to paste this into Google Blogger:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-neutral-400 pl-1">
              <li>
                In your Google Blogger Dashboard (<code className="text-neutral-300">blogger.com</code>), open your post.
              </li>
              <li>
                Click the <strong className="text-neutral-200">pencil icon</strong> at the top-left of the post editor and select <strong className="text-orange-400">&lt;&gt; HTML view</strong>.
              </li>
              <li>
                Paste this code at the top of your post (or wherever you want the thumbnail image to appear).
              </li>
              <li>
                Switch back to <strong className="text-neutral-200">Compose view</strong> to verify the preview, then click <strong className="text-neutral-200">Publish</strong>!
              </li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-3.5 border-t border-neutral-800 bg-neutral-950/90">
          <span className="text-[11px] text-neutral-400">
            WebP format cuts Blogger mobile load time by up to 75%
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-neutral-950 font-bold text-xs shadow-md shadow-orange-500/20 transition-all active:scale-95"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Blogger Post HTML'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
