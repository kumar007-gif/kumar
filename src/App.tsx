import { useEffect, useState } from 'react';
import { Code2, Crosshair, Download } from 'lucide-react';
import { AndroidExportView } from './components/AndroidExportView';
import { CrosshairCustomizer } from './components/CrosshairCustomizer';
import { ViewportSimulator } from './components/ViewportSimulator';
import {
  CROSSHAIR_STYLES,
  DEFAULT_CROSSHAIR_CONFIG,
  TARGET_APPS,
} from './data/crosshairPresets';
import type { CrosshairConfig, ScopeType } from './types/crosshair';
import { generateAndroidProjectFiles } from './utils/androidProjectGenerator';
import { buildZipBlob } from './utils/zipBuilder';

const STORAGE_KEY = 'crosshairx_bgmi_config_v1';

type AppTab = 'studio' | 'android';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [activeScope, setActiveScope] = useState<ScopeType>('hipfire');
  const [config, setConfig] = useState<CrosshairConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CROSSHAIR_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore malformed storage
    }
    return DEFAULT_CROSSHAIR_CONFIG;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const handleUpdateConfig = (partial: Partial<CrosshairConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_CROSSHAIR_CONFIG);
    setActiveScope('hipfire');
  };

  const handleQuickExportZip = () => {
    const files = generateAndroidProjectFiles(config);
    const blob = buildZipBlob(files);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'CrosshairX-BGMI-Android-Project.zip';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const currentStyle =
    CROSSHAIR_STYLES.find((s) => s.id === config.style) ?? CROSSHAIR_STYLES[0];
  const currentApp =
    TARGET_APPS.find((a) => a.packageName === config.targetAppPackage) ?? TARGET_APPS[0];

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#F3F5F8] pb-20 md:pb-8">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0F12]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('studio');
            }}
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CrosshairX Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'studio'
                  ? 'text-white underline decoration-amber-500 decoration-2 underline-offset-8'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Reticle Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'android'
                  ? 'text-white underline decoration-amber-500 decoration-2 underline-offset-8'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Android Source
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleQuickExportZip}
              className="flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Android ZIP</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:py-7">
        {activeTab === 'studio' ? (
          <div className="flex flex-col gap-6">
            {/* Compact Hero Header */}
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                  Custom BGMI Crosshair & Scope Simulator
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{currentStyle.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{currentStyle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{config.rotation}°</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{config.opacity}% opacity</span>
                  <span aria-hidden="true">·</span>
                  <span>Target: {currentApp.shortLabel}</span>
                </div>
              </div>
            </div>

            {/* 2-Column Studio Workspace */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ViewportSimulator
                  config={config}
                  activeScope={activeScope}
                  onScopeChange={setActiveScope}
                  onUpdateConfig={handleUpdateConfig}
                />
              </div>

              <div className="lg:col-span-5">
                <CrosshairCustomizer
                  config={config}
                  onUpdateConfig={handleUpdateConfig}
                  onResetDefaults={handleResetDefaults}
                />
              </div>
            </div>
          </div>
        ) : (
          <AndroidExportView config={config} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-2 border-t border-white/10 bg-[#0D0F12]/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab('studio')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'studio' ? 'text-amber-400' : 'text-slate-400'
          }`}
        >
          <Crosshair className="h-5 w-5" />
          <span>Reticle Studio</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('android')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'android' ? 'text-amber-400' : 'text-slate-400'
          }`}
        >
          <Code2 className="h-5 w-5" />
          <span>Android Source</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
