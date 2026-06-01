import React from 'react';

export default function ImigongoCard({
  children,
  variant = 'cream',
  borderColor = 'var(--imigongo-red)',
  padding = 'var(--space-lg)',
  onClick,
  style,
  className = '',
  ...props
}) {
  const bgMap = {
    cream: 'var(--imigongo-cream)',
    dark: 'var(--imigongo-charcoal)',
    red: 'var(--imigongo-red)',
    gold: 'var(--imigongo-gold)',
    earth: 'var(--imigongo-earth)',
    black: 'var(--imigongo-black)',
  };

  const baseStyle = {
    background: bgMap[variant] || bgMap.cream,
    borderRadius: 'var(--radius-md)',
    padding,
    border: `2px solid ${borderColor}`,
    boxShadow: 'var(--shadow-md)',
    position: 'relative',
    overflow: 'hidden',
    transition: 'transform var(--transition-base), box-shadow var(--transition-base)',
    cursor: onClick ? 'pointer' : 'default',
    ...style,
  };

  const handleMouseEnter = (e) => {
    if (onClick) {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
    }
  };

  const handleMouseLeave = (e) => {
    if (onClick) {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
    }
  };

  return (
    <div
      className={`imigongo-card ${className}`}
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={onClick ? handleMouseEnter : undefined}
      onMouseLeave={onClick ? handleMouseLeave : undefined}
      {...props}
    >
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '4px',
        background: 'linear-gradient(90deg, var(--imigongo-red), var(--imigongo-gold), var(--imigongo-red))',
        backgroundSize: '200% 100%',
        animation: 'zigzag-shimmer 2s ease-in-out infinite',
      }} />
      {children}
    </div>
  );
}
