import React from 'react';

export function ImigongoHeaderSVG() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', width: '100%', height: 'var(--desktop-header-height)' }}
      className="imigongo-header-svg"
    >
      {/* Black background */}
      <rect width="1440" height="100" fill="var(--color-black)" />
      {/* Red zigzag pattern */}
      <path
        d="M0 90 L20 70 L40 90 L60 70 L80 90 L100 70 L120 90 L140 70 L160 90 L180 70 L200 90 L220 70 L240 90 L260 70 L280 90 L300 70 L320 90 L340 70 L360 90 L380 70 L400 90 L420 70 L440 90 L460 70 L480 90 L500 70 L520 90 L540 70 L560 90 L580 70 L600 90 L620 70 L640 90 L660 70 L680 90 L700 70 L720 90 L740 70 L760 90 L780 70 L800 90 L820 70 L840 90 L860 70 L880 90 L900 70 L920 90 L940 70 L960 90 L980 70 L1000 90 L1020 70 L1040 90 L1060 70 L1080 90 L1100 70 L1120 90 L1140 70 L1160 90 L1180 70 L1200 90 L1220 70 L1240 90 L1260 70 L1280 90 L1300 70 L1320 90 L1340 70 L1360 90 L1380 70 L1400 90 L1420 70 L1440 90"
        stroke="var(--color-red)"
        strokeWidth="3"
        fill="none"
      />
      {/* Gold dot pattern */}
      {Array.from({ length: 36 }).map((_, i) => (
        <circle
          key={`dot-${i}`}
          cx={20 + i * 40}
          cy={50}
          r="2.5"
          fill="var(--color-gold)"
        />
      ))}
      {/* Concentric circle motifs */}
      {[100, 340, 580, 820, 1060, 1300].map((cx, idx) => (
        <g key={`motif-${idx}`}>
          <circle cx={cx} cy={40} r="16" fill="none" stroke="var(--color-red)" strokeWidth="2" />
          <circle cx={cx} cy={40} r="10" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" />
          <circle cx={cx} cy={40} r="4" fill="var(--color-red)" />
        </g>
      ))}
      {/* Triangle edge decorations */}
      {[0, 180, 360, 540, 720, 900, 1080, 1260].map((x, idx) => (
        <polygon
          key={`tri-${idx}`}
          points={`${x},100 ${x + 30},70 ${x + 60},100`}
          fill={idx % 2 === 0 ? 'var(--color-red)' : 'var(--color-gold)'}
          opacity="0.3"
        />
      ))}
    </svg>
  );
}

export function ImigongoDividerSVG() {
  return (
    <svg
      width="100%"
      height="24"
      viewBox="0 0 400 24"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', width: '100%' }}
    >
      {/* Left end cap */}
      <polygon points="0,12 16,4 16,20" fill="var(--color-red)" />
      {/* Left line */}
      <rect x="16" y="10" width="170" height="4" fill="var(--color-red)" rx="2" />
      {/* Gold diamond center */}
      <polygon points="200,2 216,12 200,22 184,12" fill="var(--color-gold)" />
      <polygon points="200,6 210,12 200,18 190,12" fill="var(--color-red)" />
      {/* Right line */}
      <rect x="216" y="10" width="170" height="4" fill="var(--color-red)" rx="2" />
      {/* Right end cap */}
      <polygon points="400,12 384,4 384,20" fill="var(--color-red)" />
    </svg>
  );
}

export function ImigongoCornerSVG({ size = 40, corner = 'top-left' }) {
  let rotation = 0;
  if (corner === 'top-right') rotation = 90;
  else if (corner === 'bottom-right') rotation = 180;
  else if (corner === 'bottom-left') rotation = 270;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* Red right triangle */}
      <polygon points="0,0 40,0 0,40" fill="var(--color-red)" opacity="0.15" />
      {/* Gold inner triangle */}
      <polygon points="0,0 28,0 0,28" fill="var(--color-gold)" opacity="0.1" />
      {/* Gold dot accent */}
      <circle cx="8" cy="8" r="3" fill="var(--color-gold)" />
      {/* Small red dot */}
      <circle cx="18" cy="4" r="2" fill="var(--color-red)" />
      {/* Small gold dot */}
      <circle cx="4" cy="18" r="2" fill="var(--color-gold)" />
    </svg>
  );
}

export function ImigongoCardBorder({ children, className = '' }) {
  return (
    <div className={className} style={{ position: 'relative' }}>
      {/* Top zigzag border */}
      <div
        style={{
          height: 12,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <svg
          width="100%"
          height="12"
          viewBox="0 0 200 12"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block', width: '100%', height: 12 }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <polygon
              key={`top-${i}`}
              points={`${i * 10},0 ${i * 10 + 5},12 ${i * 10 + 10},0`}
              fill={i % 2 === 0 ? 'var(--color-red)' : 'transparent'}
            />
          ))}
        </svg>
      </div>
      {children}
      {/* Bottom gold triangles border */}
      <div
        style={{
          height: 12,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <svg
          width="100%"
          height="12"
          viewBox="0 0 200 12"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block', width: '100%', height: 12 }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <polygon
              key={`bot-${i}`}
              points={`${i * 10},12 ${i * 10 + 5},0 ${i * 10 + 10},12`}
              fill={i % 2 === 0 ? 'var(--color-gold)' : 'transparent'}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

export function ImigongoSpiralSVG({ size = 60, animated = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        animation: animated ? 'spin 4s linear infinite' : 'none',
        transformOrigin: 'center',
      }}
    >
      {/* Spiral path */}
      <path
        d="M30 30
           C30 20, 40 15, 45 25
           C50 35, 40 50, 25 48
           C10 46, 8 25, 20 18
           C32 11, 48 18, 50 32
           C52 46, 38 55, 25 52"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Center dot */}
      <circle cx="30" cy="30" r="3" fill="var(--color-red)" />
    </svg>
  );
}

export function ImigongoDiamondSVG({ size = 40, nested = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer diamond */}
      <polygon
        points="20,2 38,20 20,38 2,20"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="2"
      />
      {nested && (
        <>
          {/* Middle diamond */}
          <polygon
            points="20,8 32,20 20,32 8,20"
            fill="none"
            stroke="var(--color-red)"
            strokeWidth="1.5"
          />
          {/* Inner diamond */}
          <polygon
            points="20,14 26,20 20,26 14,20"
            fill="var(--color-gold)"
          />
        </>
      )}
    </svg>
  );
}

export { ImigongoCardBorder as default };
