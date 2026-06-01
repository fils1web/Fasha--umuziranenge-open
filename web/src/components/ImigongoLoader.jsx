import React from 'react';

const diamondStyle = {
  position: 'absolute',
  width: '20px',
  height: '20px',
  background: 'var(--imigongo-red)',
  transform: 'rotate(45deg)',
};

const triangleStyle = (color, size, rotation) => ({
  width: 0,
  height: 0,
  borderLeft: `${size}px solid transparent`,
  borderRight: `${size}px solid transparent`,
  borderBottom: `${size * 1.732}px solid ${color}`,
  position: 'absolute',
  transform: `rotate(${rotation}deg)`,
});

export default function ImigongoLoader({ fullScreen = true, size = 'md', text = '' }) {
  const sizes = {
    sm: { container: '60px', diamond: '12px', tri: '8px' },
    md: { container: '100px', diamond: '20px', tri: '14px' },
    lg: { container: '160px', diamond: '32px', tri: '22px' },
  };
  const s = sizes[size] || sizes.md;

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    ...(fullScreen ? {
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'var(--imigongo-black)',
      zIndex: 9999,
    } : {
      padding: 'var(--space-xl) 0',
    }),
  };

  const spinnerBoxStyle = {
    position: 'relative',
    width: s.container,
    height: s.container,
    animation: 'imigongo-spin 2s linear infinite',
  };

  return (
    <div style={containerStyle}>
      <div style={spinnerBoxStyle}>
        <div style={{ ...diamondStyle, top: '0', left: '50%', marginLeft: `-${parseInt(s.diamond)/2}px`, background: 'var(--imigongo-gold)', animation: 'triangle-pulse 1.5s ease-in-out infinite' }} />
        <div style={{ ...diamondStyle, bottom: '0', left: '50%', marginLeft: `-${parseInt(s.diamond)/2}px`, background: 'var(--imigongo-red)', animation: 'triangle-pulse 1.5s ease-in-out infinite 0.3s' }} />
        <div style={{ ...diamondStyle, left: '0', top: '50%', marginTop: `-${parseInt(s.diamond)/2}px`, background: 'var(--imigongo-cream)', animation: 'triangle-pulse 1.5s ease-in-out infinite 0.6s' }} />
        <div style={{ ...diamondStyle, right: '0', top: '50%', marginTop: `-${parseInt(s.diamond)/2}px`, background: 'var(--imigongo-earth)', animation: 'triangle-pulse 1.5s ease-in-out infinite 0.9s' }} />
        <div style={{ ...triangleStyle('var(--imigongo-red)', s.tri, 0), top: '50%', left: '50%', marginLeft: `-${s.tri}px`, marginTop: `-${s.tri * 0.866}px`, animation: 'imigongo-spin 1s linear infinite' }} />
      </div>
      {text && (
        <span style={{ color: 'var(--imigongo-gold)', fontFamily: 'var(--font-primary)', fontSize: '14px', letterSpacing: '2px', textTransform: 'uppercase' }}>
          {text}
        </span>
      )}
    </div>
  );
}
