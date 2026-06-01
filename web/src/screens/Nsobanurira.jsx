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
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
  },
  categoryCard: {
    padding: 'var(--space-lg) var(--space-md)',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform var(--transition-base)',
    minHeight: '180px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIcon: {
    fontSize: '40px',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  categoryTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-xs)',
    display: 'block',
  },
  categoryDesc: {
    fontSize: '12px',
    color: 'var(--imigongo-gray)',
    lineHeight: 1.4,
    margin: 0,
  },
  categoryLock: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--imigongo-gold)',
    color: 'var(--imigongo-black)',
    fontWeight: 700,
    marginTop: 'var(--space-sm)',
    display: 'inline-block',
  },
  contentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
  },
  contentItem: {
    padding: 'var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    border: '1px solid transparent',
  },
  contentIcon: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--imigongo-charcoal)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    flexShrink: 0,
  },
  contentInfo: {
    flex: 1,
  },
  contentTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    margin: '0 0 2px',
  },
  contentMeta: {
    fontSize: '12px',
    color: 'var(--imigongo-gray)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
  },
  audioBtn: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-full)',
    border: '2px solid var(--imigongo-gold)',
    background: 'transparent',
    color: 'var(--imigongo-gold)',
    fontSize: '11px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexShrink: 0,
  },
  progressBar: {
    width: '100%',
    height: '4px',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
    margin: 'var(--space-sm) 0',
  },
  progressFill: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'linear-gradient(90deg, var(--imigongo-red), var(--imigongo-gold))',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.8s ease-out',
  }),
  consentGate: {
    textAlign: 'center',
    padding: 'var(--space-2xl) var(--space-lg)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--imigongo-gold)',
  },
  consentIcon: {
    fontSize: '48px',
    marginBottom: 'var(--space-md)',
    display: 'block',
  },
  consentTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    margin: '0 0 var(--space-sm)',
  },
  consentDesc: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: '0 0 var(--space-lg)',
    lineHeight: 1.5,
  },
  consentBtn: (variant) => ({
    padding: '12px 24px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    background: variant === 'primary' ? 'var(--imigongo-red)' : 'transparent',
    color: variant === 'primary' ? 'var(--imigongo-gold)' : 'var(--imigongo-gold)',
    border: variant === 'secondary' ? '2px solid var(--imigongo-gold)' : 'none',
    margin: '0 var(--space-xs)',
  }),
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: '8px 16px',
    background: 'transparent',
    border: '1px solid var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--imigongo-cream)',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    marginBottom: 'var(--space-lg)',
    transition: 'all var(--transition-base)',
  },
};

const categories = [
  {
    id: 'emotions',
    icon: '\uD83D\uDC9B',
    contentCount: 12,
    progress: 45,
  },
  {
    id: 'brain',
    icon: '\uD83E\uDDE0',
    contentCount: 8,
    progress: 20,
  },
  {
    id: 'puberty',
    icon: '\uD83C\uDF1F',
    contentCount: 6,
    progress: 0,
    ageGated: true,
    minAge: 11,
  },
  {
    id: 'relationships',
    icon: '\uD83E\uDD1D',
    contentCount: 10,
    progress: 30,
  },
  {
    id: 'safety',
    icon: '\uD83D\uDEE1\uFE0F',
    contentCount: 9,
    progress: 60,
  },
];

const sampleContent = {
  emotions: [
    { title: 'What Are Emotions?', duration: '5 min', hasAudio: true },
    { title: 'Understanding Happiness', duration: '4 min', hasAudio: true },
    { title: 'When You Feel Sad', duration: '6 min', hasAudio: true },
    { title: 'Managing Anger', duration: '7 min', hasAudio: false },
    { title: 'Feeling Scared Is Normal', duration: '5 min', hasAudio: true },
    { title: 'Building Emotional Strength', duration: '8 min', hasAudio: false },
  ],
  brain: [
    { title: 'Your Amazing Brain', duration: '6 min', hasAudio: true },
    { title: 'How Memory Works', duration: '5 min', hasAudio: true },
    { title: 'Brain & Body Connection', duration: '7 min', hasAudio: false },
    { title: 'Growth Mindset', duration: '4 min', hasAudio: true },
  ],
  relationships: [
    { title: 'Healthy Friendships', duration: '5 min', hasAudio: true },
    { title: 'Respecting Others', duration: '4 min', hasAudio: false },
    { title: 'Family Bonds', duration: '6 min', hasAudio: true },
    { title: 'Communication Skills', duration: '7 min', hasAudio: true },
  ],
  safety: [
    { title: 'Staying Safe Online', duration: '8 min', hasAudio: true },
    { title: 'Body Safety Rules', duration: '5 min', hasAudio: true },
    { title: 'Trusted Adults', duration: '4 min', hasAudio: false },
    { title: 'Emergency Numbers', duration: '3 min', hasAudio: true },
  ],
};

