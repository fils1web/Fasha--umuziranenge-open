import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/theme.css';
import '../styles/animations.css';
import '../styles/responsive.css';
import ImigongoLoader from '../components/ImigongoLoader';
import ImigongoCard from '../components/ImigongoCard';
import ImigongoHeader from '../components/ImigongoHeader';
import en from '../locales/en';
import kin from '../locales/kin';

const styles = {
  page: {
    background: 'var(--imigongo-black)',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'var(--font-primary)',
  },
  wrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-lg) var(--space-md)',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    margin: '0 auto',
  },
  tabRow: {
    display: 'flex',
    gap: 'var(--space-xs)',
    marginBottom: 'var(--space-lg)',
    borderBottom: '2px solid var(--imigongo-charcoal)',
    paddingBottom: 'var(--space-sm)',
  },
  tab: (active) => ({
    flex: 1,
    padding: 'var(--space-sm) var(--space-md)',
    border: 'none',
    borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    background: active ? 'var(--imigongo-red)' : 'transparent',
    color: active ? 'var(--imigongo-gold)' : 'var(--imigongo-gray)',
    transition: 'all var(--transition-base)',
  }),
  formGroup: {
    marginBottom: 'var(--space-md)',
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    marginBottom: 'var(--space-xs)',
    letterSpacing: '0.5px',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: 'var(--radius-sm)',
    border: '2px solid var(--imigongo-charcoal)',
    background: 'var(--imigongo-charcoal)',
    color: 'var(--imigongo-cream)',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color var(--transition-base)',
    boxSizing: 'border-box',
  },
  inputFocus: {
    borderColor: 'var(--imigongo-gold)',
  },
  loginBtn: {
    width: '100%',
    padding: '16px',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-gold)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '16px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    marginTop: 'var(--space-md)',
  },
  linkRow: {
    textAlign: 'center',
    marginTop: 'var(--space-lg)',
  },
  link: {
    color: 'var(--imigongo-gold)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'color var(--transition-base)',
  },
  langToggle: {
    position: 'absolute',
    top: 'var(--space-md)',
    right: 'var(--space-md)',
    padding: '8px 16px',
    background: 'transparent',
    border: '1px solid var(--imigongo-gold)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--imigongo-gold)',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
  },
  errorBanner: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-cream)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    fontWeight: 500,
    marginBottom: 'var(--space-md)',
    textAlign: 'center',
  },
  inlineLoader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md)',
  },
  inputIcon: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--imigongo-gray)',
    fontSize: '18px',
  },
  inputWrapper: {
    position: 'relative',
  },
};

