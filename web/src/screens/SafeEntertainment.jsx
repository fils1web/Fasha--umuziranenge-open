import React, { useState, useEffect } from 'react';
import '../styles/theme.css';
import '../styles/animations.css';
import '../styles/responsive.css';
import ImigongoLoader from '../components/ImigongoLoader';
import ImigongoCard from '../components/ImigongoCard';
import ImigongoDivider from '../components/ImigongoDivider';
import ImigongoHeader from '../components/ImigongoHeader';
import en from '../locales/en';
import kin from '../locales/kin';

const styles = {
  page: {
    background: 'var(--imigongo-black)',
    minHeight: '100vh',
    fontFamily: 'var(--font-primary)',
    color: 'var(--imigongo-cream)',
  },
  content: {
    maxWidth: 'var(--max-width)',
    margin: '0 auto',
    padding: 'var(--space-md)',
  },
  todayHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-lg)',
    flexWrap: 'wrap',
    gap: 'var(--space-sm)',
  },
  todayTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    margin: 0,
  },
  todayDate: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    fontWeight: 500,
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
  },
  contentCard: {
    padding: '0',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform var(--transition-base)',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    aspectRatio: '16/9',
    background: 'var(--imigongo-charcoal)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  thumbnailPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'repeating-linear-gradient(45deg, transparent, transparent 15px, rgba(184,58,42,0.05) 15px, rgba(184,58,42,0.05) 16px)',
  },
  thumbnailIcon: {
    fontSize: '36px',
    zIndex: 1,
    opacity: 0.6,
  },
  cardBody: {
    padding: 'var(--space-sm) var(--space-md) var(--space-md)',
  },
  cardTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    margin: '0 0 var(--space-xs)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  cardMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationBadge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--imigongo-charcoal)',
    color: 'var(--imigongo-gray)',
    fontSize: '11px',
    fontWeight: 600,
  },
  creditBadge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--imigongo-gold)',
    color: 'var(--imigongo-black)',
    fontSize: '11px',
    fontWeight: 700,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(26,26,26,0.85)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    gap: 'var(--space-sm)',
  },
  lockIcon: {
    fontSize: '32px',
    opacity: 0.7,
  },
  lockText: {
    fontSize: '12px',
    color: 'var(--imigongo-gold)',
    fontWeight: 600,
  },
  catalogEnd: {
    textAlign: 'center',
    padding: 'var(--space-2xl) var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--imigongo-gold)',
    marginBottom: 'var(--space-xl)',
  },
  catalogEndIcon: {
    fontSize: '48px',
    marginBottom: 'var(--space-md)',
    display: 'block',
  },
  catalogEndTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    margin: '0 0 var(--space-sm)',
  },
  catalogEndDesc: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: 0,
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    margin: '0 0 var(--space-md)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
  },
  storytellingHeader: {
    padding: 'var(--space-lg)',
    background: 'linear-gradient(135deg, var(--imigongo-red), var(--imigongo-earth))',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-lg)',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  storytellingPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: `
      repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(255,255,255,0.05) 20px, rgba(255,255,255,0.05) 21px),
      repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(212,160,23,0.08) 20px, rgba(212,160,23,0.08) 21px)
    `,
    pointerEvents: 'none',
  },
  storytellingTitle: {
    fontSize: '22px',
    fontWeight: 800,
    color: 'var(--imigongo-gold)',
    position: 'relative',
    zIndex: 1,
    margin: '0 0 var(--space-xs)',
  },
  storytellingSub: {
    fontSize: '13px',
    color: 'var(--imigongo-cream)',
    position: 'relative',
    zIndex: 1,
    margin: 0,
    opacity: 0.8,
  },
  categoryFilter: {
    display: 'flex',
    gap: 'var(--space-sm)',
    overflowX: 'auto',
    paddingBottom: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
    WebkitOverflowScrolling: 'touch',
  },
  filterChip: (active) => ({
    padding: '6px 16px',
    borderRadius: 'var(--radius-full)',
    border: 'none',
    background: active ? 'var(--imigongo-red)' : 'var(--imigongo-charcoal)',
    color: active ? 'var(--imigongo-gold)' : 'var(--imigongo-gray)',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all var(--transition-base)',
    flexShrink: 0,
  }),
};

const categories = ['videos', 'music', 'docs', 'animations', 'creativity', 'storytelling'];
const categoryIcons = {
  videos: '\uD83C\uDFA5',
  music: '\uD83C\uDFB5',
  docs: '\uD83D\uDCCA',
  animations: '\uD83C\uDFAD',
  creativity: '\uD83C\uDFA8',
  storytelling: '\uD83D\uDCDA',
};

const dailyCatalog = {
  videos: [
    { title: 'Animals of Rwanda', duration: '8', credits: 10, locked: false },
    { title: 'Counting with Friends', duration: '5', credits: 8, locked: false },
    { title: 'Colors Around Us', duration: '6', credits: 10, locked: true },
  ],
  music: [
    { title: 'Rwandan Children\'s Songs', duration: '15', credits: 12, locked: false },
    { title: 'Calm Morning Melodies', duration: '10', credits: 8, locked: false },
    { title: 'Drumming Rhythms', duration: '8', credits: 10, locked: true },
  ],
  docs: [
    { title: 'Lake Kivu Wonders', duration: '12', credits: 15, locked: false },
    { title: 'Mountain Gorillas', duration: '10', credits: 12, locked: false },
  ],
  animations: [
    { title: 'Anansi the Spider', duration: '7', credits: 8, locked: false },
    { title: 'The Wise Hare', duration: '9', credits: 10, locked: false },
    { title: 'Lion and the Mouse', duration: '6', credits: 8, locked: true },
  ],
  creativity: [
    { title: 'Draw Your Feelings', duration: '15', credits: 12, locked: false },
    { title: 'Make a Paper Mask', duration: '20', credits: 15, locked: false },
  ],
  storytelling: [
    { title: 'The Girl Who Found the Sun', duration: '12', credits: 10, locked: false },
    { title: 'Gihanga the Creator', duration: '15', credits: 12, locked: false },
    { title: 'The Dancing Rivers', duration: '10', credits: 10, locked: false },
    { title: 'Nyampinga\'s Journey', duration: '14', credits: 12, locked: true },
  ],
};

const today = new Date();
const dateStr = today.toLocaleDateString('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
});

export default function SafeEntertainment() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [activeFilter, setActiveFilter] = useState('all');
  const [credits, setCredits] = useState(50);
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const allContent = Object.entries(dailyCatalog).flatMap(([cat, items]) =>
    items.map(item => ({ ...item, category: cat }))
  );

  const unfilteredCount = activeFilter === 'all'
    ? allContent.length
    : (dailyCatalog[activeFilter] || []).length;

  const unlockedCount = activeFilter === 'all'
    ? allContent.filter(i => !i.locked).length
    : (dailyCatalog[activeFilter] || []).filter(i => !i.locked).length;

  const catalogComplete = unlockedCount >= unfilteredCount;

  if (loading) return <ImigongoLoader text={t['entertain.title']} />;

  const filteredContent = activeFilter === 'all'
    ? allContent
    : allContent.filter(item => item.category === activeFilter);

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['entertain.title']} pattern={false} />

      <div style={styles.content}>
        <div style={styles.todayHeader}>
          <h2 style={styles.todayTitle}>{t['entertain.today']}</h2>
          <span style={styles.todayDate}>{dateStr}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-md)' }}>
          <span style={styles.creditBadge}>{'\u2B50'} {credits} {t['entertain.cost']}</span>
        </div>

        <div style={styles.categoryFilter} className="no-scrollbar">
          <button
            style={styles.filterChip(activeFilter === 'all')}
            onClick={() => setActiveFilter('all')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              style={styles.filterChip(activeFilter === cat)}
              onClick={() => setActiveFilter(cat)}
            >
              {categoryIcons[cat]} {t[`entertain.${cat}`]}
            </button>
          ))}
        </div>

        {catalogComplete && (
          <div style={styles.catalogEnd}>
            <span style={styles.catalogEndIcon}>{'\uD83C\uDF1F'}</span>
            <h3 style={styles.catalogEndTitle}>{t['entertain.catalogEnd']}</h3>
            <p style={styles.catalogEndDesc}>{t['entertain.catalogEnd.desc']}</p>
          </div>
        )}

        <div style={styles.contentGrid}>
          {filteredContent.map((item, idx) => (
            <ImigongoCard
              key={`${item.category}-${idx}`}
              variant="dark"
              borderColor={item.locked ? 'var(--imigongo-gray)' : 'var(--imigongo-earth)'}
              padding="0"
              style={styles.contentCard}
              onClick={() => {
                if (!item.locked && credits >= item.credits) {
                  setCredits(prev => prev - item.credits);
                }
              }}
            >
              <div style={styles.thumbnail}>
                <div style={styles.thumbnailPattern} />
                <span style={styles.thumbnailIcon}>
                  {item.category === 'videos' ? '\uD83C\uDFA5' :
                   item.category === 'music' ? '\uD83C\uDFB5' :
                   item.category === 'docs' ? '\uD83D\uDCCA' :
                   item.category === 'animations' ? '\uD83C\uDFAD' :
                   item.category === 'creativity' ? '\uD83C\uDFA8' :
                   '\uD83D\uDCDA'}
                </span>
                {item.locked && (
                  <div style={styles.lockOverlay}>
                    <span style={styles.lockIcon}>{'\uD83D\uDD12'}</span>
                    <span style={styles.lockText}>{t['entertain.locked']}</span>
                  </div>
                )}
              </div>
              <div style={styles.cardBody}>
                <p style={styles.cardTitle}>{item.title}</p>
                <div style={styles.cardMeta}>
                  <span style={styles.durationBadge}>{item.duration} {t['entertain.duration']}</span>
                  <span style={styles.creditBadge}>{'\u2B50'} {item.credits}</span>
                </div>
              </div>
            </ImigongoCard>
          ))}
        </div>

        <ImigongoDivider variant="diamond" label={t['entertain.storytelling']} />

        <div style={styles.storytellingHeader}>
          <div style={styles.storytellingPattern} />
          <h3 style={styles.storytellingTitle}>{t['entertain.storytelling']}</h3>
          <p style={styles.storytellingSub}>Rwandan stories passed down through generations</p>
        </div>

        <div style={styles.contentGrid}>
          {(dailyCatalog.storytelling || []).map((item, idx) => (
            <ImigongoCard
              key={`story-${idx}`}
              variant="earth"
              borderColor="var(--imigongo-gold)"
              padding="0"
              style={styles.contentCard}
            >
              <div style={{ ...styles.thumbnail, background: 'var(--imigongo-earth)' }}>
                <div style={styles.thumbnailPattern} />
                <span style={styles.thumbnailIcon}>{'\uD83D\uDCD6'}</span>
                {item.locked && (
                  <div style={styles.lockOverlay}>
                    <span style={styles.lockIcon}>{'\uD83D\uDD12'}</span>
                    <span style={styles.lockText}>{t['entertain.locked']}</span>
                  </div>
                )}
              </div>
              <div style={styles.cardBody}>
                <p style={styles.cardTitle}>{item.title}</p>
                <div style={styles.cardMeta}>
                  <span style={styles.durationBadge}>{item.duration} {t['entertain.duration']}</span>
                  <span style={styles.creditBadge}>{'\u2B50'} {item.credits}</span>
                </div>
              </div>
            </ImigongoCard>
          ))}
        </div>
      </div>
    </div>
  );
}
