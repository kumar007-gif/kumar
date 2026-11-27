import React, { useState } from 'react';
import {
  COLOR_SWATCHES,
  CROSSHAIR_STYLES,
  SCOPE_DEFINITIONS,
  TARGET_APPS,
} from '../data/crosshairPresets';
import type {
  CrosshairCategory,
  CrosshairConfig,
  ScopeDetectionMethod,
  ScopeType,
} from '../types/crosshair';
import { CrosshairSvg } from './CrosshairSvg';

interface CrosshairCustomizerProps {
  config: CrosshairConfig;
  onUpdateConfig: (partial: Partial<CrosshairConfig>) => void;
  onResetDefaults: () => void;
}

type CustomizerSection = 'styles' | 'appearance' | 'overlay_scope';

export const CrosshairCustomizer: React.FC<CrosshairCustomizerProps> = ({
  config,
  onUpdateConfig,
  onResetDefaults,
}) => {
  const [activeSection, setActiveSection] = useState<CustomizerSection>('styles');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CrosshairCategory>('all');

  const filteredStyles = CROSSHAIR_STYLES.filter((preset) =>
    categoryFilter === 'all' ? true : preset.category === categoryFilter
  );

  const scopeItems = SCOPE_DEFINITIONS.filter((s) => s.id !== 'hipfire') as {
    id: Exclude<ScopeType, 'hipfire'>;
    label: string;
    zoom: number;
    summary: string;
  }[];

  const toggleScopeRule = (scopeId: Exclude<ScopeType, 'hipfire'>) => {
    onUpdateConfig({
      autoHideScopes: {
        ...config.autoHideScopes,
        [scopeId]: !config.autoHideScopes[scopeId],
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#151921] p-4 sm:p-5">
      {/* Section Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-[#0D0F12] p-1">
          <button
            type="button"
            onClick={() => setActiveSection('styles')}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeSection === 'styles'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Styles
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('appearance')}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeSection === 'appearance'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Rotate & Color
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('overlay_scope')}
            className={`min-h-[44px] rounded-lg px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeSection === 'overlay_scope'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            App & Scope
          </button>
        </div>
      </div>

      {/* TAB 1: Crosshair Styles (Normal & Professional) */}
      {activeSection === 'styles' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#0D0F12] p-1">
              {(['all', 'normal', 'professional'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[40px] rounded-lg px-3 text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                    categoryFilter === cat
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'All (12)' : cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onResetDefaults}
              className="min-h-[40px] rounded-lg px-3 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-white whitespace-nowrap"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {filteredStyles.map((preset) => {
              const selected = config.style === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateConfig({ style: preset.id })}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors ${
                    selected
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-white/10 bg-[#1B202B] hover:border-white/25'
                  }`}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#0D0F12]">
                    <CrosshairSvg
                      styleId={preset.id}
                      color={config.color}
                      opacity={100}
                      rotation={config.rotation}
                      size={18}
                      thickness={2}
                      gap={4}
                      centerDot={config.centerDot}
                      outline={false}
                      canvasSize={52}
                    />
                  </div>
                  <div className="w-full">
                    <div className="truncate text-xs font-semibold text-white">
                      {preset.name}
                    </div>
                    <div className="mt-0.5 text-[11px] capitalize text-slate-400">
                      {preset.category}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Rotation, Color, Opacity & Geometry */}
      {activeSection === 'appearance' && (
        <div className="flex flex-col gap-5">
          {/* Color Picker */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Crosshair Color</span>
              <span className="font-mono-num text-xs text-slate-400 uppercase">{config.color}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {COLOR_SWATCHES.map((swatch) => {
                const active = config.color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Select ${swatch.name}`}
                    onClick={() => onUpdateConfig({ color: swatch.hex })}
                    className={`h-11 w-11 rounded-xl border-2 transition-transform active:scale-95 ${
                      active ? 'border-white scale-105' : 'border-white/15'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}

              <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#1B202B] px-3 text-xs font-medium text-slate-200 hover:border-white/30">
                <span
                  className="h-4 w-4 rounded-full border border-white/25"
                  style={{ backgroundColor: config.color }}
                />
                <span>Custom</span>
                <input
                  type="color"
                  value={config.color}
                  onChange={(e) => onUpdateConfig({ color: e.target.value })}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Rotation Slider + Quick Presets */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="rotation-slider" className="text-xs font-semibold text-slate-200">
                Rotation Angle
              </label>
              <span className="font-mono-num text-xs font-semibold text-amber-400">
                {config.rotation}°
              </span>
            </div>
            <input
              id="rotation-slider"
              type="range"
              min={0}
              max={360}
              step={1}
              value={config.rotation}
              onChange={(e) => onUpdateConfig({ rotation: Number(e.target.value) })}
              className="h-9 w-full"
            />
            <div className="grid grid-cols-4 gap-2">
              {[0, 45, 90, 180].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => onUpdateConfig({ rotation: deg })}
                  className={`min-h-[40px] rounded-lg border text-xs font-mono-num transition-colors ${
                    config.rotation === deg
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-white/10 bg-[#1B202B] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          {/* Opacity Slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="opacity-slider" className="text-xs font-semibold text-slate-200">
                Opacity
              </label>
              <span className="font-mono-num text-xs font-semibold text-amber-400">
                {config.opacity}%
              </span>
            </div>
            <input
              id="opacity-slider"
              type="range"
              min={10}
              max={100}
              step={1}
              value={config.opacity}
              onChange={(e) => onUpdateConfig({ opacity: Number(e.target.value) })}
              className="h-9 w-full"
            />
          </div>

          {/* Size, Thickness, Gap */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="size-slider" className="text-slate-300">Size</label>
                <span className="font-mono-num text-slate-400">{config.size}px</span>
              </div>
              <input
                id="size-slider"
                type="range"
                min={12}
                max={52}
                value={config.size}
                onChange={(e) => onUpdateConfig({ size: Number(e.target.value) })}
                className="h-9 w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="thickness-slider" className="text-slate-300">Stroke</label>
                <span className="font-mono-num text-slate-400">{config.thickness}px</span>
              </div>
              <input
                id="thickness-slider"
                type="range"
                min={1}
                max={5}
                step={0.5}
                value={config.thickness}
                onChange={(e) => onUpdateConfig({ thickness: Number(e.target.value) })}
                className="h-9 w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="gap-slider" className="text-slate-300">Center Gap</label>
                <span className="font-mono-num text-slate-400">{config.gap}px</span>
              </div>
              <input
                id="gap-slider"
                type="range"
                min={0}
                max={16}
                value={config.gap}
                onChange={(e) => onUpdateConfig({ gap: Number(e.target.value) })}
                className="h-9 w-full"
              />
            </div>
          </div>

          {/* Center Dot & Contrast Outline */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateConfig({ centerDot: !config.centerDot })}
              className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                config.centerDot
                  ? 'border-amber-500/60 bg-amber-500/10 text-white'
                  : 'border-white/10 bg-[#1B202B] text-slate-400'
              }`}
            >
              <span>Center Dot</span>
              <span>{config.centerDot ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateConfig({ outline: !config.outline })}
              className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                config.outline
                  ? 'border-amber-500/60 bg-amber-500/10 text-white'
                  : 'border-white/10 bg-[#1B202B] text-slate-400'
              }`}
            >
              <span>Dark Outline</span>
              <span>{config.outline ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Specific App Overlay, Floating Window & Scope Auto-Hide */}
      {activeSection === 'overlay_scope' && (
        <div className="flex flex-col gap-5">
          {/* Target Specific App */}
          <div className="flex flex-col gap-2">
            <label htmlFor="target-app-select" className="text-xs font-semibold text-slate-200">
              Overlay Only On Specific App
            </label>
            <select
              id="target-app-select"
              value={config.targetAppPackage}
              onChange={(e) => onUpdateConfig({ targetAppPackage: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#1B202B] px-3 text-xs font-medium text-white focus:border-amber-500 focus:outline-none"
            >
              {TARGET_APPS.map((app) => (
                <option key={app.packageName} value={app.packageName}>
                  {app.name} ({app.packageName})
                </option>
              ))}
            </select>
          </div>

          {/* Floating Window & Overlay Master Toggles */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onUpdateConfig({ overlayEnabled: !config.overlayEnabled })}
              className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                config.overlayEnabled
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-white'
                  : 'border-white/10 bg-[#1B202B] text-slate-400'
              }`}
            >
              <span>Crosshair Overlay</span>
              <span>{config.overlayEnabled ? 'Active' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateConfig({ floatingWindowEnabled: !config.floatingWindowEnabled })
              }
              className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                config.floatingWindowEnabled
                  ? 'border-amber-500/50 bg-amber-500/10 text-white'
                  : 'border-white/10 bg-[#1B202B] text-slate-400'
              }`}
            >
              <span>Floating Window Pad</span>
              <span>{config.floatingWindowEnabled ? 'Shown' : 'Hidden'}</span>
            </button>
          </div>

          {/* Scope Auto-Hide Configuration */}
          <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0D0F12] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-white">
                  Auto-Hide When Scope Opens
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Hides custom crosshair immediately when ADS optics open
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateConfig({ autoHideOnScope: !config.autoHideOnScope })}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  config.autoHideOnScope
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-white/10 text-slate-300'
                }`}
              >
                {config.autoHideOnScope ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {scopeItems.map((scope) => {
                const enabled = config.autoHideScopes[scope.id];
                return (
                  <button
                    key={scope.id}
                    type="button"
                    disabled={!config.autoHideOnScope}
                    onClick={() => toggleScopeRule(scope.id)}
                    className={`min-h-[40px] rounded-lg border px-2 text-xs font-medium transition-colors disabled:opacity-40 ${
                      enabled
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                        : 'border-white/10 bg-[#151921] text-slate-400'
                    }`}
                  >
                    {scope.label}
                  </button>
                );
              })}
            </div>

            {/* Android Scope Detection Strategy */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[11px] font-medium text-slate-300">
                Android Scope Trigger Method
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    {
                      id: 'ads_touch_zone',
                      label: 'ADS Button Zone',
                      desc: 'Hides on mapped Scope button tap',
                    },
                    {
                      id: 'optic_luma_region',
                      label: 'Optic Edge Detector',
                      desc: 'Samples scope vignette pixels',
                    },
                    {
                      id: 'manual_toggle',
                      label: 'Floating Quick Switch',
                      desc: 'Manual toggle via Float Pad',
                    },
                  ] as { id: ScopeDetectionMethod; label: string; desc: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateConfig({ scopeDetectionMethod: mode.id })}
                    className={`flex min-h-[54px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors ${
                      config.scopeDetectionMethod === mode.id
                        ? 'border-amber-500 bg-amber-500/10 text-white'
                        : 'border-white/10 bg-[#151921] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-semibold">{mode.label}</span>
                    <span className="text-[10px] text-slate-400">{mode.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* ADS Button Position Calibration */}
            {config.scopeDetectionMethod === 'ads_touch_zone' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">ADS Zone X</span>
                    <span className="font-mono-num text-slate-300">
                      {config.adsButtonZone.xPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={92}
                    value={config.adsButtonZone.xPercent}
                    onChange={(e) =>
                      onUpdateConfig({
                        adsButtonZone: {
                          ...config.adsButtonZone,
                          xPercent: Number(e.target.value),
                        },
                      })
                    }
                    className="h-8 w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">ADS Zone Y</span>
                    <span className="font-mono-num text-slate-300">
                      {config.adsButtonZone.yPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={88}
                    value={config.adsButtonZone.yPercent}
                    onChange={(e) =>
                      onUpdateConfig({
                        adsButtonZone: {
                          ...config.adsButtonZone,
                          yPercent: Number(e.target.value),
                        },
                      })
                    }
                    className="h-8 w-full"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
