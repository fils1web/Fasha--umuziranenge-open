import React from 'react';

const severityStyles = {
  info: {
    bg: 'var(--color-red)',
    border: 'var(--color-red-dark)',
    badge: 'var(--color-gold)',
    text: 'var(--color-cream)',
  },
  warning: {
    bg: '#B83A2A',
    border: 'var(--color-gold)',
    badge: 'var(--color-gold)',
    text: 'var(--color-cream)',
  },
  critical: {
    bg: '#8B1A1A',
    border: 'var(--color-gold)',
    badge: 'var(--color-red-light)',
    text: 'var(--color-white)',
  },
};

export default function SafetyEscalationNotice({
  message = 'A caring adult is joining you',
  severity = 'info',
}) {
  const colors = severityStyles[severity] || severityStyles.info;

  return (
    <div
      style={{
        backgroundColor: colors.bg,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Imigongo triangle pattern top border */}
      <div
        style={{
          height: 8,
          background: `repeating-linear-gradient(
            90deg,
            ${colors.border} 0px,
            ${colors.border} 8px,
            transparent 8px,
            transparent 16px
          )`,
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-md)',
          padding: 'var(--space-md) var(--space-lg)',
          color: colors.text,
          flexWrap: 'wrap',
        }}
      >
        {/* Shield SVG with pulse animation */}
        <div style={{ animation: 'pulse-glow 2s ease-in-out infinite', flexShrink: 0 }}>
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Shield shape */}
            <path
              d="M20 4L6 10v8c0 8.5 5.5 16.5 14 18 8.5-1.5 14-9.5 14-18v-8L20 4z"
              fill="var(--color-gold)"
              opacity="0.2"
              stroke={colors.badge}
              strokeWidth="2"
            />
            {/* Check mark inside shield */}
            <path
              d="M14 20l4 4 8-8"
              stroke={colors.badge}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Gold diamond accent */}
            <polygon
              points="20,13 23,18 20,23 17,18"
              fill={colors.badge}
              opacity="0.6"
            />
          </svg>
        </div>

        {/* Message */}
        <div style={{ flex: 1, minWidth: 150 }}>
          <p
            style={{
              fontWeight: 700,
              fontSize: 'var(--font-size-base)',
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            {message}
          </p>
          <p
            style={{
              fontSize: 'var(--font-size-sm)',
              opacity: 0.9,
              margin: '2px 0 0 0',
            }}
          >
            Umuntu ukuze azakuganira
          </p>
        </div>

        {/* Severity badge */}
        <span
          style={{
            padding: '2px 10px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(255,255,255,0.15)',
            border: `1px solid ${colors.badge}`,
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            flexShrink: 0,
          }}
        >
          {severity}
        </span>
      </div>
    </div>
  );
}
