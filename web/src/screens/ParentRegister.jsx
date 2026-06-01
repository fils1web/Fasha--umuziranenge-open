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
    fontFamily: 'var(--font-primary)',
  },
  wrapper: {
    maxWidth: '520px',
    margin: '0 auto',
    padding: 'var(--space-md)',
  },
  stepsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-xl)',
    padding: 'var(--space-md) 0',
  },
  stepDiamond: (status) => ({
    width: '20px',
    height: '20px',
    transform: 'rotate(45deg)',
    background: status === 'completed' ? 'var(--imigongo-red)'
      : status === 'current' ? 'var(--imigongo-gold)'
      : 'var(--imigongo-gray-light)',
    transition: 'all var(--transition-base)',
    boxShadow: status === 'current' ? '0 0 12px rgba(212,160,23,0.5)' : 'none',
  }),
  stepConnector: (status) => ({
    width: '40px',
    height: '2px',
    background: status === 'completed' ? 'var(--imigongo-red)' : 'var(--imigongo-gray-light)',
    transition: 'background var(--transition-base)',
  }),
  stepLabel: {
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    textAlign: 'center',
    marginTop: 'var(--space-xs)',
    fontWeight: 600,
    letterSpacing: '0.5px',
  },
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
  btnPrimary: {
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
  btnSecondary: {
    width: '100%',
    padding: '14px',
    background: 'transparent',
    color: 'var(--imigongo-gold)',
    border: '2px solid var(--imigongo-gold)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-base)',
    marginTop: 'var(--space-sm)',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 'var(--space-sm)',
    margin: 'var(--space-md) 0',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    accentColor: 'var(--imigongo-gold)',
    cursor: 'pointer',
    marginTop: '2px',
    flexShrink: 0,
  },
  checkboxLabel: {
    fontSize: '13px',
    color: 'var(--imigongo-gray-light)',
    lineHeight: 1.4,
  },
  welcomeBox: {
    textAlign: 'center',
    padding: 'var(--space-xl) 0',
  },
  welcomeIcon: {
    fontSize: '64px',
    marginBottom: 'var(--space-md)',
  },
  welcomeTitle: {
    fontSize: '24px',
    fontWeight: 800,
    color: 'var(--imigongo-gold)',
    margin: '0 0 var(--space-sm)',
  },
  welcomeDesc: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: '0 0 var(--space-lg)',
    lineHeight: 1.6,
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
  linkRow: {
    textAlign: 'center',
    marginTop: 'var(--space-lg)',
  },
  link: {
    color: 'var(--imigongo-gold)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
  },
};

