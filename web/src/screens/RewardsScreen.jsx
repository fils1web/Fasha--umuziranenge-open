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
  balanceCard: {
    padding: 'var(--space-xl) var(--space-lg)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-lg)',
    border: '2px solid var(--imigongo-gold)',
    textAlign: 'center',
    marginBottom: 'var(--space-xl)',
    position: 'relative',
    overflow: 'hidden',
  },
  balancePattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.05,
    background: 'repeating-linear-gradient(0deg, transparent, transparent 30px, var(--imigongo-gold) 30px, var(--imigongo-gold) 31px)',
    pointerEvents: 'none',
  },
  balanceLabel: {
    fontSize: '12px',
    color: 'var(--imigongo-gray)',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    fontWeight: 600,
    position: 'relative',
    zIndex: 1,
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  balanceNumber: {
    fontSize: 'clamp(48px, 8vw, 72px)',
    fontWeight: 900,
    color: 'var(--imigongo-gold)',
    position: 'relative',
    zIndex: 1,
    lineHeight: 1,
    marginBottom: 'var(--space-xs)',
  },
  balanceUnit: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--imigongo-gray)',
    position: 'relative',
    zIndex: 1,
    display: 'block',
  },
  breakdownSection: {
    marginBottom: 'var(--space-xl)',
  },
  breakdownTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-md)',
  },
  breakdownItem: {
    marginBottom: 'var(--space-md)',
  },
  breakdownLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-xs)',
  },
  breakdownBarOuter: {
    width: '100%',
    height: '10px',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
    position: 'relative',
  },
  breakdownBarInner: (pct, color) => ({
    width: `${pct}%`,
    height: '100%',
    background: color,
    borderRadius: 'var(--radius-full)',
    transition: 'width 1s ease-out',
  }),
  streakSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-lg)',
    background: 'var(--imigongo-charcoal)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--imigongo-gold)',
    marginBottom: 'var(--space-xl)',
    textAlign: 'center',
  },
  fireIcon: {
    fontSize: '48px',
    animation: 'reward-bounce 1s ease-in-out infinite',
  },
  streakText: {
    fontSize: '14px',
    color: 'var(--imigongo-cream)',
    fontWeight: 600,
  },
  streakNumber: {
    fontSize: '36px',
    fontWeight: 900,
    color: 'var(--imigongo-gold)',
    display: 'block',
  },
  capSection: {
    marginBottom: 'var(--space-xl)',
  },
  capLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: 'var(--imigongo-cream)',
    fontWeight: 600,
    marginBottom: 'var(--space-xs)',
  },
  capBarOuter: {
    width: '100%',
    height: '12px',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
    background: 'var(--imigongo-charcoal)',
    position: 'relative',
  },
  capBarInner: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'linear-gradient(90deg, var(--imigongo-red), var(--imigongo-gold), var(--imigongo-red))',
    backgroundSize: '200% 100%',
    animation: 'zigzag-shimmer 2s ease-in-out infinite',
    borderRadius: 'var(--radius-full)',
    transition: 'width 1s ease-out',
  }),
  rewardMap: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
  },
  rewardCard: {
    padding: 'var(--space-md)',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform var(--transition-base)',
  },
  rewardIcon: {
    fontSize: '32px',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  rewardText: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    lineHeight: 1.4,
    margin: 0,
  },
  leaderboard: {
    marginBottom: 'var(--space-xl)',
  },
  leaderboardTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    marginBottom: 'var(--space-md)',
  },
  leaderboardItem: (rank) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-md)',
    borderRadius: 'var(--radius-sm)',
    background: rank <= 3 ? 'rgba(212,160,23,0.08)' : 'transparent',
    borderBottom: '1px solid var(--imigongo-charcoal)',
    transition: 'background var(--transition-base)',
  }),
  rankNum: (rank) => ({
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: 700,
    background: rank === 1 ? 'var(--imigongo-gold)' : rank === 2 ? 'var(--imigongo-gray-light)' : rank === 3 ? 'var(--imigongo-earth)' : 'var(--imigongo-charcoal)',
    color: rank <= 3 ? 'var(--imigongo-black)' : 'var(--imigongo-gray)',
    flexShrink: 0,
  }),
  lbName: {
    flex: 1,
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
  },
  lbXp: {
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
  },
  lbTier: {
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    fontWeight: 500,
  },
};

function CountUpNumber({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);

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

  return <>{count.toLocaleString()}{suffix}</>;
}

const rewardMappings = [
  { icon: '\uD83D\uDCDA', key: 'map1' },
  { icon: '\uD83D\uDCD6', key: 'map2' },
  { icon: '\uD83D\uDD25', key: 'map3' },
  { icon: '\uD83C\uDF1F', key: 'map4' },
];

const leaderboardData = [
  { name: 'Mugisha', xp: 2840, tier: '14-17' },
  { name: 'Keza', xp: 2560, tier: '11-13' },
  { name: 'Cyiza', xp: 2120, tier: '7-10' },
  { name: 'Ishimwe', xp: 1890, tier: '7-10' },
  { name: 'Prince', xp: 1650, tier: '11-13' },
  { name: 'Ange', xp: 1420, tier: '14-17' },
  { name: 'Diane', xp: 1280, tier: '7-10' },
  { name: 'Eric', xp: 1050, tier: '3-6' },
  { name: 'Grace', xp: 890, tier: '3-6' },
  { name: 'Fabrice', xp: 650, tier: '11-13' },
];

