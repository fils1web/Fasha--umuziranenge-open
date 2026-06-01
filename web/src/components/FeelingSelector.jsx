import React, { useState } from 'react';

const feelings = [
  { id: 'happy', emoji: '\u{1F60A}', labelEn: 'Happy', labelKin: 'Nishimiye', color: 'var(--color-gold)' },
  { id: 'okay', emoji: '\u{1F610}', labelEn: 'Okay', labelKin: 'Ndi wewe', color: 'var(--color-gold)' },
  { id: 'sad', emoji: '\u{1F622}', labelEn: 'Sad', labelKin: 'Ndonbye', color: 'var(--color-earth)' },
  { id: 'angry', emoji: '\u{1F620}', labelEn: 'Angry', labelKin: 'Ndarakaye', color: 'var(--color-red)' },
  { id: 'worried', emoji: '\u{1F61F}', labelEn: 'Worried', labelKin: 'Ngitaye', color: 'var(--color-earth)' },
  { id: 'calm', emoji: '\u{1F60C}', labelEn: 'Calm', labelKin: 'Ntuje', color: 'var(--color-gold)' },
  { id: 'excited', emoji: '\u{1F929}', labelEn: 'Excited', labelKin: 'Nshimye', color: 'var(--color-gold)' },
  { id: 'tired', emoji: '\u{1F634}', labelEn: 'Tired', labelKin: 'Naraye', color: 'var(--color-earth)' },
  { id: 'scared', emoji: '\u{1F628}', labelEn: 'Scared', labelKin: 'Ndateye ubwoba', color: 'var(--color-red)' },
];

export default function FeelingSelector({ onSelect, selectedId, showLabel = true, language = 'kin' }) {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
        gap: 'var(--space-md)',
        justifyItems: 'center',
        padding: 'var(--space-md)',
      }}
    >
      {feelings.map((feeling, index) => {
        const isSelected = selectedId === feeling.id;
        const isHovered = hoveredId === feeling.id;
        const borderColor = isSelected
          ? 'var(--color-gold)'
          : isHovered
          ? feeling.color
          : 'var(--color-red)';
        const bgColor = isSelected
          ? 'rgba(212, 160, 23, 0.1)'
          : 'transparent';

        return (
          <button
            key={feeling.id}
            onClick={() => onSelect && onSelect(feeling.id)}
            onMouseEnter={() => setHoveredId(feeling.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              padding: 'var(--space-sm)',
              border: `2px solid ${borderColor}`,
              borderRadius: 'var(--radius-xl)',
              backgroundColor: bgColor,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              width: '100%',
              maxWidth: 100,
              minHeight: 80,
              animation: `popIn 400ms ease ${index * 60}ms both`,
            }}
          >
            {/* Emoji */}
            <span
              style={{
                fontSize: 'var(--font-size-2xl)',
                lineHeight: 1,
                transition: 'transform var(--transition-fast)',
                transform: isHovered || isSelected ? 'scale(1.2)' : 'scale(1)',
              }}
              role="img"
              aria-label={feeling.labelEn}
            >
              {feeling.emoji}
            </span>

            {/* Labels */}
            {showLabel && (
              <span
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected ? 'var(--color-gold)' : 'var(--color-earth)',
                  textAlign: 'center',
                  lineHeight: 1.2,
                }}
              >
                {language === 'kin' ? feeling.labelKin : feeling.labelEn}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
