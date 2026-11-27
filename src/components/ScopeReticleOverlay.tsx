import React from 'react';
import type { ScopeType } from '../types/crosshair';

interface ScopeReticleOverlayProps {
  scope: ScopeType;
}

export const ScopeReticleOverlay: React.FC<ScopeReticleOverlayProps> = ({ scope }) => {
  if (scope === 'hipfire') return null;

  // Reflex optics (Red Dot & Holo) have translucent frames; magnified scopes (2x-8x) have dark peripheral vignette
  const isMagnified = scope !== 'red_dot' && scope !== 'holo';

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {isMagnified && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 27%, rgba(5, 7, 10, 0.92) 31%, rgba(5, 7, 10, 0.98) 100%)',
          }}
        />
      )}

      <svg
        viewBox="0 0 320 320"
        className="relative z-10 h-full max-h-[300px] w-full max-w-[300px]"
        aria-hidden="true"
      >
        {scope === 'red_dot' && (
          <>
            <rect
              x="68"
              y="72"
              width="184"
              height="156"
              rx="22"
              fill="rgba(16, 24, 34, 0.12)"
              stroke="#1E242B"
              strokeWidth="11"
            />
            <rect
              x="74"
              y="78"
              width="172"
              height="144"
              rx="16"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
            <circle cx="160" cy="160" r="6" fill="rgba(239, 68, 68, 0.28)" />
            <circle cx="160" cy="160" r="2.6" fill="#EF4444" />
          </>
        )}

        {scope === 'holo' && (
          <>
            <rect
              x="64"
              y="68"
              width="192"
              height="164"
              rx="14"
              fill="rgba(16, 24, 34, 0.14)"
              stroke="#1A1F26"
              strokeWidth="14"
            />
            <circle cx="160" cy="160" r="26" fill="none" stroke="#EF4444" strokeWidth="1.8" strokeDasharray="10 5" />
            <line x1="160" y1="127" x2="160" y2="137" stroke="#EF4444" strokeWidth="2" />
            <line x1="160" y1="183" x2="160" y2="193" stroke="#EF4444" strokeWidth="2" />
            <line x1="127" y1="160" x2="137" y2="160" stroke="#EF4444" strokeWidth="2" />
            <line x1="183" y1="160" x2="193" y2="160" stroke="#EF4444" strokeWidth="2" />
            <circle cx="160" cy="160" r="2.2" fill="#EF4444" />
          </>
        )}

        {scope === '2x' && (
          <>
            <circle cx="160" cy="160" r="96" fill="none" stroke="#171C22" strokeWidth="12" />
            <circle cx="160" cy="160" r="28" fill="none" stroke="#22C55E" strokeWidth="1.8" />
            <line x1="160" y1="120" x2="160" y2="134" stroke="#22C55E" strokeWidth="1.8" />
            <line x1="160" y1="186" x2="160" y2="200" stroke="#22C55E" strokeWidth="1.8" />
            <line x1="120" y1="160" x2="134" y2="160" stroke="#22C55E" strokeWidth="1.8" />
            <line x1="186" y1="160" x2="200" y2="160" stroke="#22C55E" strokeWidth="1.8" />
            <circle cx="160" cy="160" r="2.4" fill="#22C55E" />
          </>
        )}

        {scope === '3x' && (
          <>
            <circle cx="160" cy="160" r="96" fill="none" stroke="#15191F" strokeWidth="12" />
            <line x1="66" y1="160" x2="140" y2="160" stroke="#111827" strokeWidth="2.5" />
            <line x1="180" y1="160" x2="254" y2="160" stroke="#111827" strokeWidth="2.5" />
            <line x1="160" y1="164" x2="160" y2="254" stroke="#111827" strokeWidth="2.2" />
            <polyline points="148,166 160,154 172,166" fill="none" stroke="#EF4444" strokeWidth="2.2" />
            <circle cx="160" cy="176" r="1.8" fill="#111827" />
            <circle cx="160" cy="190" r="1.8" fill="#111827" />
            <circle cx="160" cy="204" r="1.8" fill="#111827" />
          </>
        )}

        {scope === '4x' && (
          <>
            <circle cx="160" cy="160" r="96" fill="none" stroke="#14181E" strokeWidth="14" />
            <line x1="66" y1="160" x2="136" y2="160" stroke="#111827" strokeWidth="2.4" />
            <line x1="184" y1="160" x2="254" y2="160" stroke="#111827" strokeWidth="2.4" />
            <line x1="160" y1="166" x2="160" y2="254" stroke="#111827" strokeWidth="2.2" />
            <polyline points="150,166 160,155 170,166" fill="none" stroke="#EF4444" strokeWidth="2.4" />
            <line x1="152" y1="176" x2="168" y2="176" stroke="#111827" strokeWidth="1.6" />
            <line x1="154" y1="190" x2="166" y2="190" stroke="#111827" strokeWidth="1.6" />
            <line x1="155" y1="204" x2="165" y2="204" stroke="#111827" strokeWidth="1.6" />
          </>
        )}

        {(scope === '6x' || scope === '8x') && (
          <>
            <circle cx="160" cy="160" r="98" fill="none" stroke="#11151B" strokeWidth="14" />
            <line x1="64" y1="160" x2="256" y2="160" stroke="#0F172A" strokeWidth="1.4" />
            <line x1="160" y1="64" x2="160" y2="256" stroke="#0F172A" strokeWidth="1.4" />
            {/* Heavy outer posts */}
            <line x1="64" y1="160" x2="106" y2="160" stroke="#0B0F17" strokeWidth="4" />
            <line x1="214" y1="160" x2="256" y2="160" stroke="#0B0F17" strokeWidth="4" />
            <line x1="160" y1="214" x2="160" y2="256" stroke="#0B0F17" strokeWidth="4" />
            {/* Mil-dots */}
            {[-36, -24, -12, 12, 24, 36].map((offset) => (
              <React.Fragment key={offset}>
                <circle cx={160 + offset} cy={160} r={1.6} fill="#0F172A" />
                <circle cx={160} cy={160 + offset} r={1.6} fill="#0F172A" />
              </React.Fragment>
            ))}
            <circle cx="160" cy="160" r="2.2" fill="#EF4444" />
          </>
        )}
      </svg>
    </div>
  );
};
