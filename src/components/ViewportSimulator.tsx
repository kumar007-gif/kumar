import React, { useRef, useState } from 'react';
import {
  Crosshair,
  Eye,
  EyeOff,
  GripHorizontal,
  Maximize2,
  Minimize2,
  RotateCw,
  Smartphone,
  Target,
} from 'lucide-react';
import { CROSSHAIR_STYLES, SCOPE_DEFINITIONS, TARGET_APPS } from '../data/crosshairPresets';
import type { CrosshairConfig, MapEnvironment, ScopeType } from '../types/crosshair';
import { CrosshairSvg } from './CrosshairSvg';
import { ScopeReticleOverlay } from './ScopeReticleOverlay';

type SimulatedForegroundApp = 'target_game' | 'android_home' | 'messages';

interface ViewportSimulatorProps {
  config: CrosshairConfig;
  activeScope: ScopeType;
  onScopeChange: (scope: ScopeType) => void;
  onUpdateConfig: (partial: Partial<CrosshairConfig>) => void;
}

const MAP_ASSETS: Record<MapEnvironment, { src: string; label: string; alt: string }> = {
  grassland: {
    src: '/src/assets/images/tactical_range_grassland_1795766426118.jpg',
    label: 'Grassland Range',
    alt: 'Daylight military grassland shooting range with distant targets',
  },
  desert: {
    src: '/src/assets/images/tactical_range_desert_1795766422564.jpg',
    label: 'Desert Canyon',
    alt: 'Arid canyon shooting range at golden hour with silhouette targets',
  },
};

