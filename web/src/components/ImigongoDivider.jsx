import React from 'react';

export default function ImigongoDivider({ variant = 'zigzag', label, spacing = 'var(--space-xl)' }) {
  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: `${spacing} 0`,
    width: '100%',
  };

  const lineStyle = {
    flex: 1,
    height: '2px',
    background: 'var(--imigongo-red)',
  };

  if (variant === 'zigzag') {
    const zigzagContainer = {
      ...containerStyle,
      padding: `${spacing} 0`,
    };

    const svgStyle = {
      width: '100%',
      height: '12px',
    };

    return (
      <div style={zigzagContainer}>
        <svg style={svgStyle} viewBox="0 0 100 12" preserveAspectRatio="none">
          <polyline
            points="0,12 10,0 20,12 30,0 40,12 50,0 60,12 70,0 80,12 90,0 100,12"
            fill="none"
            stroke="var(--imigongo-red)"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'diamond') {
    return (
      <div style={containerStyle}>
        <div style={lineStyle} />
        <div style={{
          width: '12px',
          height: '12px',
          background: 'var(--imigongo-gold)',
          transform: 'rotate(45deg)',
          flexShrink: 0,
        }} />
        {label && (
          <span style={{ color: 'var(--imigongo-gold)', fontFamily: 'var(--font-primary)', fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {label}
          </span>
        )}
        <div style={lineStyle} />
      </div>
    );
  }

  return <div style={containerStyle}><div style={lineStyle} /></div>;
}