export default function ParentLogin() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('pin');
  const [nid, setNid] = useState('');
  const [pin, setPin] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [lang, setLang] = useState('kin');
  const [focusedInput, setFocusedInput] = useState('');
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!nid.trim()) {
      setError(t['auth.error.nid']);
      return;
    }

    if (activeTab === 'pin') {
      if (!pin || pin.length < 4) {
        setError(t['auth.error.invalid']);
        return;
      }
    } else if (activeTab === 'otp') {
      if (!phone.trim()) {
        setError(t['auth.error.phone']);
        return;
      }
      if (!otp || otp.length < 4) {
        setError(t['auth.error.otp']);
        return;
      }
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
    }, 1500);
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'kin' : 'en');
  };

  const handleInputFocus = (name) => setFocusedInput(name);
  const handleInputBlur = () => setFocusedInput('');

  if (loading) return <ImigongoLoader />;

  return (
    <div style={styles.page}>
      <div style={{ position: 'relative' }}>
        <ImigongoHeader title={t['auth.login']} />
        <button style={styles.langToggle} onClick={toggleLang}>
          {t['auth.lang']}
        </button>
      </div>

      <div style={styles.wrapper}>
        <ImigongoCard variant="dark" borderColor="var(--imigongo-gold)" padding="var(--space-xl)" style={styles.card}>
          <div style={styles.tabRow}>
            {['pin', 'otp', 'biometric'].map(tab => (
              <button
                key={tab}
                style={styles.tab(activeTab === tab)}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'pin' ? t['auth.pin'] : tab === 'otp' ? t['auth.otp'] : t['auth.biometric']}
              </button>
            ))}
          </div>

          {error && <div style={styles.errorBanner}>{error}</div>}

          <form onSubmit={handleLogin}>
            <div style={styles.formGroup}>
              <label style={styles.label}>{t['auth.nid']}</label>
              <div style={styles.inputWrapper}>
                <input
                  style={{
                    ...styles.input,
                    ...(focusedInput === 'nid' ? styles.inputFocus : {}),
                  }}
                  type="text"
                  placeholder="1 19.."
                  value={nid}
                  onChange={e => setNid(e.target.value)}
                  onFocus={() => handleInputFocus('nid')}
                  onBlur={handleInputBlur}
                  maxLength={16}
                />
              </div>
            </div>

            {activeTab === 'pin' && (
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.pin']}</label>
                <div style={styles.inputWrapper}>
                  <input
                    style={{
                      ...styles.input,
                      ...(focusedInput === 'pin' ? styles.inputFocus : {}),
                    }}
                    type="password"
                    placeholder="\u2022\u2022\u2022\u2022\u2022\u2022"
                    value={pin}
                    onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onFocus={() => handleInputFocus('pin')}
                    onBlur={handleInputBlur}
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="off"
                  />
                </div>
              </div>
            )}

            {activeTab === 'otp' && (
              <>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t['auth.phone']}</label>
                  <div style={styles.inputWrapper}>
                    <input
                      style={{
                        ...styles.input,
                        ...(focusedInput === 'phone' ? styles.inputFocus : {}),
                      }}
                      type="tel"
                      placeholder="+250 7.."
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      onFocus={() => handleInputFocus('phone')}
                      onBlur={handleInputBlur}
                    />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>{t['auth.enterOtp']}</label>
                  <div style={styles.inputWrapper}>
                    <input
                      style={{
                        ...styles.input,
                        ...(focusedInput === 'otp' ? styles.inputFocus : {}),
                      }}
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      onFocus={() => handleInputFocus('otp')}
                      onBlur={handleInputBlur}
                      maxLength={6}
                      inputMode="numeric"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'biometric' && (
              <div style={{ textAlign: 'center', padding: 'var(--space-xl) 0' }}>
                <div style={{
                  width: '100px', height: '100px',
                  borderRadius: '50%',
                  border: '3px solid var(--imigongo-gold)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto var(--space-lg)',
                  background: 'var(--imigongo-charcoal)',
                }}>
                  <span style={{ fontSize: '48px', opacity: 0.7 }}>\uD83D\uDC41\u200D\uD83D\uDDE8</span>
                </div>
                <p style={{ color: 'var(--imigongo-gray)', fontSize: '14px', margin: 0 }}>
                  {t['auth.biometric']}
                </p>
              </div>
            )}

            <button
              type="submit"
              style={{
                ...styles.loginBtn,
                ...(submitting ? { opacity: 0.7, cursor: 'not-allowed' } : {}),
              }}
              disabled={submitting}
              onMouseEnter={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red-light)'; e.target.style.transform = 'translateY(-1px)'; } }}
              onMouseLeave={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red)'; e.target.style.transform = 'translateY(0)'; } }}
            >
              {submitting ? (
                <span style={styles.inlineLoader}>
                  <span className="imigongo-spinner imigongo-spinner-sm" />
                  {t['auth.login']}...
                </span>
              ) : t['auth.login']}
            </button>
          </form>

          <div style={styles.linkRow}>
            <Link to="/register" style={styles.link}
              onMouseEnter={e => e.target.style.color = 'var(--imigongo-gold-light)'}
              onMouseLeave={e => e.target.style.color = 'var(--imigongo-gold)'}>
              {t['auth.registerLink']}
            </Link>
          </div>
        </ImigongoCard>
      </div>
    </div>
  );
}