export const ViewportSimulator: React.FC<ViewportSimulatorProps> = ({
  config,
  activeScope,
  onScopeChange,
  onUpdateConfig,
}) => {
  const [mapEnv, setMapEnv] = useState<MapEnvironment>('grassland');
  const [foregroundApp, setForegroundApp] = useState<SimulatedForegroundApp>('target_game');
  const [imgFailed, setImgFailed] = useState<Record<MapEnvironment, boolean>>({
    grassland: false,
    desert: false,
  });

  // Floating window drag & expand state
  const containerRef = useRef<HTMLDivElement>(null);
  const [floatExpanded, setFloatExpanded] = useState(true);
  const [floatPos, setFloatPos] = useState({ x: 14, y: 14 });
  const dragOffsetRef = useRef<{ dx: number; dy: number; dragging: boolean }>({
    dx: 0,
    dy: 0,
    dragging: false,
  });

  const targetApp =
    TARGET_APPS.find((app) => app.packageName === config.targetAppPackage) ?? TARGET_APPS[0];
  const currentScopeDef =
    SCOPE_DEFINITIONS.find((s) => s.id === activeScope) ?? SCOPE_DEFINITIONS[0];

  const isTargetAppForeground = foregroundApp === 'target_game';
  const isScopeOpen = activeScope !== 'hipfire';
  const shouldAutoHideForCurrentScope =
    isScopeOpen && config.autoHideOnScope && config.autoHideScopes[activeScope];

  const isCrosshairVisible =
    config.overlayEnabled && isTargetAppForeground && !shouldAutoHideForCurrentScope;

  const handleFloatPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = containerRef.current.getBoundingClientRect();
    dragOffsetRef.current = {
      dx: e.clientX - rect.left - floatPos.x,
      dy: e.clientY - rect.top - floatPos.y,
      dragging: true,
    };
  };

  const handleFloatPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffsetRef.current.dragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const widgetWidth = floatExpanded ? 196 : 52;
    const widgetHeight = floatExpanded ? 168 : 44;
    const nextX = Math.max(8, Math.min(rect.width - widgetWidth - 8, e.clientX - rect.left - dragOffsetRef.current.dx));
    const nextY = Math.max(8, Math.min(rect.height - widgetHeight - 8, e.clientY - rect.top - dragOffsetRef.current.dy));
    setFloatPos({ x: nextX, y: nextY });
  };

  const handleFloatPointerUp = () => {
    dragOffsetRef.current.dragging = false;
  };

  const cycleNextStyle = () => {
    const idx = CROSSHAIR_STYLES.findIndex((s) => s.id === config.style);
    const next = CROSSHAIR_STYLES[(idx + 1) % CROSSHAIR_STYLES.length];
    onUpdateConfig({ style: next.id });
  };

  const toggleAdsQuick = () => {
    if (activeScope === 'hipfire') {
      onScopeChange('red_dot');
    } else {
      onScopeChange('hipfire');
    }
  };

  return (
    <section className="flex flex-col gap-3">
      {/* Top simulator controls: Map & Foreground App Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-xl bg-[#151921] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setForegroundApp('target_game')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              foregroundApp === 'target_game'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {targetApp.shortLabel}
          </button>
          <button
            type="button"
            onClick={() => setForegroundApp('android_home')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              foregroundApp === 'android_home'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Home Screen
          </button>
          <button
            type="button"
            onClick={() => setForegroundApp('messages')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              foregroundApp === 'messages'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Other App
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[#151921] p-1 border border-white/10">
          {(['grassland', 'desert'] as MapEnvironment[]).map((env) => (
            <button
              key={env}
              type="button"
              onClick={() => setMapEnv(env)}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                mapEnv === env
                  ? 'bg-white/15 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {MAP_ASSETS[env].label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Phone/Game Viewport */}
      <div
        ref={containerRef}
        className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0A0C10] shadow-2xl select-none"
      >
        {isTargetAppForeground ? (
          <>
            {/* Range Backdrop with Zoom Transition */}
            <div
              className="absolute inset-0 transition-transform duration-150 ease-out"
              style={{
                transform: `scale(${currentScopeDef.zoom})`,
                transformOrigin: 'center center',
              }}
            >
              {!imgFailed[mapEnv] ? (
                <img
                  src={MAP_ASSETS[mapEnv].src}
                  alt={MAP_ASSETS[mapEnv].alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed((prev) => ({ ...prev, [mapEnv]: true }))}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-sky-950 via-slate-900 to-stone-900">
                  <Target className="h-12 w-12 text-slate-500" />
                </div>
              )}
            </div>

            {/* Subtle BGMI-style corner HUD hint */}
            <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-2 rounded-lg bg-black/55 px-2.5 py-1 text-xs text-slate-200 backdrop-blur-sm">
              <span className="font-mono-num">{targetApp.packageName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{currentScopeDef.zoom.toFixed(2)}x</span>
            </div>

            {/* ADS Scope Optic Overlay (Red Dot, Holo, 2x, 3x, 4x, 6x, 8x) */}
            <ScopeReticleOverlay scope={activeScope} />

            {/* ADS Touch-Zone Simulation Button */}
            <button
              type="button"
              onClick={toggleAdsQuick}
              style={{
                left: `${config.adsButtonZone.xPercent}%`,
                top: `${config.adsButtonZone.yPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              aria-label={isScopeOpen ? 'Close scope to hipfire' : 'Open ADS scope'}
              className={`absolute z-20 flex h-12 w-12 items-center justify-center rounded-full border text-xs font-semibold transition-all active:scale-95 ${
                isScopeOpen
                  ? 'border-amber-400 bg-amber-500/85 text-slate-950 shadow-lg'
                  : 'border-white/35 bg-black/45 text-white hover:bg-black/65 backdrop-blur-sm'
              }`}
            >
              {isScopeOpen ? 'HIP' : 'ADS'}
            </button>
          </>
        ) : (
          /* Simulated Android Home / Other App when not inside BGMI */
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-[#111622] to-slate-950 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-slate-300">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {foregroundApp === 'android_home' ? 'Android Home Launcher' : 'Messages App'}
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Overlay paused because foreground app does not match {targetApp.shortLabel} ({targetApp.packageName}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForegroundApp('target_game')}
              className="min-h-[44px] rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Switch Back to {targetApp.shortLabel}
            </button>
          </div>
        )}

        {/* Custom Crosshair Overlay (Centered, auto-hidden when scope opens or non-target app) */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-150 ${
            isCrosshairVisible ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={!isCrosshairVisible}
        >
          <CrosshairSvg
            styleId={config.style}
            color={config.color}
            opacity={config.opacity}
            rotation={config.rotation}
            size={config.size}
            thickness={config.thickness}
            gap={config.gap}
            centerDot={config.centerDot}
            outline={config.outline}
            canvasSize={132}
          />
        </div>

        {/* Draggable Floating Window Controller */}
        {config.floatingWindowEnabled && isTargetAppForeground && (
          <div
            style={{
              transform: `translate3d(${floatPos.x}px, ${floatPos.y}px, 0)`,
            }}
            className="absolute top-0 left-0 z-30 rounded-xl border border-white/20 bg-[#12161E]/90 text-white shadow-2xl backdrop-blur-md"
          >
            {/* Drag Handle Header */}
            <div
              onPointerDown={handleFloatPointerDown}
              onPointerMove={handleFloatPointerMove}
              onPointerUp={handleFloatPointerUp}
              onPointerCancel={handleFloatPointerUp}
              className="flex cursor-grab items-center justify-between gap-2 border-b border-white/10 px-2.5 py-1.5 active:cursor-grabbing touch-none"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
                <GripHorizontal className="h-3.5 w-3.5 text-amber-400" />
                {floatExpanded && <span>Float Pad</span>}
              </div>
              <button
                type="button"
                onClick={() => setFloatExpanded((prev) => !prev)}
                aria-label={floatExpanded ? 'Collapse floating window' : 'Expand floating window'}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
              >
                {floatExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>

            {floatExpanded && (
              <div className="grid w-[186px] grid-cols-2 gap-1.5 p-2">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ overlayEnabled: !config.overlayEnabled })}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors ${
                    config.overlayEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-white/5 text-slate-300 border border-white/10'
                  }`}
                >
                  {config.overlayEnabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{config.overlayEnabled ? 'Shown' : 'Hidden'}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleNextStyle}
                  className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <Crosshair className="h-3.5 w-3.5 text-amber-400" />
                  <span>Style</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateConfig({ rotation: (config.rotation + 45) % 360 })}
                  className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <RotateCw className="h-3.5 w-3.5 text-sky-400" />
                  <span className="font-mono-num">{config.rotation}°</span>
                </button>

                <button
                  type="button"
                  onClick={toggleAdsQuick}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors ${
                    isScopeOpen
                      ? 'border-amber-500/40 bg-amber-500/20 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  <span>{isScopeOpen ? 'Unscope' : 'Scope'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Scope Selector Strip (Tests Requirement #7: Auto-hide on Red Dot, 2x, 3x, 4x, 6x, 8x) */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#151921] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">
            Test Scope Auto-Hide
          </span>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>
              {!isTargetAppForeground
                ? `Hidden (not in ${targetApp.shortLabel})`
                : shouldAutoHideForCurrentScope
                  ? `Custom crosshair hidden on ${currentScopeDef.label}`
                  : isScopeOpen
                    ? `Custom crosshair kept on ${currentScopeDef.label}`
                    : config.overlayEnabled
                      ? 'Custom crosshair active on Hipfire'
                      : 'Overlay toggled off'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {SCOPE_DEFINITIONS.map((scopeDef) => {
            const active = activeScope === scopeDef.id;
            return (
              <button
                key={scopeDef.id}
                type="button"
                onClick={() => onScopeChange(scopeDef.id)}
                className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-[#1D222D] text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {scopeDef.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
