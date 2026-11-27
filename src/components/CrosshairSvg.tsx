import React from 'react';
import type { CrosshairStyleId } from '../types/crosshair';

interface CrosshairSvgProps {
  styleId: CrosshairStyleId;
  color: string;
  opacity: number; // 0 - 100
  rotation: number; // 0 - 360
  size: number; // px radius
  thickness: number; // px strokeWidth
  gap: number; // px center gap
  centerDot: boolean;
  outline: boolean;
  canvasSize?: number;
  className?: string;
}

export const CrosshairSvg: React.FC<CrosshairSvgProps> = ({
  styleId,
  color,
  opacity,
  rotation,
  size,
  thickness,
  gap,
  centerDot,
  outline,
  canvasSize = 120,
  className = '',
}) => {
  const c = canvasSize / 2;
  const r = size;
  const g = gap;
  const sw = thickness;

  const renderGeometry = (isOutlinePass: boolean) => {
    const strokeColor = isOutlinePass ? '#000000' : color;
    const strokeW = isOutlinePass ? sw + 2 : sw;
    const dotRadius = isOutlinePass ? Math.max(1.8, sw * 0.72) + 1 : Math.max(1.8, sw * 0.72);
    const commonStroke = {
      stroke: strokeColor,
      strokeWidth: strokeW,
      strokeLinecap: 'round' as const,
      strokeLinejoin: 'round' as const,
      fill: 'none',
    };

    switch (styleId) {
      case 'classic_plus':
        return (
          <>
            <line x1={c} y1={c - g} x2={c} y2={c - r} {...commonStroke} />
            <line x1={c} y1={c + g} x2={c} y2={c + r} {...commonStroke} />
            <line x1={c - g} y1={c} x2={c - r} y2={c} {...commonStroke} />
            <line x1={c + g} y1={c} x2={c + r} y2={c} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );

      case 'simple_dot':
        return (
          <circle
            cx={c}
            cy={c}
            r={isOutlinePass ? Math.max(2.6, sw * 1.35) + 1.2 : Math.max(2.6, sw * 1.35)}
            fill={strokeColor}
          />
        );

      case 'circle_dot':
        return (
          <>
            <circle cx={c} cy={c} r={Math.max(8, r * 0.72)} {...commonStroke} />
            <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />
          </>
        );

      case 't_shape':
        return (
          <>
            <line x1={c} y1={c + g} x2={c} y2={c + r} {...commonStroke} />
            <line x1={c - g} y1={c} x2={c - r} y2={c} {...commonStroke} />
            <line x1={c + g} y1={c} x2={c + r} y2={c} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );

      case 'open_cross': {
        const wideGap = Math.max(8, g + 5);
        const arm = Math.max(wideGap + 6, r);
        return (
          <>
            <line x1={c} y1={c - wideGap} x2={c} y2={c - arm} {...commonStroke} />
            <line x1={c} y1={c + wideGap} x2={c} y2={c + arm} {...commonStroke} />
            <line x1={c - wideGap} y1={c} x2={c - arm} y2={c} {...commonStroke} />
            <line x1={c + wideGap} y1={c} x2={c + arm} y2={c} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );
      }

      case 'minimal_chevron': {
        const wing = Math.max(8, r * 0.52);
        return (
          <>
            <polyline
              points={`${c - wing},${c + wing * 0.75} ${c},${c - wing * 0.25} ${c + wing},${c + wing * 0.75}`}
              {...commonStroke}
            />
            {centerDot && <circle cx={c} cy={c + 2} r={dotRadius * 0.85} fill={strokeColor} />}
          </>
        );
      }

      case 'pro_esports': {
        const inner = Math.max(4, g);
        const outer = Math.max(inner + 8, r);
        const tick = Math.max(3, r * 0.2);
        return (
          <>
            <line x1={c} y1={c - inner} x2={c} y2={c - outer} {...commonStroke} />
            <line x1={c} y1={c + inner} x2={c} y2={c + outer} {...commonStroke} />
            <line x1={c - inner} y1={c} x2={c - outer} y2={c} {...commonStroke} />
            <line x1={c + inner} y1={c} x2={c + outer} y2={c} {...commonStroke} />
            {/* Subtle outer framing ticks */}
            <line x1={c - tick} y1={c - outer} x2={c + tick} y2={c - outer} {...commonStroke} strokeWidth={Math.max(1, strokeW * 0.8)} />
            <line x1={c - tick} y1={c + outer} x2={c + tick} y2={c + outer} {...commonStroke} strokeWidth={Math.max(1, strokeW * 0.8)} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );
      }

      case 'micro_halo': {
        const ringR = Math.max(10, r * 0.65);
        const arcOffset = ringR * 0.7;
        return (
          <>
            <path
              d={`M ${c - arcOffset} ${c - arcOffset} A ${ringR} ${ringR} 0 0 1 ${c + arcOffset} ${c - arcOffset}`}
              {...commonStroke}
            />
            <path
              d={`M ${c + arcOffset} ${c + arcOffset} A ${ringR} ${ringR} 0 0 1 ${c - arcOffset} ${c + arcOffset}`}
              {...commonStroke}
            />
            <line x1={c - ringR - 5} y1={c} x2={c - ringR + 2} y2={c} {...commonStroke} />
            <line x1={c + ringR - 2} y1={c} x2={c + ringR + 5} y2={c} {...commonStroke} />
            <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />
          </>
        );
      }

      case 'tactical_bracket': {
        const b = Math.max(9, r * 0.56);
        const leg = Math.max(5, r * 0.34);
        return (
          <>
            <polyline points={`${c - b},${c - b + leg} ${c - b},${c - b} ${c - b + leg},${c - b}`} {...commonStroke} />
            <polyline points={`${c + b - leg},${c - b} ${c + b},${c - b} ${c + b},${c - b + leg}`} {...commonStroke} />
            <polyline points={`${c - b},${c + b - leg} ${c - b},${c + b} ${c - b + leg},${c + b}`} {...commonStroke} />
            <polyline points={`${c + b - leg},${c + b} ${c + b},${c + b} ${c + b},${c + b - leg}`} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );
      }

      case 'diagonal_x': {
        const dIn = Math.max(4, g * 0.85);
        const dOut = Math.max(dIn + 7, r * 0.78);
        return (
          <>
            <line x1={c - dIn} y1={c - dIn} x2={c - dOut} y2={c - dOut} {...commonStroke} />
            <line x1={c + dIn} y1={c - dIn} x2={c + dOut} y2={c - dOut} {...commonStroke} />
            <line x1={c - dIn} y1={c + dIn} x2={c - dOut} y2={c + dOut} {...commonStroke} />
            <line x1={c + dIn} y1={c + dIn} x2={c + dOut} y2={c + dOut} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );
      }

      case 'diamond_precision': {
        const d = Math.max(8, r * 0.55);
        return (
          <>
            <polygon
              points={`${c},${c - d} ${c + d},${c} ${c},${c + d} ${c - d},${c}`}
              {...commonStroke}
            />
            <line x1={c - d - 6} y1={c} x2={c - d} y2={c} {...commonStroke} />
            <line x1={c + d} y1={c} x2={c + d + 6} y2={c} {...commonStroke} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius * 0.9} fill={strokeColor} />}
          </>
        );
      }

      case 'rangefinder_cross': {
        const inner = Math.max(4, g);
        const outer = Math.max(inner + 10, r);
        const mid = inner + (outer - inner) * 0.48;
        return (
          <>
            <line x1={c} y1={c - inner} x2={c} y2={c - outer * 0.82} {...commonStroke} />
            <line x1={c} y1={c + inner} x2={c} y2={c + outer} {...commonStroke} />
            <line x1={c - inner} y1={c} x2={c - outer} y2={c} {...commonStroke} />
            <line x1={c + inner} y1={c} x2={c + outer} y2={c} {...commonStroke} />
            {/* Stadia sub-ticks */}
            <line x1={c - mid} y1={c - 3} x2={c - mid} y2={c + 3} {...commonStroke} strokeWidth={Math.max(1, strokeW * 0.8)} />
            <line x1={c + mid} y1={c - 3} x2={c + mid} y2={c + 3} {...commonStroke} strokeWidth={Math.max(1, strokeW * 0.8)} />
            <line x1={c - 3} y1={c + mid} x2={c + 3} y2={c + mid} {...commonStroke} strokeWidth={Math.max(1, strokeW * 0.8)} />
            {centerDot && <circle cx={c} cy={c} r={dotRadius} fill={strokeColor} />}
          </>
        );
      }
    }
  };

  return (
    <svg
      width={canvasSize}
      height={canvasSize}
      viewBox={`0 0 ${canvasSize} ${canvasSize}`}
      className={`pointer-events-none select-none ${className}`}
      style={{
        opacity: opacity / 100,
        transform: `rotate(${rotation}deg)`,
        transition: 'opacity 140ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      aria-hidden="true"
    >
      {outline && <g opacity={0.78}>{renderGeometry(true)}</g>}
      <g>{renderGeometry(false)}</g>
    </svg>
  );
};
