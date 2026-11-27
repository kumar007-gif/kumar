export type CrosshairCategory = 'normal' | 'professional';

export type CrosshairStyleId =
  | 'classic_plus'
  | 'simple_dot'
  | 'circle_dot'
  | 't_shape'
  | 'open_cross'
  | 'minimal_chevron'
  | 'pro_esports'
  | 'micro_halo'
  | 'tactical_bracket'
  | 'diagonal_x'
  | 'diamond_precision'
  | 'rangefinder_cross';

export interface CrosshairStylePreset {
  id: CrosshairStyleId;
  name: string;
  category: CrosshairCategory;
  description: string;
}

export type ScopeType =
  | 'hipfire'
  | 'red_dot'
  | 'holo'
  | '2x'
  | '3x'
  | '4x'
  | '6x'
  | '8x';

export interface ScopeDefinition {
  id: ScopeType;
  label: string;
  zoom: number;
  summary: string;
}

export interface TargetAppOption {
  packageName: string;
  name: string;
  shortLabel: string;
}

export type ScopeDetectionMethod = 'ads_touch_zone' | 'optic_luma_region' | 'manual_toggle';

export type MapEnvironment = 'grassland' | 'desert';

export interface CrosshairConfig {
  style: CrosshairStyleId;
  color: string;
  opacity: number; // 10 - 100
  rotation: number; // 0 - 360
  size: number; // 12 - 56 px radius
  thickness: number; // 1 - 5 px
  gap: number; // 0 - 16 px
  centerDot: boolean;
  outline: boolean;
  overlayEnabled: boolean;
  floatingWindowEnabled: boolean;
  targetAppPackage: string;
  autoHideOnScope: boolean;
  autoHideScopes: Record<Exclude<ScopeType, 'hipfire'>, boolean>;
  scopeDetectionMethod: ScopeDetectionMethod;
  adsButtonZone: {
    xPercent: number; // 0 - 100
    yPercent: number; // 0 - 100
    radiusPx: number;
  };
}
