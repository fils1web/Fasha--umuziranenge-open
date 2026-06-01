import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import '../styles/theme.css';
import '../styles/animations.css';
import '../styles/responsive.css';
import ImigongoLoader from '../components/ImigongoLoader';
import ImigongoCard from '../components/ImigongoCard';
import ImigongoDivider from '../components/ImigongoDivider';
import en from '../locales/en';
import kin from '../locales/kin';

const styles = {
  page: {
    background: 'var(--imigongo-black)',
    minHeight: '100vh',
    color: 'var(--imigongo-cream)',
    fontFamily: 'var(--font-primary)',
    overflowX: 'hidden',
  },
  heroOuter: {
    position: 'relative',
    minHeight: '90vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroBg: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: `
      linear-gradient(135deg, var(--imigongo-black) 0%, var(--imigongo-charcoal) 50%, var(--imigongo-black) 100%)
    `,
  },
  heroPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.08,
    backgroundImage: `
      repeating-linear-gradient(0deg, transparent, transparent 40px, var(--imigongo-red) 40px, var(--imigongo-red) 41px),
      repeating-linear-gradient(90deg, transparent, transparent 40px, var(--imigongo-gold) 40px, var(--imigongo-gold) 41px)
    `,
    animation: 'zigzag-shimmer 8s linear infinite',
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    maxWidth: '800px',
    padding: 'var(--space-xl)',
  },
  heroTitle: {
    fontSize: 'clamp(36px, 8vw, 72px)',
    fontWeight: 900,
    color: 'var(--imigongo-gold)',
    margin: 0,
    lineHeight: 1.1,
    letterSpacing: '-1px',
    textShadow: '0 4px 20px rgba(212,160,23,0.3)',
  },
  heroSubtitle: {
    fontSize: 'clamp(16px, 3vw, 24px)',
    color: 'var(--imigongo-cream)',
    margin: 'var(--space-lg) 0',
    fontWeight: 300,
    opacity: 0.9,
  },
  heroActions: {
    display: 'flex',
    gap: 'var(--space-md)',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 'var(--space-xl)',
  },
  ctaPrimary: {
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-gold)',
    border: 'none',
    padding: '16px 40px',
    borderRadius: 'var(--radius-full)',
    fontSize: '18px',
    fontWeight: 700,
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all var(--transition-base)',
    boxShadow: '0 4px 15px rgba(184,58,42,0.4)',
  },
  ctaOutline: {
    background: 'transparent',
    color: 'var(--imigongo-gold)',
    border: '2px solid var(--imigongo-gold)',
    padding: '14px 38px',
    borderRadius: 'var(--radius-full)',
    fontSize: '18px',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all var(--transition-base)',
  },
  section: {
    padding: 'var(--space-3xl) var(--space-md)',
    maxWidth: 'var(--max-width)',
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: 'clamp(24px, 4vw, 36px)',
    fontWeight: 800,
    color: 'var(--imigongo-gold)',
    textAlign: 'center',
    margin: '0 0 var(--space-lg)',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 'var(--space-lg)',
    margin: 'var(--space-2xl) 0',
  },
  statCard: {
    textAlign: 'center',
    padding: 'var(--space-xl) var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--imigongo-earth)',
  },
  statNumber: {
    fontSize: 'clamp(28px, 4vw, 48px)',
    fontWeight: 900,
    color: 'var(--imigongo-gold)',
    display: 'block',
  },
  statLabel: {
    fontSize: '14px',
    color: 'var(--imigongo-gray-light)',
    marginTop: 'var(--space-sm)',
    display: 'block',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 'var(--space-lg)',
    marginTop: 'var(--space-xl)',
  },
  featureIcon: {
    fontSize: '32px',
    marginBottom: 'var(--space-sm)',
  },
  featureTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    margin: '0 0 var(--space-xs)',
  },
  featureDesc: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: 0,
    lineHeight: 1.5,
  },
  pillarsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 'var(--space-lg)',
    marginTop: 'var(--space-xl)',
  },
  pillarCard: {
    padding: 'var(--space-lg)',
    background: 'var(--imigongo-cream)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--imigongo-gold)',
    textAlign: 'center',
  },
  pillarNum: {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--imigongo-red)',
    marginBottom: 'var(--space-sm)',
  },
  pillarTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--imigongo-black)',
    margin: '0 0 var(--space-xs)',
  },
  pillarDesc: {
    fontSize: '13px',
    color: 'var(--imigongo-earth)',
    margin: 0,
  },
  patternDivider: {
    width: '100%',
    height: '60px',
    background: 'repeating-linear-gradient(90deg, var(--imigongo-red) 0px, var(--imigongo-red) 20px, transparent 20px, transparent 40px)',
    opacity: 0.15,
  },
};

function CountUp({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);

  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);

  return <span style={styles.statNumber}>{count}{suffix}</span>;
}

function ImigongoHeaderSVG() {
  return (
    <div style={{
      position: 'absolute',
      top: 0, left: 0, right: 0,
      height: '120px',
      zIndex: 1,
      pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      <svg width="100%" height="120" viewBox="0 0 1440 120" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0 }}>
        <defs>
          <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--imigongo-red)" stopOpacity="0.3" />
            <stop offset="50%" stopColor="var(--imigongo-gold)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--imigongo-red)" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <rect width="1440" height="120" fill="url(#headerGrad)" />
        <polygon points="0,120 40,60 80,120 120,60 160,120 200,60 240,120 280,60 320,120 360,60 400,120 440,60 480,120 520,60 560,120 600,60 640,120 680,60 720,120 760,60 800,120 840,60 880,120 920,60 960,120 1000,60 1040,120 1080,60 1120,120 1160,60 1200,120 1240,60 1280,120 1320,60 1360,120 1400,60 1440,120" fill="var(--imigongo-red)" opacity="0.15" />
        <polygon points="0,120 30,80 60,120 90,80 120,120 150,80 180,120 210,80 240,120 270,80 300,120 330,80 360,120 390,80 420,120 450,80 480,120 510,80 540,120 570,80 600,120 630,80 660,120 690,80 720,120 750,80 780,120 810,80 840,120 870,80 900,120 930,80 960,120 990,80 1020,120 1050,80 1080,120 1110,80 1140,120 1170,80 1200,120 1230,80 1260,120 1290,80 1320,120 1350,80 1380,120 1410,80 1440,120" fill="var(--imigongo-gold)" opacity="0.1" />
      </svg>
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'linear-gradient(180deg, var(--imigongo-red) 0%, transparent 100%)',
        opacity: 0.08,
      }} />
    </div>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <ImigongoLoader text="Fasha Umuziranenge" size="lg" />;

  const features = [
    { icon: '\uD83C\uDFD5\uFE0F', key: 'ishuri' },
    { icon: '\uD83D\uDC69\u200D\uD83D\uDC66', key: 'ganira' },
    { icon: '\uD83C\uDFAE', key: 'entertainment' },
    { icon: '\uD83D\uDCAC', key: 'chat' },
    { icon: '\u23F0', key: 'reward' },
    { icon: '\uD83C\uDFE0', key: 'family' },
  ];

  const pillars = [
    { num: '01', key: 'pillar1' },
    { num: '02', key: 'pillar2' },
    { num: '03', key: 'pillar3' },
    { num: '04', key: 'pillar4' },
  ];

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeaderSVG />

      <section style={styles.heroOuter}>
        <div style={styles.heroBg} />
        <div style={styles.heroPattern} />
        <div style={styles.heroContent}>
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <svg width="80" height="80" viewBox="0 0 80 80" style={{ margin: '0 auto' }}>
              <polygon points="40,5 75,40 40,75 5,40" fill="none" stroke="var(--imigongo-gold)" strokeWidth="2" opacity="0.5" />
              <polygon points="40,15 65,40 40,65 15,40" fill="var(--imigongo-red)" opacity="0.3" />
              <polygon points="40,25 55,40 40,55 25,40" fill="var(--imigongo-gold)" opacity="0.6" />
            </svg>
          </div>
          <h1 style={styles.heroTitle}>{t['app.name']}</h1>
          <p style={styles.heroSubtitle}>{t['app.tagline']}</p>
          <div style={styles.heroActions}>
            <Link to="/register" style={styles.ctaPrimary}
              onMouseEnter={e => { e.target.style.background = 'var(--imigongo-red-light)'; e.target.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.target.style.background = 'var(--imigongo-red)'; e.target.style.transform = 'translateY(0)'; }}>
              {t['hero.start']}
            </Link>
            <Link to="/about" style={styles.ctaOutline}
              onMouseEnter={e => { e.target.style.background = 'var(--imigongo-gold)'; e.target.style.color = 'var(--imigongo-black)'; }}
              onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--imigongo-gold)'; }}>
              {t['hero.learn']}
            </Link>
          </div>
        </div>
      </section>

      <div style={styles.patternDivider} />

      <section style={{ ...styles.section, paddingTop: 'var(--space-2xl)' }}>
        <div style={styles.statsRow}>
          <div className="count-up" style={styles.statCard}>
            <CountUp end={5400000} suffix="+" duration={2500} />
            <span style={styles.statLabel}>{t['stats.children']}</span>
          </div>
          <div className="count-up" style={styles.statCard}>
            <CountUp end={68} suffix="%" duration={2000} />
            <span style={styles.statLabel}>{t['stats.android']}</span>
          </div>
          <div className="count-up" style={styles.statCard}>
            <CountUp end={97} suffix="%" duration={2000} />
            <span style={styles.statLabel}>{t['stats.school']}</span>
          </div>
        </div>
      </section>

      <ImigongoDivider variant="zigzag" />

      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>{t['philosophy.title']}</h2>
        <div style={styles.featuresGrid}>
          {features.map((feat, i) => (
            <ImigongoCard key={feat.key} variant="dark" borderColor="var(--imigongo-earth)">
              <div style={{ textAlign: 'center', padding: 'var(--space-md) 0' }}>
                <div style={styles.featureIcon}>{feat.icon}</div>
                <h3 style={styles.featureTitle}>{t[`feature.${feat.key}`]}</h3>
                <p style={styles.featureDesc}>{t[`feature.${feat.key}.desc`]}</p>
              </div>
            </ImigongoCard>
          ))}
        </div>
      </section>

      <ImigongoDivider variant="diamond" label={t['philosophy.title']} />

      <section style={{ ...styles.section, background: 'var(--imigongo-cream)', borderRadius: 'var(--radius-xl)', margin: '0 var(--space-md) var(--space-2xl)' }}>
        <div style={{ padding: 'var(--space-xl) 0' }}>
          <h2 style={{ ...styles.sectionTitle, color: 'var(--imigongo-black)' }}>{t['philosophy.title']}</h2>
          <div style={styles.pillarsGrid}>
            {pillars.map((p) => (
              <div key={p.key} style={styles.pillarCard} className="stagger-children">
                <div style={styles.pillarNum}>{p.num}</div>
                <h3 style={styles.pillarTitle}>{t[`philosophy.${p.key}`]}</h3>
                <p style={styles.pillarDesc}>{t[`philosophy.${p.key}.desc`]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ImigongoDivider variant="zigzag" />

      <section style={{ ...styles.section, textAlign: 'center', paddingBottom: 'var(--space-3xl)' }}>
        <div style={{ display: 'flex', gap: 'var(--space-lg)', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={styles.ctaPrimary}
            onMouseEnter={e => { e.target.style.background = 'var(--imigongo-red-light)'; e.target.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.target.style.background = 'var(--imigongo-red)'; e.target.style.transform = 'translateY(0)'; }}>
            {t['hero.start']}
          </Link>
          <Link to="/about" style={styles.ctaOutline}
            onMouseEnter={e => { e.target.style.background = 'var(--imigongo-gold)'; e.target.style.color = 'var(--imigongo-black)'; }}
            onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--imigongo-gold)'; }}>
            {t['hero.learn']}
          </Link>
        </div>
      </section>

      <footer style={{
        textAlign: 'center',
        padding: 'var(--space-lg)',
        borderTop: '1px solid var(--imigongo-charcoal)',
        color: 'var(--imigongo-gray)',
        fontSize: '12px',
      }}>
        <p style={{ margin: 0 }}>&copy; 2026 Fasha Umuziranenge. Uburenganzira bwose ni ubwacu.</p>
      </footer>
    </div>
  );
}