export default function RewardsScreen() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [totalBalance] = useState(2840);
  const [streak] = useState(7);
  const [dailyProgress, setDailyProgress] = useState(65);
  const [usage, setUsage] = useState({
    learn: 45,
    entertainment: 20,
    social: 15,
  });
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDailyProgress(prev => Math.min(prev + 0.5, 100));
      setUsage(prev => ({
        learn: Math.min(prev.learn + 0.5, 60),
        entertainment: prev.entertainment,
        social: prev.social,
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <ImigongoLoader text={t['rewards.title']} />;

  const maxUsage = 60;

  const avatarStyle = {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'var(--imigongo-earth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    flexShrink: 0,
  };

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['rewards.title']} subtitle={t['rewards.fireStreak']} />

      <div style={styles.content}>
        <div style={styles.balanceCard}>
          <div style={styles.balancePattern} />
          <span style={styles.balanceLabel}>{t['rewards.balance']}</span>
          <div style={styles.balanceNumber} className="count-up">
            <CountUpNumber end={totalBalance} duration={2500} />
          </div>
          <span style={styles.balanceUnit}>{t['rewards.xp']}</span>
        </div>

        <ImigongoDivider variant="zigzag" />

        <div style={styles.streakSection}>
          <span style={styles.fireIcon}>{'\uD83D\uDD25'}</span>
          <div>
            <span style={styles.streakNumber}>{streak}</span>
            <span style={styles.streakText}>{t['rewards.streak']}</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--imigongo-gold)', fontWeight: 600 }}>
            {t['rewards.fireStreak']}
          </span>
        </div>

        <div style={styles.capSection}>
          <div style={styles.capLabel}>
            <span>{t['rewards.dailyCap']}</span>
            <span>{Math.round(dailyProgress)}%</span>
          </div>
          <div style={styles.capBarOuter}>
            <div style={styles.capBarInner(dailyProgress)} />
          </div>
        </div>

        <div style={styles.breakdownSection}>
          <h3 style={styles.breakdownTitle}>{t['rewards.balance']}</h3>
          <div style={styles.breakdownItem}>
            <div style={styles.breakdownLabel}>
              <span>{t['rewards.learn']}</span>
              <span>{usage.learn} {t['rewards.minutes']}</span>
            </div>
            <div style={{ ...styles.breakdownBarOuter, background: 'var(--imigongo-charcoal)' }}>
              <div style={styles.breakdownBarInner((usage.learn / maxUsage) * 100, 'var(--imigongo-red)')} />
            </div>
          </div>
          <div style={styles.breakdownItem}>
            <div style={styles.breakdownLabel}>
              <span>{t['rewards.entertain']}</span>
              <span>{usage.entertainment} {t['rewards.minutes']}</span>
            </div>
            <div style={{ ...styles.breakdownBarOuter, background: 'var(--imigongo-charcoal)' }}>
              <div style={styles.breakdownBarInner((usage.entertainment / maxUsage) * 100, 'var(--imigongo-gold)')} />
            </div>
          </div>
          <div style={styles.breakdownItem}>
            <div style={styles.breakdownLabel}>
              <span>{t['rewards.social']}</span>
              <span>{usage.social} {t['rewards.minutes']}</span>
            </div>
            <div style={{ ...styles.breakdownBarOuter, background: 'var(--imigongo-charcoal)' }}>
              <div style={styles.breakdownBarInner((usage.social / maxUsage) * 100, 'var(--imigongo-cream)')} />
            </div>
          </div>
        </div>

        <ImigongoDivider variant="diamond" label={t['rewards.title']} />

        <div style={styles.rewardMap}>
          {rewardMappings.map((rm) => (
            <ImigongoCard
              key={rm.key}
              variant="dark"
              borderColor="var(--imigongo-gold)"
              padding="var(--space-md)"
              style={styles.rewardCard}
            >
              <span style={styles.rewardIcon}>{rm.icon}</span>
              <p style={styles.rewardText}>{t[`rewards.${rm.key}`]}</p>
            </ImigongoCard>
          ))}
        </div>

        <ImigongoDivider variant="zigzag" />

        <div style={styles.leaderboard}>
          <h3 style={styles.leaderboardTitle}>{t['rewards.leaderboard']}</h3>
          {leaderboardData.map((entry, idx) => (
            <div
              key={entry.name}
              style={styles.leaderboardItem(idx + 1)}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--imigongo-charcoal)'}
              onMouseLeave={e => e.currentTarget.style.background = idx < 3 ? 'rgba(212,160,23,0.08)' : 'transparent'}
            >
              <div style={styles.rankNum(idx + 1)}>{idx + 1}</div>
              <div style={avatarStyle}>
                {entry.name[0]}
              </div>
              <span style={styles.lbName}>{entry.name}</span>
              <span style={styles.lbTier}>{entry.tier}</span>
              <span style={styles.lbXp}>{entry.xp.toLocaleString()} {t['rewards.xp']}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
