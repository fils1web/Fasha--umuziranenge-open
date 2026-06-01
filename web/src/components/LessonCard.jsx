import React from 'react';
import ImigongoCard from './ImigongoCard';
import { ImigongoDiamondSVG } from './ImigongoPatterns';

const subjectIcons = {
  mathematics: '\u{1F4CA}',
  science: '\u{1F52C}',
  kinyarwanda: '\u{1F4D6}',
  english: '\u{1F1FA}\u{1F1F8}',
  'social studies': '\u{1F30D}',
  art: '\u{1F3A8}',
  music: '\u{1F3B5}',
  default: '\u{1F4DA}',
};

function DifficultyDiamonds({ level }) {
  const count = Math.min(Math.max(level, 1), 5);
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="10"
          height="10"
          viewBox="0 0 10 10"
          style={{ opacity: i < count ? 1 : 0.25 }}
        >
          <polygon
            points="5,0 10,5 5,10 0,5"
            fill={i < count ? 'var(--color-gold)' : 'var(--color-gray)'}
          />
        </svg>
      ))}
    </div>
  );
}

function DurationBadge({ minutes }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        backgroundColor: 'rgba(107, 58, 42, 0.1)',
        color: 'var(--color-earth)',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 500,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
      {minutes}min
    </span>
  );
}

function OfflineBadge() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: '2px 8px',
        backgroundColor: 'rgba(212, 160, 23, 0.15)',
        color: 'var(--color-gold)',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 600,
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
      Offline
    </span>
  );
}

function BilingualReviewBadge() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: '2px 8px',
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        color: '#16a34a',
        borderRadius: 'var(--radius-full)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 600,
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
      Dual
    </span>
  );
}

export default function LessonCard({
  subject = 'default',
  titleKin = 'Isomo',
  titleEn = 'Lesson',
  progress = 0,
  duration = 15,
  difficulty = 1,
  offline = false,
  bilingual = false,
  onClick,
}) {
  const icon = subjectIcons[subject.toLowerCase()] || subjectIcons.default;

  return (
    <ImigongoCard onClick={onClick} pattern>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <span style={{ fontSize: 'var(--font-size-2xl)' }}>{icon}</span>
            <div>
              <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, lineHeight: 1.2 }}>
                {titleKin}
              </div>
              <div
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-gray)',
                  lineHeight: 1.2,
                }}
              >
                {titleEn}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {offline && <OfflineBadge />}
            {bilingual && <BilingualReviewBadge />}
          </div>
        </div>

        {/* Bottom row: progress, duration, difficulty */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-sm)',
            marginTop: 'var(--space-xs)',
          }}
        >
          {/* Progress bar */}
          <div style={{ flex: 1, minWidth: 80 }}>
            <div
              style={{
                width: '100%',
                height: 6,
                backgroundColor: 'var(--color-gray-light)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.min(progress, 100)}%`,
                  height: '100%',
                  backgroundColor: 'var(--color-gold)',
                  borderRadius: 'var(--radius-full)',
                  transition: 'width 1s ease',
                }}
              />
            </div>
          </div>

          {/* Duration */}
          <DurationBadge minutes={duration} />

          {/* Difficulty */}
          <DifficultyDiamonds level={difficulty} />
        </div>
      </div>
    </ImigongoCard>
  );
}
