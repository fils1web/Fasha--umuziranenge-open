import React from 'react';

const AGE_TIERS = {
  EARLY_CHILDHOOD: { label: 'Early Childhood', min: 3, max: 6 },
  MIDDLE_CHILDHOOD: { label: 'Middle Childhood', min: 7, max: 10 },
  EARLY_ADOLESCENCE: { label: 'Early Adolescence', min: 11, max: 13 },
  LATE_ADOLESCENCE: { label: 'Late Adolescence', min: 14, max: 17 },
};

function ParentCoBadge() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 10px',
        backgroundColor: 'rgba(212, 160, 23, 0.15)',
        border: '1px solid var(--color-gold)',
        borderRadius: 'var(--radius-full)',
        color: 'var(--color-gold)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 600,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
      Parent Co-present
    </span>
  );
}

function TimeIndicator({ minutes = 5 }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        color: 'var(--color-earth)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 500,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
      {minutes}min activity
    </span>
  );
}

function WeeklyCheckinPrompt() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-sm)',
        padding: 'var(--space-sm) var(--space-md)',
        backgroundColor: 'rgba(212, 160, 23, 0.1)',
        border: '1px solid var(--color-gold)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--font-size-sm)',
        color: 'var(--color-earth)',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
      <span>Weekly check-in: How was your week?</span>
    </div>
  );
}

function StudyPlanLink() {
  return (
    <a
      href="#"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-xs)',
        color: 'var(--color-red)',
        fontSize: 'var(--font-size-sm)',
        fontWeight: 600,
        textDecoration: 'none',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
      Study Plan
    </a>
  );
}

function CareerLink() {
  return (
    <a
      href="#"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-xs)',
        color: 'var(--color-red)',
        fontSize: 'var(--font-size-sm)',
        fontWeight: 600,
        textDecoration: 'none',
        marginLeft: 'var(--space-md)',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
      Career Paths
    </a>
  );
}

export default function AgeAdaptiveWrapper({
  children,
  ageTier = 'MIDDLE_CHILDHOOD',
  showXp = false,
  showSearch = false,
  isVoiceLed = false,
  style: extraStyle = {},
}) {
  const tier = AGE_TIERS[ageTier] || AGE_TIERS.MIDDLE_CHILDHOOD;
  const isEarly = ageTier === 'EARLY_CHILDHOOD';
  const isMiddle = ageTier === 'MIDDLE_CHILDHOOD';
  const isEarlyAdol = ageTier === 'EARLY_ADOLESCENCE';
  const isLateAdol = ageTier === 'LATE_ADOLESCENCE';

  return (
    <div
      style={{
        fontSize: isEarly ? 'var(--font-size-lg)' : 'inherit',
        lineHeight: isEarly ? 1.8 : 1.6,
        ...extraStyle,
      }}
    >
      {/* Age tier header indicators */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
          flexWrap: 'wrap',
          marginBottom: 'var(--space-md)',
        }}
      >
        {/* Parent co-present badge for early childhood */}
        {isEarly && <ParentCoBadge />}

        {/* Voice-led indicator */}
        {isVoiceLed && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: 'var(--color-earth)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 500,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path d="M19 10v2a7 7 0 01-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
            Voice-led
          </span>
        )}

        {/* Time indicator for early childhood */}
        {isEarly && <TimeIndicator minutes={5} />}
      </div>

      {/* Search bar for early adolescence+ */}
      {showSearch && (isEarlyAdol || isLateAdol) && (
        <div
          style={{
            marginBottom: 'var(--space-md)',
            position: 'relative',
          }}
        >
          <input
            type="text"
            placeholder="Shaka..."
            style={{
              width: '100%',
              padding: 'var(--space-sm) var(--space-md)',
              paddingLeft: 36,
              border: '1px solid var(--color-gray-light)',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-white)',
              fontSize: 'var(--font-size-sm)',
            }}
          />
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-gray)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      )}

      {/* Main children content */}
      <div
        style={{
          fontSize: isEarly ? 'var(--font-size-lg)' : 'inherit',
          '--icon-size': isEarly ? '48px' : '32px',
        }}
      >
        {children}
      </div>

      {/* Weekly check-in for early adolescence */}
      {isEarlyAdol && (
        <div style={{ marginTop: 'var(--space-lg)' }}>
          <WeeklyCheckinPrompt />
        </div>
      )}

      {/* Study planning & career links for late adolescence */}
      {isLateAdol && (
        <div
          style={{
            marginTop: 'var(--space-lg)',
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-sm)',
            padding: 'var(--space-md)',
            backgroundColor: 'rgba(107, 58, 42, 0.05)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <StudyPlanLink />
          <CareerLink />
        </div>
      )}

      {/* XP display for middle childhood+ */}
      {showXp && (isMiddle || isEarlyAdol || isLateAdol) && (
        <div
          style={{
            marginTop: 'var(--space-md)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            padding: 'var(--space-sm) var(--space-md)',
            backgroundColor: 'rgba(212, 160, 23, 0.1)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-earth)',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>XP Points Active</span>
        </div>
      )}
    </div>
  );
}
