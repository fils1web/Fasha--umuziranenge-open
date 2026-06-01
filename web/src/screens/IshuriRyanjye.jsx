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
  searchBar: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    border: '2px solid var(--imigongo-charcoal)',
    background: 'var(--imigongo-charcoal)',
    color: 'var(--imigongo-cream)',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color var(--transition-base)',
    boxSizing: 'border-box',
    marginBottom: 'var(--space-lg)',
  },
  gradeRow: {
    display: 'flex',
    gap: 'var(--space-sm)',
    overflowX: 'auto',
    paddingBottom: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
    WebkitOverflowScrolling: 'touch',
  },
  gradeChip: (active) => ({
    padding: '8px 20px',
    borderRadius: 'var(--radius-full)',
    border: '2px solid ' + (active ? 'var(--imigongo-red)' : 'transparent'),
    background: active ? 'var(--imigongo-red)' : 'var(--imigongo-cream)',
    color: active ? 'var(--imigongo-gold)' : 'var(--imigongo-earth)',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all var(--transition-base)',
    flexShrink: 0,
  }),
  subjectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
  },
  subjectCard: {
    textAlign: 'center',
    padding: 'var(--space-lg) var(--space-sm)',
    cursor: 'pointer',
    transition: 'transform var(--transition-base)',
  },
  subjectIcon: {
    fontSize: '32px',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  subjectName: {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--imigongo-cream)',
    display: 'block',
    marginBottom: 'var(--space-xs)',
  },
  subjectProgress: {
    width: '100%',
    height: '4px',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  subjectProgressFill: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'var(--imigongo-gold)',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.8s ease-out',
  }),
  lessonItem: {
    padding: 'var(--space-md)',
    borderBottom: '1px solid var(--imigongo-charcoal)',
    cursor: 'pointer',
    transition: 'background var(--transition-base)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
  },
  lessonNumber: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'var(--imigongo-charcoal)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    flexShrink: 0,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    margin: '0 0 2px',
  },
  lessonMeta: {
    fontSize: '12px',
    color: 'var(--imigongo-gray)',
    display: 'flex',
    gap: 'var(--space-md)',
  },
  lessonBadge: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    fontWeight: 600,
  },
  videoPlaceholder: {
    width: '100%',
    aspectRatio: '16/9',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 'var(--space-lg)',
    position: 'relative',
    overflow: 'hidden',
  },
  videoControls: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-sm)',
    marginBottom: 'var(--space-lg)',
  },
  controlBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: '2px solid var(--imigongo-gold)',
    background: 'transparent',
    color: 'var(--imigongo-gold)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'background var(--transition-base)',
  },
  progressBar: {
    flex: 1,
    height: '4px',
    background: 'var(--imigongo-black)',
    borderRadius: 'var(--radius-full)',
    position: 'relative',
    overflow: 'hidden',
  },
  progressFill: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'var(--imigongo-red)',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.3s ease',
  }),
  exerciseBlock: {
    padding: 'var(--space-lg)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-lg)',
  },
  exerciseQuestion: {
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-md)',
  },
  exerciseOption: (selected, isCorrect, showResult) => ({
    padding: '12px 16px',
    marginBottom: 'var(--space-sm)',
    borderRadius: 'var(--radius-sm)',
    border: '2px solid ' + (
      showResult && isCorrect ? 'var(--imigongo-gold)'
      : selected ? 'var(--imigongo-red)'
      : 'var(--imigongo-charcoal)'
    ),
    background: showResult && isCorrect ? 'rgba(212,160,23,0.1)'
      : selected ? 'rgba(184,58,42,0.15)'
      : 'transparent',
    color: 'var(--imigongo-cream)',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all var(--transition-base)',
    textAlign: 'left',
    width: '100%',
  }),
  offlineBanner: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--imigongo-earth)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--imigongo-cream)',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
    opacity: 0.85,
  },
  qaBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: '4px 12px',
    background: 'var(--imigongo-gold)',
    color: 'var(--imigongo-black)',
    borderRadius: 'var(--radius-full)',
    fontSize: '11px',
    fontWeight: 700,
  },
};