export default function ParentRegister() {
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [nid, setNid] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [otp, setOtp] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focusedInput, setFocusedInput] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [lang, setLang] = useState('kin');
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const getStepStatus = (s) => {
    if (s < step) return 'completed';
    if (s === step) return 'current';
    return 'upcoming';
  };

  const handleStep1 = (e) => {
    e.preventDefault();
    setError('');

    if (!nid.trim()) { setError(t['auth.error.nid']); return; }
    if (!phone.trim()) { setError(t['auth.error.phone']); return; }
    if (!pin || pin.length < 4) { setError(t['auth.error.invalid']); return; }
    if (pin !== confirmPin) { setError(t['auth.error.pinMismatch']); return; }
    if (!termsAccepted) { setError('Please accept the terms to continue.'); return; }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(2);
    }, 800);
  };

  const handleStep2 = (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length < 4) { setError(t['auth.error.otp']); return; }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(3);
    }, 800);
  };

  const handleStep3 = (e) => {
    e.preventDefault();
    if (!familyName.trim()) { setError('Please enter a family name.'); return; }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
    }, 800);
  };

  if (loading) return <ImigongoLoader />;

  const renderSteps = () => (
    <div style={styles.stepsRow}>
      {[1, 2, 3].map((s) => (
        <React.Fragment key={s}>
          <div style={{ textAlign: 'center' }}>
            <div style={styles.stepDiamond(getStepStatus(s))} />
            <div style={styles.stepLabel}>
              {s === 1 ? t['auth.register'] : s === 2 ? t['auth.verify'] : t['auth.welcome']}
            </div>
          </div>
          {s < 3 && <div style={styles.stepConnector(getStepStatus(s))} />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div style={styles.page}>
      <ImigongoHeader title={t['auth.register']} />
      <div style={styles.wrapper}>
        <ImigongoCard variant="dark" borderColor="var(--imigongo-gold)" padding="var(--space-xl)">
          {renderSteps()}

          {error && <div style={styles.errorBanner}>{error}</div>}

          {step === 1 && (
            <form onSubmit={handleStep1}>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.nid']}</label>
                <input
                  style={{ ...styles.input, ...(focusedInput === 'nid' ? styles.inputFocus : {}) }}
                  type="text" placeholder="1 19.."
                  value={nid}
                  onChange={e => setNid(e.target.value)}
                  onFocus={() => setFocusedInput('nid')}
                  onBlur={() => setFocusedInput('')}
                  maxLength={16}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.phone']}</label>
                <input
                  style={{ ...styles.input, ...(focusedInput === 'phone' ? styles.inputFocus : {}) }}
                  type="tel" placeholder="+250 7.."
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  onFocus={() => setFocusedInput('phone')}
                  onBlur={() => setFocusedInput('')}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.createPin']}</label>
                <input
                  style={{ ...styles.input, ...(focusedInput === 'pin' ? styles.inputFocus : {}) }}
                  type="password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022"
                  value={pin}
                  onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onFocus={() => setFocusedInput('pin')}
                  onBlur={() => setFocusedInput('')}
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="off"
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.confirmPin']}</label>
                <input
                  style={{ ...styles.input, ...(focusedInput === 'confirmPin' ? styles.inputFocus : {}) }}
                  type="password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022"
                  value={confirmPin}
                  onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onFocus={() => setFocusedInput('confirmPin')}
                  onBlur={() => setFocusedInput('')}
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="off"
                />
              </div>
              <div style={styles.checkboxRow}>
                <input
                  type="checkbox"
                  style={styles.checkbox}
                  checked={termsAccepted}
                  onChange={e => setTermsAccepted(e.target.checked)}
                  id="terms"
                />
                <label htmlFor="terms" style={styles.checkboxLabel}>{t['auth.terms']}</label>
              </div>
              <button type="submit" style={styles.btnPrimary}
                onMouseEnter={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red-light)'; } }}
                onMouseLeave={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red)'; } }}
                disabled={submitting}>
                {submitting ? '...' : t['auth.register']}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2}>
              <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
                <p style={{ color: 'var(--imigongo-gray)', fontSize: '14px' }}>
                  {t['auth.enterOtp']}
                </p>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>{t['auth.otp']}</label>
                <input
                  style={{ ...styles.input, textAlign: 'center', fontSize: '24px', letterSpacing: '8px', ...(focusedInput === 'otp' ? styles.inputFocus : {}) }}
                  type="text" placeholder="000000"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  onFocus={() => setFocusedInput('otp')}
                  onBlur={() => setFocusedInput('')}
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                />
              </div>
              <button type="submit" style={styles.btnPrimary}
                onMouseEnter={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red-light)'; } }}
                onMouseLeave={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red)'; } }}
                disabled={submitting}>
                {submitting ? '...' : t['auth.verify']}
              </button>
              <button type="button" style={styles.btnSecondary}
                onClick={() => { setOtp(''); }}>
                {t['auth.resend']}
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleStep3}>
              <div style={styles.welcomeBox}>
                <div style={styles.welcomeIcon}>\uD83C\uDF1F</div>
                <h2 style={styles.welcomeTitle}>{t['auth.welcome']}</h2>
                <p style={styles.welcomeDesc}>{t['auth.setupFamily']}</p>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Family Name</label>
                  <input
                    style={{ ...styles.input, ...(focusedInput === 'family' ? styles.inputFocus : {}) }}
                    type="text" placeholder="e.g., Habimana"
                    value={familyName}
                    onChange={e => setFamilyName(e.target.value)}
                    onFocus={() => setFocusedInput('family')}
                    onBlur={() => setFocusedInput('')}
                  />
                </div>
                <button type="submit" style={styles.btnPrimary}
                  onMouseEnter={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red-light)'; } }}
                  onMouseLeave={e => { if (!submitting) { e.target.style.background = 'var(--imigongo-red)'; } }}
                  disabled={submitting}>
                  {submitting ? '...' : 'Start Your Journey'}
                </button>
              </div>
            </form>
          )}

          <div style={styles.linkRow}>
            <Link to="/login" style={styles.link}
              onMouseEnter={e => e.target.style.color = 'var(--imigongo-gold-light)'}
              onMouseLeave={e => e.target.style.color = 'var(--imigongo-gold)'}>
              {t['auth.loginLink']}
            </Link>
          </div>
        </ImigongoCard>
      </div>
    </div>
  );
}