export default function Nsobanurira() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [consentGranted, setConsentGranted] = useState(false);
  const [consentPending, setConsentPending] = useState(false);
  const [childAge, setChildAge] = useState(9);
  const [audioPlaying, setAudioPlaying] = useState(null);
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleCategorySelect = (cat) => {
    if (cat.id === 'puberty') {
      if (childAge < cat.minAge) {
        return;
      }
      if (!consentGranted && !consentPending) {
        setSelectedCategory(cat);
        return;
      }
      if (consentPending) return;
    }
    setSelectedCategory(cat);
  };

  const handleRequestConsent = () => {
    setConsentPending(true);
    setTimeout(() => {
      setConsentGranted(true);
      setConsentPending(false);
    }, 2000);
  };

  const currentCategory = categories.find(c => c.id === selectedCategory?.id);
  const contentItems = selectedCategory ? (sampleContent[selectedCategory.id] || []) : [];
  const isPubertyLocked = selectedCategory?.id === 'puberty' && (childAge < 11 || (!consentGranted && !consentPending));

  if (loading) return <ImigongoLoader text={t['nsoba.title']} />;

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['nsoba.title']} subtitle="Sobanukirwa ibintu byinshi" />

      <div style={styles.content}>
        {selectedCategory ? (
          <>
            <button
              style={styles.backBtn}
              onClick={() => setSelectedCategory(null)}
              onMouseEnter={e => e.target.style.borderColor = 'var(--imigongo-gold)'}
              onMouseLeave={e => e.target.style.borderColor = 'var(--imigongo-charcoal)'}
            >
              {'\u2190'} Back
            </button>

            {isPubertyLocked ? (
              <div style={styles.consentGate}>
                <span style={styles.consentIcon}>{'\uD83D\uDD12'}</span>
                <h3 style={styles.consentTitle}>{t['nsoba.consent']}</h3>
                {childAge < 11 && (
                  <p style={styles.consentDesc}>{t['nsoba.ageGate']}</p>
                )}
                {childAge >= 11 && !consentGranted && !consentPending && (
                  <>
                    <p style={styles.consentDesc}>{t['nsoba.consent']}</p>
                    <button style={styles.consentBtn('primary')} onClick={handleRequestConsent}>
                      {t['nsoba.consent.request']}
                    </button>
                  </>
                )}
                {consentPending && (
                  <p style={{ color: 'var(--imigongo-gold)', fontSize: '14px' }}>
                    {t['nsoba.consent.pending']}...
                  </p>
                )}
                {consentGranted && (
                  <p style={{ color: '#4CAF50', fontSize: '14px' }}>
                    {'\u2705'} {t['nsoba.consent.granted']}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--imigongo-gold)' }}>
                    {t[`nsoba.${selectedCategory.id}`]}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <span style={{ fontSize: '12px', color: 'var(--imigongo-gray)' }}>
                      {t['nsoba.progress']}: {currentCategory?.progress || 0}%
                    </span>
                  </div>
                </div>

                <div style={styles.progressBar}>
                  <div style={styles.progressFill(currentCategory?.progress || 0)} />
                </div>

                <div style={styles.contentList}>
                  {contentItems.map((item, idx) => (
                    <div
                      key={idx}
                      style={styles.contentItem}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--imigongo-gold)'; e.currentTarget.style.background = 'rgba(212,160,23,0.05)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = 'var(--imigongo-charcoal)'; }}
                    >
                      <div style={styles.contentIcon}>
                        {idx % 2 === 0 ? '\uD83D\uDCD6' : '\uD83C\uDFA5'}
                      </div>
                      <div style={styles.contentInfo}>
                        <p style={styles.contentTitle}>{item.title}</p>
                        <div style={styles.contentMeta}>
                          <span>{item.duration}</span>
                          {item.hasAudio && <span>{'\uD83C\uDFA7'} Audio</span>}
                        </div>
                      </div>
                      {item.hasAudio && (
                        <button
                          style={{
                            ...styles.audioBtn,
                            ...(audioPlaying === `${selectedCategory.id}-${idx}` ? { background: 'var(--imigongo-gold)', color: 'var(--imigongo-black)' } : {}),
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAudioPlaying(audioPlaying === `${selectedCategory.id}-${idx}` ? null : `${selectedCategory.id}-${idx}`);
                          }}
                          onMouseEnter={e => { if (audioPlaying !== `${selectedCategory.id}-${idx}`) { e.target.style.background = 'rgba(212,160,23,0.15)'; } }}
                          onMouseLeave={e => { if (audioPlaying !== `${selectedCategory.id}-${idx}`) { e.target.style.background = 'transparent'; } }}
                        >
                          {audioPlaying === `${selectedCategory.id}-${idx}` ? '\u23F8' : '\u25B6'} {t['nsoba.audio']}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <p style={{ fontSize: '14px', color: 'var(--imigongo-gray)', textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
              {t['nsoba.title']} - {t['nsoba.emotions.desc']}
            </p>

            <div style={styles.categoryGrid}>
              {categories.map((cat) => (
                <ImigongoCard
                  key={cat.id}
                  variant="dark"
                  borderColor={cat.id === 'puberty' ? 'var(--imigongo-gold)' : 'var(--imigongo-earth)'}
                  onClick={() => handleCategorySelect(cat)}
                  style={styles.categoryCard}
                >
                  <span style={styles.categoryIcon}>{cat.icon}</span>
                  <span style={styles.categoryTitle}>{t[`nsoba.${cat.id}`]}</span>
                  <p style={styles.categoryDesc}>{t[`nsoba.${cat.id}.desc`]}</p>
                  {(cat.id === 'puberty' && (childAge < (cat.minAge || 11) || consentPending)) && (
                    <span style={styles.categoryLock}>
                      {consentPending ? t['nsoba.consent.pending'] : `${cat.minAge}+`}
                    </span>
                  )}
                  <div style={{ ...styles.progressBar, marginTop: 'var(--space-sm)' }}>
                    <div style={styles.progressFill(cat.progress)} />
                  </div>
                </ImigongoCard>
              ))}
            </div>
          </>
        )}

        <ImigongoDivider variant="zigzag" />

        <div style={{ textAlign: 'center', padding: 'var(--space-md)' }}>
          <p style={{ fontSize: '11px', color: 'var(--imigongo-gray)', margin: 0, opacity: 0.6 }}>
            {t['ishuri.dualReview']}: {t['ishuri.dualReview.desc']}
          </p>
        </div>
      </div>
    </div>
  );
}