const subjects = [
  { id: 'math', icon: '\uD83D\uDD22' },
  { id: 'science', icon: '\uD83D\uDD2C' },
  { id: 'kinyarwanda', icon: '\uD83D\uDCDD' },
  { id: 'english', icon: '\uD83C\uDF0D' },
  { id: 'social', icon: '\uD83C\uDF0D' },
  { id: 'art', icon: '\uD83C\uDFA8' },
];

const grades = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

const sampleLessons = {
  math: ['Numbers & Counting', 'Addition Basics', 'Subtraction', 'Multiplication Tables', 'Division', 'Fractions'],
  science: ['Living Things', 'Plants & Growth', 'Water Cycle', 'Energy', 'Solar System', 'Human Body'],
  kinyarwanda: ['Inyuguti', 'Amagambo', 'Inkuru', 'Inyandiko', 'Imvugo', 'Ubuvanganzo'],
  english: ['Alphabet', 'Greetings', 'Colors & Shapes', 'Animals', 'Weather', 'Story Time'],
  social: ['My Family', 'My Community', 'Rwanda Map', 'Culture & Traditions', 'Helping Others', 'World Around Us'],
  art: ['Drawing Basics', 'Colors', 'Imigongo Patterns', 'Paper Crafts', 'Painting', 'Sculpture'],
};

