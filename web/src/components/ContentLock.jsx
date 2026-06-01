import React from 'react';

export default function ContentLock({
  title = 'Content Locked',
  message = 'Complete learning to unlock',
  progress = 0,
  required = 100,
}) {
  const pct = Math.min((progress / Math.max(required, 1)) * 100, 100);

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--color-earth)',
        padding: 'var(--space-xl)',
        textAlign: 'center',
        color: 'var(--color-cream)',
        overflow: 'hidden',
        minHeight: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-md)',
      }}
    >
      {/* Decorative top pattern */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: 'repeating-linear-gradient(90deg, var(--color-red) 0px, var(--color-red) 8px, var(--color-gold) 8px, var(--color-gold) 16px)',
        }}
      />

      {/* Padlock SVG - Imigongo style */}
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ animation: 'pulse 2s ease-in-out infinite' }}
      >
        {/* Outer diamond */}
        <polygon
          points="32,4 60,32 32,60 4,32"
          fill="var(--color-gold)"
          opacity="0.15"
          stroke="var(--color-gold)"
          strokeWidth="2"
        />
        {/* Lock body */}
        <rect x="22" y="28" width="20" height="16" rx="3" fill="var(--color-cream)" />
        {/* Lock shackle */}
        <path
          d="M22 28V22a10 10 0 0120 0v6"
          stroke="var(--color-cream)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Keyhole */}
        <circle cx="32" cy="36" r="3" fill="var(--color-red)" />
        <rect x="30" y="36" width="4" height="5" rx="1" fill="var(--color-red)" />
        {/* Red accent dots */}
        <circle cx="22" cy="28" r="2" fill="var(--color-red)" />
        <circle cx="42" cy="28" r="2" fill="var(--color-red)" />
        {/* Gold triangle decoration */}
        <polygon points="32,26 36,30 28,30" fill="var(--color-gold)" opacity="0.5" />
      </svg>

      {/* Title */}
      <h3
        style={{
          color: 'var(--color-cream)',
          fontSize: 'var(--font-size-lg)',
          fontWeight: 700,
          margin: 0,
        }}
      >
        {title}
      </h3>

      {/* Message */}
      <p
        style={{
          color: 'rgba(255, 248, 240, 0.8)',
          fontSize: 'var(--font-size-sm)',
          margin: 0,
          maxWidth: 240,
        }}
      >
        {message}
      </p>

      {/* Progress */}
      {progress > 0 && (
        <div style={{ width: '100%', maxWidth: 240 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 'var(--font-size-xs)',
              color: 'rgba(255, 248, 240, 0.7)',
              marginBottom: 'var(--space-xs)',
            }}
          >
            <span>{Math.round(pct)}%</span>
            <span>
              {progress}/{required}
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: 8,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                backgroundColor: 'var(--color-gold)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 1s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* "Locked" text badge */}
      <div
        style={{
          padding: '2px 12px',
          backgroundColor: 'rgba(184, 58, 42, 0.3)',
          border: '1px solid var(--color-red)',
          borderRadius: 'var(--radius-full)',
          color: 'var(--color-cream)',
          fontSize: 'var(--font-size-xs)',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}
      >
        Locked
      </div>
    </div>
  );
}
