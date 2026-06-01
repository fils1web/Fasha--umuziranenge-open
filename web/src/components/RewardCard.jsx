import React, { useState } from 'react';
import ImigongoCard from './ImigongoCard';

export default function RewardCard({
  title = 'Reward',
  description = 'Complete the activity to earn this reward',
  progress = 0,
  total = 5,
  unlocked = false,
  onUnlock,
}) {
  const [animating, setAnimating] = useState(false);
  const pct = total > 0 ? Math.min((progress / total) * 100, 100) : 0;
  const canUnlock = progress >= total && !unlocked;

  const handleUnlock = () => {
    if (canUnlock && onUnlock) {
      setAnimating(true);
      onUnlock();
      setTimeout(() => setAnimating(false), 800);
    }
  };

  return (
    <ImigongoCard variant={unlocked ? 'gold' : 'default'} pattern>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-md)',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          {/* Trophy/star icon */}
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Star shape */}
            <polygon
              points="16,2 20,12 30,12 22,18 25,28 16,22 7,28 10,18 2,12 12,12"
              fill={unlocked ? 'var(--color-gold)' : 'var(--color-gray-light)'}
              stroke={unlocked ? 'var(--color-gold)' : 'var(--color-gray)'}
              strokeWidth="1"
            />
          </svg>
          <div>
            <div
              style={{
                fontSize: 'var(--font-size-base)',
                fontWeight: 700,
                lineHeight: 1.2,
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: 'var(--font-size-xs)',
                color: 'var(--color-gray)',
              }}
            >
              {description}
            </div>
          </div>
        </div>

        {/* Progress steps */}
        <div
          style={{
            display: 'flex',
            gap: 'var(--space-xs)',
            alignItems: 'center',
          }}
        >
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 8,
                borderRadius: 'var(--radius-full)',
                backgroundColor: i < progress ? 'var(--color-gold)' : 'var(--color-gray-light)',
                transition: 'background-color 0.5s ease',
              }}
            />
          ))}
        </div>

        {/* Progress text */}
        {!unlocked && (
          <div
            style={{
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-earth)',
              textAlign: 'center',
            }}
          >
            {progress} / {total} completed
          </div>
        )}

        {/* Unlock button or unlocked state */}
        {unlocked ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-sm) var(--space-md)',
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid #16a34a',
              borderRadius: 'var(--radius-md)',
              color: '#16a34a',
              fontWeight: 700,
              fontSize: 'var(--font-size-sm)',
              animation: animating ? 'bounceIn 600ms ease' : 'none',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Unlocked!
          </div>
        ) : (
          <button
            onClick={handleUnlock}
            disabled={!canUnlock}
            style={{
              width: '100%',
              padding: 'var(--space-sm) var(--space-md)',
              backgroundColor: canUnlock ? 'var(--color-gold)' : 'var(--color-gray-light)',
              color: canUnlock ? 'var(--color-black)' : 'var(--color-gray)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: 'var(--font-size-sm)',
              cursor: canUnlock ? 'pointer' : 'not-allowed',
              transition: 'all var(--transition-fast)',
              opacity: canUnlock ? 1 : 0.6,
              border: 'none',
            }}
          >
            {canUnlock ? 'Unlock Reward' : `${total - progress} remaining`}
          </button>
        )}
      </div>
    </ImigongoCard>
  );
}