export default function IshuriRyanjye() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [selectedGrade, setSelectedGrade] = useState('P3');
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [exerciseAnswers, setExerciseAnswers] = useState({});
  const [showResults, setShowResults] = useState({});
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const getSubjectProgress = (subjectId) => {
    const progressMap = { math: 72, science: 45, kinyarwanda: 88, english: 60, social: 34, art: 91 };
    return progressMap[subjectId] || 0;
  };

  const handleSelectOption = (lessonId, optionIdx, correctIdx) => {
    setExerciseAnswers(prev => ({ ...prev, [lessonId]: optionIdx }));
    setShowResults(prev => ({ ...prev, [lessonId]: true }));
  };

  if (loading) return <ImigongoLoader text={t['ishuri.title']} />;

  const lessons = selectedSubject ? (sampleLessons[selectedSubject] || []) : [];
  const showSearch = true;

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['ishuri.title']} subtitle={`Grade ${selectedGrade}`} />

      <div style={styles.content}>
        {showSearch && (
          <input
            style={styles.searchBar}
            type="text"
            placeholder={t['ishuri.search']}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        )}

        <div style={styles.offlineBanner}>
          <span>{'\uD83D\uDCF1'}</span>
          <span><strong>{t['ishuri.offline']}:</strong> {t['ishuri.offline.desc']}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--imigongo-gray)' }}>{t['ishuri.grade']}</span>
          <span style={styles.qaBadge}>{'\u2705'} {t['ishuri.dualReview']}</span>
        </div>

        <div style={styles.gradeRow} className="no-scrollbar">
          {grades.map((g) => (
            <button
              key={g}
              style={styles.gradeChip(selectedGrade === g)}
              onClick={() => setSelectedGrade(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <ImigongoDivider variant="zigzag" />

        <div style={styles.subjectGrid}>
          {subjects.map((subj) => (
            <ImigongoCard
              key={subj.id}
              variant={selectedSubject === subj.id ? 'red' : 'dark'}
              borderColor={selectedSubject === subj.id ? 'var(--imigongo-gold)' : 'var(--imigongo-earth)'}
              padding="var(--space-md) var(--space-sm)"
              onClick={() => setSelectedSubject(subj.id)}
              style={styles.subjectCard}
            >
              <span style={styles.subjectIcon}>{subj.icon}</span>
              <span style={styles.subjectName}>{t[`ishuri.${subj.id}`]}</span>
              <div style={styles.subjectProgress}>
                <div style={styles.subjectProgressFill(getSubjectProgress(subj.id))} />
              </div>
              <span style={{ fontSize: '11px', color: 'var(--imigongo-gray)', marginTop: '4px', display: 'block' }}>
                {getSubjectProgress(subj.id)}%
              </span>
            </ImigongoCard>
          ))}
        </div>

        <ImigongoDivider variant="diamond" label={selectedSubject ? t[`ishuri.${selectedSubject}`] : t['ishuri.title']} />

        {selectedSubject && (
          <ImigongoCard variant="charcoal" borderColor="var(--imigongo-gold)" padding="var(--space-md)">
            {lessons.map((lesson, idx) => (
              <div key={idx}>
                <div
                  style={styles.lessonItem}
                  onClick={() => setSelectedLesson(selectedLesson === idx ? null : idx)}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--imigongo-charcoal)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={styles.lessonNumber}>{idx + 1}</div>
                  <div style={styles.lessonInfo}>
                    <p style={styles.lessonTitle}>{lesson}</p>
                    <div style={styles.lessonMeta}>
                      <span>{Math.floor(Math.random() * 15) + 5} min</span>
                      <span style={{
                        ...styles.lessonBadge,
                        background: idx % 2 === 0 ? 'rgba(212,160,23,0.15)' : 'rgba(184,58,42,0.15)',
                        color: idx % 2 === 0 ? 'var(--imigongo-gold)' : 'var(--imigongo-red)',
                      }}>
                        {idx % 2 === 0 ? t['ishuri.video'] : t['ishuri.exercise']}
                      </span>
                    </div>
                  </div>
                  <span style={{ color: 'var(--imigongo-gray)', fontSize: '18px' }}>
                    {selectedLesson === idx ? '\u25B2' : '\u25BC'}
                  </span>
                </div>

                {selectedLesson === idx && (
                  <div style={{ padding: 'var(--space-md)' }}>
                    <div style={styles.videoPlaceholder}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: 'var(--space-sm)', opacity: 0.5 }}>{'\u25B6'}</div>
                        <p style={{ color: 'var(--imigongo-gray)', fontSize: '14px', margin: 0 }}>{lesson} - {t['ishuri.video']}</p>
                      </div>
                      <div style={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0, bottom: 0,
                        background: 'repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(212,160,23,0.03) 20px, rgba(212,160,23,0.03) 40px)',
                        pointerEvents: 'none',
                      }} />
                    </div>

                    <div style={styles.videoControls}>
                      <button style={styles.controlBtn}
                        onMouseEnter={e => e.target.style.background = 'rgba(212,160,23,0.15)'}
                        onMouseLeave={e => e.target.style.background = 'transparent'}>
                        {'\u23EE'}
                      </button>
                      <button style={{
                        ...styles.controlBtn,
                        width: '48px', height: '48px',
                        borderColor: 'var(--imigongo-red)',
                        color: 'var(--imigongo-red)',
                      }}
                        onMouseEnter={e => e.target.style.background = 'rgba(184,58,42,0.15)'}
                        onMouseLeave={e => e.target.style.background = 'transparent'}>
                        {'\u25B6'}
                      </button>
                      <button style={styles.controlBtn}
                        onMouseEnter={e => e.target.style.background = 'rgba(212,160,23,0.15)'}
                        onMouseLeave={e => e.target.style.background = 'transparent'}>
                        {'\u23ED'}
                      </button>
                      <div style={styles.progressBar}>
                        <div style={styles.progressFill(35)} />
                      </div>
                      <span style={{ color: 'var(--imigongo-gray)', fontSize: '12px', whiteSpace: 'nowrap' }}>3:24 / 9:15</span>
                    </div>

                    <div style={styles.exerciseBlock}>
                      <p style={styles.exerciseQuestion}>{t['ishuri.exercise']}: {lesson}</p>
                      {[0, 1, 2, 3].map((opt) => {
                        const correctIdx = 1;
                        const selected = exerciseAnswers[`${selectedSubject}-${idx}`] === opt;
                        const showResult = showResults[`${selectedSubject}-${idx}`];
                        return (
                          <button
                            key={opt}
                            style={styles.exerciseOption(selected, opt === correctIdx, showResult)}
                            onClick={() => handleSelectOption(`${selectedSubject}-${idx}`, opt, correctIdx)}
                          >
                            {String.fromCharCode(65 + opt)}. {['Option A Content', 'Option B (Correct)', 'Option C Content', 'Option D Content'][opt]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </ImigongoCard>
        )}
      </div>
    </div>
  );
}
