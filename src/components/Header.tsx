import React from 'react';
import { Sparkles, ShieldCheck, Sun, Moon, Layers, Info, Lock, Globe } from 'lucide-react';

interface HeaderProps {
  currentTab: 'studio' | 'blogger' | 'how-it-works' | 'privacy' | 'plans';
  setCurrentTab: (tab: 'studio' | 'blogger' | 'how-it-works' | 'privacy' | 'plans') => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  imageCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  isDarkMode,
  toggleTheme,
  imageCount,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-800/80 bg-neutral-950/90 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentTab('studio')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
            id="brand-logo-btn"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-orange-400 to-emerald-400 text-neutral-950 shadow-sm shadow-orange-500/20 font-black text-sm">
              B
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white">
                  Advance Thumbnail Maker
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold text-orange-400 border border-orange-500/20">
                  <Globe className="h-3 w-3" />
                  Google Blogger Tool
                </span>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3" />
                  100% Client-Side
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-medium hidden md:block">
                Professional WebP screenshots & post thumbnails for Google Blogger
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-neutral-900/90 p-1 rounded-xl border border-neutral-800 text-xs font-medium">
          <button
            id="nav-tab-studio"
            onClick={() => setCurrentTab('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              currentTab === 'studio'
                ? 'bg-neutral-800 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Studio</span>
            {imageCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px]">
                {imageCount}
              </span>
            )}
          </button>

          <button
            id="nav-tab-blogger"
            onClick={() => setCurrentTab('blogger')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              currentTab === 'blogger'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 font-semibold'
                : 'text-neutral-400 hover:text-orange-400'
            }`}
          >
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-orange-500 text-neutral-950 font-bold text-[9px]">
              B
            </span>
            <span>Blogger Tool Page</span>
          </button>

          <button
            id="nav-tab-how-it-works"
            onClick={() => setCurrentTab('how-it-works')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              currentTab === 'how-it-works'
                ? 'bg-neutral-800 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">How It Works</span>
            <span className="sm:hidden">Guide</span>
          </button>

          <button
            id="nav-tab-privacy"
            onClick={() => setCurrentTab('privacy')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              currentTab === 'privacy'
                ? 'bg-neutral-800 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Privacy</span>
          </button>
        </nav>

        {/* Right Tools */}
        <div className="flex items-center gap-2">
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 transition-colors"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
