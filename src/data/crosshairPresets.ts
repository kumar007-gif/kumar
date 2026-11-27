import type {
  CrosshairConfig,
  CrosshairStylePreset,
  ScopeDefinition,
  TargetAppOption,
} from '../types/crosshair';

export const CROSSHAIR_STYLES: CrosshairStylePreset[] = [
  // Normal presets
  {
    id: 'classic_plus',
    name: 'Classic Plus',
    category: 'normal',
    description: 'Balanced four-way reticle for everyday hipfire tracking',
  },
  {
    id: 'simple_dot',
    name: 'Precision Dot',
    category: 'normal',
    description: 'Zero-clutter center point for clean close-range sprays',
  },
  {
    id: 'circle_dot',
    name: 'Circle & Dot',
    category: 'normal',
    description: 'Shotgun and SMG spread ring with fixed center anchor',
  },
  {
    id: 't_shape',
    name: 'Open T-Bar',
    category: 'normal',
    description: 'Unobstructed upper sightline for tracking headshots',
  },
  {
    id: 'open_cross',
    name: 'Wide Cross',
    category: 'normal',
    description: 'High-visibility arms with generous center clearance',
  },
  {
    id: 'minimal_chevron',
    name: 'Single Chevron',
    category: 'normal',
    description: 'Pointed apex marker that keeps targets visible underneath',
  },
  // Professional presets
  {
    id: 'pro_esports',
    name: 'Esports Dynamic',
    category: 'professional',
    description: 'Tapered tournament cross with micro center point',
  },
  {
    id: 'micro_halo',
    name: 'Micro Halo',
    category: 'professional',
    description: 'Broken arc ring calibrated for rapid spray transfers',
  },
  {
    id: 'tactical_bracket',
    name: 'Corner Brackets',
    category: 'professional',
    description: 'Framed peripheral brackets leaving center completely clear',
  },
  {
    id: 'diagonal_x',
    name: 'Diagonal X-Pro',
    category: 'professional',
    description: '45-degree angled arms designed to avoid horizontal clutter',
  },
  {
    id: 'diamond_precision',
    name: 'Hollow Diamond',
    category: 'professional',
    description: 'Geometric diamond aperture for steady DMR alignment',
  },
  {
    id: 'rangefinder_cross',
    name: 'Stadia Rangefinder',
    category: 'professional',
    description: 'Graduated horizontal ticks for lead and drop estimation',
  },
];

export const COLOR_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Tactical Green', hex: '#22C55E' },
  { name: 'Electric Cyan', hex: '#06B6D4' },
  { name: 'Crimson Red', hex: '#EF4444' },
  { name: 'Amber Gold', hex: '#F59E0B' },
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Vivid Magenta', hex: '#EC4899' },
];

export const SCOPE_DEFINITIONS: ScopeDefinition[] = [
  { id: 'hipfire', label: 'Hipfire', zoom: 1.0, summary: 'Custom crosshair active' },
  { id: 'red_dot', label: 'Red Dot', zoom: 1.25, summary: '1x reflex optic' },
  { id: 'holo', label: 'Holo', zoom: 1.25, summary: 'Holographic ring' },
  { id: '2x', label: '2x', zoom: 1.65, summary: 'Close-mid optic' },
  { id: '3x', label: '3x', zoom: 2.15, summary: 'Backlit BDC optic' },
  { id: '4x', label: '4x', zoom: 2.75, summary: 'ACOG chevron optic' },
  { id: '6x', label: '6x', zoom: 3.6, summary: 'Variable DMR optic' },
  { id: '8x', label: '8x', zoom: 4.6, summary: 'Long-range sniper optic' },
];

export const TARGET_APPS: TargetAppOption[] = [
  {
    packageName: 'com.pubg.imobile',
    name: 'BGMI (Battlegrounds Mobile India)',
    shortLabel: 'BGMI',
  },
  {
    packageName: 'com.pubg.imobile.lite',
    name: 'BGMI Lite',
    shortLabel: 'BGMI Lite',
  },
  {
    packageName: 'com.tencent.ig',
    name: 'PUBG Mobile Global',
    shortLabel: 'PUBG Global',
  },
  {
    packageName: 'com.activision.callofduty.shooter',
    name: 'Call of Duty: Mobile',
    shortLabel: 'COD Mobile',
  },
  {
    packageName: 'com.dts.freefiremax',
    name: 'Free Fire MAX',
    shortLabel: 'Free Fire',
  },
];

export const DEFAULT_CROSSHAIR_CONFIG: CrosshairConfig = {
  style: 'pro_esports',
  color: '#22C55E',
  opacity: 90,
  rotation: 0,
  size: 26,
  thickness: 2,
  gap: 5,
  centerDot: true,
  outline: true,
  overlayEnabled: true,
  floatingWindowEnabled: true,
  targetAppPackage: 'com.pubg.imobile',
  autoHideOnScope: true,
  autoHideScopes: {
    red_dot: true,
    holo: true,
    '2x': true,
    '3x': true,
    '4x': true,
    '6x': true,
    '8x': true,
  },
  scopeDetectionMethod: 'ads_touch_zone',
  adsButtonZone: {
    xPercent: 86,
    yPercent: 52,
    radiusPx: 30,
  },
};
