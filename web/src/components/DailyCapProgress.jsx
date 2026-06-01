import React, { useEffect, useRef, useState } from 'react';
import { ImigongoDiamondSVG } from './ImigongoPatterns';

function CategoryBreakdown({ categories, total }) {
  if (!categories || total === 0) return null;
  return (
    <div
      style={{
        display: 'flex',
        gap: 'var(--space-md)',
        flexWrap: 'wrap',
        marginTop: 'var(--space-sm)',
      }}
      className="daily-cap-categories"
    >
      {categories.map((cat) => (
        <div
          key={cat.label}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-xs)',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-earth)',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: cat.color,
              flexShrink: 0,
            }}
          />
          <span>
            {cat.label}: {cat.minutes}m
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DailyCapProgress({
  usedMinutes = 0,
  totalMinutes = 120,
  categories = [
    { label: 'Ishuri', minutes: 30, color: 'var(--color-red)' },
    { label: 'Imideli', minutes: 20, color: 'var(--color-gold)' },
    { label: 'Ganira', minutes: 10, color: 'var(--color-earth)' },
  ],
}) {
  const percentage = totalMinutes > 0 ? Math.min((usedMinutes / totalMinutes) * 100, 100) : 0;
  const [animatedWidth, setAnimatedWidth] = useState(0);
  const barRef = useRef(null);
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedWidth(percentage);
    }, 200);
    return () => clearTimeout(timer);
  }, [percentage]);

  useEffect(() => {
    if (barRef.current) {
      setBarWidth(barRef.current.offsetWidth);
    }
  }, []);

  const remaining = totalMinutes - usedMinutes;
  const remainingPct = 100 - percentage;
  const diamondPos = (percentage / 100) * barWidth;
  const isOverLimit = usedMinutes > totalMinutes;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-black)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-lg)',
        color: 'var(--color-cream)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-md)',
          flexWrap: 'wrap',
          gap: 'var(--space-sm)',
        }}
      >
        <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
          Ikigero cy'umunsi
        </span>
        <span
          style={{
            fontSize: 'var(--font-size-sm)',
            color: isOverLimit ? 'var(--color-red)' : 'var(--color-gold)',
            fontWeight: 700,
          }}
        >
          {usedMinutes}m / {totalMinutes}m
        </span>
      </div>

      {/* Track */}
      <div
        ref={barRef}
        style={{
          position: 'relative',
          width: '100%',
          height: 16,
          backgroundColor: 'var(--color-charcoal)',
          borderRadius: 'var(--radius-full)',
          overflow: 'visible',
        }}
      >
        {/* Red fill */}
        <div
          style={{
            height: '100%',
            width: `${animatedWidth}%`,
            backgroundColor: isOverLimit ? 'var(--color-red)' : 'var(--color-red)',
            borderRadius: 'var(--radius-full)',
            transition: 'width 1s ease-out',
            position: 'relative',
          }}
        >
          {/* Shimmer effect */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmerSlide 2s ease-in-out infinite',
              borderRadius: 'var(--radius-full)',
            }}
          />
        </div>

        {/* Diamond marker */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: `calc(${percentage}% - 12px)`,
            transform: 'translateY(-50%)',
            transition: 'left 1s ease-out',
            zIndex: 2,
          }}
        >
          <ImigongoDiamondSVG size={24} />
        </div>
      </div>

      {/* Category breakdown */}
      <CategoryBreakdown categories={categories} total={usedMinutes} />

      {/* Remaining indicator */}
      {!isOverLimit && remaining > 0 && (
        <div
          style={{
            marginTop: 'var(--space-sm)',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-gray-light)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Hasigaye: {remaining}m</span>
          <span>{Math.round(remainingPct)}%</span>
        </div>
      )}

      {/* Over limit warning */}
      {isOverLimit && (
        <div
          style={{
            marginTop: 'var(--space-sm)',
            padding: 'var(--space-xs) var(--space-sm)',
            backgroundColor: 'rgba(184, 58, 42, 0.2)',
            border: '1px solid var(--color-red)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-red)',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          Wagejeje igipimo cy'umunsi
        </div>
      )}
    </div>
  );
}
