import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  greeting: {
    fontSize: 'clamp(20px, 4vw, 32px)',
    fontWeight: 700,
    margin: '0 0 var(--space-xs)',
  },
  greetingName: {
    color: 'var(--imigongo-gold)',
  },
  welcomeMsg: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: '0 0 var(--space-lg)',
  },
  topRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
  },
  capCard: {
    padding: 'var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--imigongo-earth)',
  },
  capLabel: {
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--imigongo-gray)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  capBarOuter: {
    width: '100%',
    height: '8px',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
    position: 'relative',
  },
  capBarInner: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'linear-gradient(90deg, var(--imigongo-red), var(--imigongo-gold))',
    borderRadius: 'var(--radius-full)',
    transition: 'width 1s ease-out',
  }),
  capTime: {
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    marginTop: 'var(--space-xs)',
    display: 'block',
    textAlign: 'right',
  },
  streakCard: {
    padding: 'var(--space-md)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--imigongo-gold)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
  },
  fireIcon: {
    fontSize: '24px',
    animation: 'reward-bounce 1s ease-in-out infinite',
  },
  streakNumber: {
    fontSize: '28px',
    fontWeight: 900,
    color: 'var(--imigongo-gold)',
  },
  streakLabel: {
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    display: 'block',
  },
  xpDisplay: {
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
  },
  quickGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
  },
  quickCard: {
    textAlign: 'center',
    padding: 'var(--space-lg) var(--space-sm)',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'block',
    transition: 'transform var(--transition-base)',
  },
  quickIcon: {
    fontSize: 'clamp(28px, 4vw, 40px)',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  quickLabel: {
    fontSize: 'clamp(12px, 1.5vw, 14px)',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    display: 'block',
  },
  timeRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
  },
  timeCard: {
    padding: 'var(--space-md)',
    background: 'var(--imigongo-cream)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
  },
  timeValue: {
    fontSize: 'clamp(20px, 3vw, 28px)',
    fontWeight: 800,
    color: 'var(--imigongo-red)',
    display: 'block',
  },
  timeLabel: {
    fontSize: '11px',
    color: 'var(--imigongo-earth)',
    fontWeight: 600,
    marginTop: 'var(--space-xs)',
    display: 'block',
  },
  timeUnit: {
    fontSize: '12px',
    color: 'var(--imigongo-gray)',
    fontWeight: 400,
  },
  ageNotice: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--imigongo-earth)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '12px',
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-lg)',
    opacity: 0.8,
  },
};

export default function ChildDashboard() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [nickname] = useState('Mugisha');
  const [ageTier] = useState('7-10');
  const [dailyProgress, setDailyProgress] = useState(65);
  const [xp] = useState(1280);
  const [streak] = useState(7);
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDailyProgress(prev => Math.min(prev + 1, 100));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t['dash.goodMorning'];
    if (hour < 18) return t['dash.goodAfternoon'];
    return t['dash.goodEvening'];
  };

  const getAgeFeatures = () => {
    switch (ageTier) {
      case '3-6': return 'Voice Mode Active';
      case '7-10': return 'XP & Rewards Tracking';
      case '11-13': return 'Search & Discovery Unlocked';
      case '14-17': return 'Full Features Available';
      default: return 'Full Features Available';
    }
  };

  const quickActions = [
    { path: '/learn', icon: '\uD83D\uDCDA', key: 'learn' },
    { path: '/feel', icon: '\uD83D\uDC9B', key: 'feel' },
    { path: '/explain', icon: '\uD83D\uDCA1', key: 'explain' },
    { path: '/play', icon: '\uD83C\uDFAE', key: 'play' },
    { path: '/chat', icon: '\uD83D\uDCAC', key: 'chat' },
    { path: '/rewards', icon: '\uD83C\uDFC6', key: 'rewards' },
  ];

  if (loading) return <ImigongoLoader text={t['dash.greeting']} />;

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['dash.greeting']} subtitle={getGreeting()} pattern={false} />

      <div style={styles.content}>
        <div style={styles.greeting}>
          {getGreeting()}, <span style={styles.greetingName}>{nickname}</span>
        </div>
        <p style={styles.welcomeMsg}>{getAgeFeatures()}</p>

        <div style={styles.topRow}>
          <div style={styles.capCard}>
            <span style={styles.capLabel}>{t['dash.dailyCap']}</span>
            <div style={styles.capBarOuter}>
              <div style={styles.capBarInner(dailyProgress)} />
            </div>
            <span style={styles.capTime}>{dailyProgress}% used</span>
          </div>
          <div style={styles.streakCard}>
            <div style={styles.streakLeft}>
              <span style={styles.fireIcon}>{'\uD83D\uDD25'}</span>
              <div>
                <span style={styles.streakNumber}>{streak}</span>
                <span style={styles.streakLabel}>{t['dash.streak']}</span>
              </div>
            </div>
            <div style={styles.xpDisplay}>
              {xp.toLocaleString()} <span style={{ fontSize: '12px', fontWeight: 400, color: 'var(--imigongo-gray)' }}>{t['dash.xp']}</span>
            </div>
          </div>
        </div>

        <ImigongoDivider variant="diamond" />

        <div style={styles.quickGrid}>
          {quickActions.map((action) => (
            <Link key={action.key} to={action.path} style={{ textDecoration: 'none' }}>
              <ImigongoCard variant="dark" borderColor="var(--imigongo-red)" padding="var(--space-lg) var(--space-sm)" style={styles.quickCard}>
                <span style={styles.quickIcon}>{action.icon}</span>
                <span style={styles.quickLabel}>{t[`dash.${action.key}`]}</span>
              </ImigongoCard>
            </Link>
          ))}
        </div>

        <ImigongoDivider variant="zigzag" />

        <div style={styles.timeRow}>
          <div style={styles.timeCard}>
            <span style={styles.timeValue}>45 <span style={styles.timeUnit}>{t['rewards.minutes']}</span></span>
            <span style={styles.timeLabel}>{t['dash.education']}</span>
          </div>
          <div style={styles.timeCard}>
            <span style={styles.timeValue}>20 <span style={styles.timeUnit}>{t['rewards.minutes']}</span></span>
            <span style={styles.timeLabel}>{t['dash.entertainment']}</span>
          </div>
          <div style={styles.timeCard}>
            <span style={styles.timeValue}>15 <span style={styles.timeUnit}>{t['rewards.minutes']}</span></span>
            <span style={styles.timeLabel}>{t['dash.social']}</span>
          </div>
        </div>

        <ImigongoDivider variant="zigzag" />

        <div style={styles.ageNotice}>
          {getAgeFeatures()} \u2022 Age tier: {ageTier}
        </div>
      </div>
    </div>
  );
}
