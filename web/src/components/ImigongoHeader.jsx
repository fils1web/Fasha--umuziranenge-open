import React from 'react';

export default function ImigongoHeader({ title, subtitle, pattern = true }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: 'var(--space-xl) var(--space-md) var(--space-lg)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {pattern && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          opacity: 0.05,
          background: `
            linear-gradient(45deg, var(--imigongo-red) 25%, transparent 25%),
            linear-gradient(-45deg, var(--imigongo-red) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, var(--imigongo-red) 75%),
            linear-gradient(-45deg, transparent 75%, var(--imigongo-red) 75%)
          `,
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          pointerEvents: 'none',
        }} />
      )}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h1 style={{
          fontFamily: 'var(--font-primary)',
          fontSize: 'clamp(24px, 4vw, 36px)',
          fontWeight: 800,
          color: 'var(--imigongo-gold)',
          margin: 0,
          letterSpacing: '-0.5px',
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{
            fontFamily: 'var(--font-primary)',
            fontSize: 'clamp(14px, 2vw, 18px)',
            color: 'var(--imigongo-cream)',
            margin: 'var(--space-sm) 0 0',
            fontWeight: 400,
            opacity: 0.8,
          }}>
            {subtitle}
          </p>
        )}
        <div style={{
          width: '60px',
          height: '3px',
          background: 'var(--imigongo-red)',
          margin: 'var(--space-md) auto 0',
          borderRadius: '2px',
        }} />
      </div>
    </div>
  );
}
