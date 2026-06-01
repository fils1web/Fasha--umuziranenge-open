import React, { useState, useEffect, useRef } from 'react';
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
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    maxWidth: 'var(--max-width)',
    margin: '0 auto',
    padding: 'var(--space-md)',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    boxSizing: 'border-box',
  },
  safetyBanner: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--imigongo-red)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--imigongo-cream)',
    fontSize: '12px',
    fontWeight: 500,
    marginBottom: 'var(--space-md)',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  greeting: {
    fontSize: 'clamp(18px, 3vw, 24px)',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    marginBottom: 'var(--space-lg)',
    textAlign: 'center',
  },
  feelingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
  },
  feelingBtn: (selected) => ({
    padding: 'var(--space-md) var(--space-sm)',
    borderRadius: 'var(--radius-md)',
    border: '2px solid ' + (selected ? 'var(--imigongo-gold)' : 'var(--imigongo-charcoal)'),
    background: selected ? 'rgba(212,160,23,0.1)' : 'var(--imigongo-charcoal)',
    color: selected ? 'var(--imigongo-gold)' : 'var(--imigongo-cream)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    transition: 'all var(--transition-base)',
    textAlign: 'center',
  }),
  feelingEmoji: {
    fontSize: '28px',
    display: 'block',
    marginBottom: '4px',
  },
  chatArea: {
    flex: 1,
    overflowY: 'auto',
    padding: 'var(--space-md) 0',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
    maxHeight: '400px',
  },
  msgSent: {
    alignSelf: 'flex-end',
    maxWidth: '75%',
    padding: '12px 16px',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-cream)',
    borderRadius: '16px 16px 4px 16px',
    fontSize: '14px',
    lineHeight: 1.5,
  },
  msgReceived: {
    alignSelf: 'flex-start',
    maxWidth: '75%',
    padding: '12px 16px',
    background: 'var(--imigongo-cream)',
    color: 'var(--imigongo-black)',
    border: '2px solid var(--imigongo-red)',
    borderRadius: '16px 16px 16px 4px',
    fontSize: '14px',
    lineHeight: 1.5,
  },
  inputRow: {
    display: 'flex',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md) 0',
    borderTop: '1px solid var(--imigongo-charcoal)',
    marginTop: 'auto',
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: 'var(--radius-full)',
    border: '2px solid var(--imigongo-charcoal)',
    background: 'var(--imigongo-charcoal)',
    color: 'var(--imigongo-cream)',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color var(--transition-base)',
  },
  sendBtn: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    border: 'none',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-gold)',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background var(--transition-base)',
    flexShrink: 0,
  },
  strategyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
  },
  strategyCard: {
    padding: 'var(--space-md) var(--space-sm)',
    textAlign: 'center',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--imigongo-cream)',
    lineHeight: 1.4,
    cursor: 'pointer',
  },
  counselorBadge: (status) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: '4px 12px',
    borderRadius: 'var(--radius-full)',
    fontSize: '11px',
    fontWeight: 600,
    background: status === 'online' ? 'rgba(76,175,80,0.15)' : 'var(--imigongo-charcoal)',
    color: status === 'online' ? '#4CAF50' : 'var(--imigongo-gray)',
    border: '1px solid ' + (status === 'online' ? '#4CAF50' : 'transparent'),
    marginBottom: 'var(--space-md)',
  }),
  disclaimer: {
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 'var(--space-sm)',
    opacity: 0.7,
  },
};

const feelings = [
  { emoji: '\uD83D\uDE0A', label: 'Happy' },
  { emoji: '\uD83D\uDE22', label: 'Sad' },
  { emoji: '\uD83D\uDE21', label: 'Angry' },
  { emoji: '\uD83D\uDE28', label: 'Scared' },
  { emoji: '\uD83D\uDE0C', label: 'Calm' },
  { emoji: '\uD83D\uDE15', label: 'Confused' },
  { emoji: '\uD83D\uDE30', label: 'Anxious' },
  { emoji: '\uD83E\uDD70', label: 'Loved' },
  { emoji: '\uD83D\uDE13', label: 'Tired' },
];

const strategies = [
  { icon: '\uD83C\uDF2C\uFE0F', key: 'deepBreath' },
  { icon: '\uD83D\uDD22', key: 'count' },
  { icon: '\uD83C\uDFA8', key: 'draw' },
  { icon: '\uD83D\uDCAC', key: 'talk' },
  { icon: '\uD83D\uDCDD', key: 'write' },
];

const botResponses = {
  Happy: "That's wonderful! What made you happy today?",
  Sad: "I hear you. It's okay to feel sad sometimes. Would you like to talk about it?",
  Angry: "I understand you're angry. Take a deep breath with me. What happened?",
  Scared: "You're safe here. Can you tell me what's scaring you?",
  Calm: "That's a good place to be. What's helping you feel calm?",
  Confused: "It's okay to feel confused. Let's work through it together.",
  Anxious: "I hear that you're feeling anxious. Let's take a deep breath together.",
  Loved: "That's beautiful! Feeling loved is so important. Who makes you feel this way?",
  Tired: "Rest is important. Make sure you take care of yourself.",
};

export default function NgiraInama() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [selectedFeeling, setSelectedFeeling] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [counselorStatus, setCounselorStatus] = useState('online');
  const [safetyActive, setSafetyActive] = useState(false);
  const [ageTier] = useState('7-10');
  const chatRef = useRef(null);
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const handleFeelingSelect = (feeling) => {
    setSelectedFeeling(feeling);
    const userMsg = `I feel ${feeling.label}`;
    const response = botResponses[feeling.label] || "Tell me more about how you're feeling.";

    setMessages(prev => [
      ...prev,
      { id: Date.now(), text: userMsg, sender: 'user' },
      { id: Date.now() + 1, text: response, sender: 'bot' },
    ]);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    setMessages(prev => [...prev, { id: Date.now(), text: inputText, sender: 'user' }]);
    setInputText('');

    setTimeout(() => {
      const autoResponses = [
        "Thank you for sharing that with me.",
        "I'm here to listen. Tell me more.",
        "That's really important. How does that make you feel?",
        "I appreciate you trusting me with this.",
        "Let's think about this together. What do you think would help?",
      ];
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: autoResponses[Math.floor(Math.random() * autoResponses.length)],
        sender: 'bot',
      }]);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleStrategyClick = (strategyKey) => {
    const strategyMessages = {
      deepBreath: "Let's breathe together. Breathe in... and out...",
      count: "Let's count together. 1... 2... 3... 4... 5...",
      draw: "Drawing can help express feelings. Try sketching what you feel.",
      talk: "Talking to someone you trust can really help.",
      write: "Writing in a journal is a great way to understand your feelings.",
    };
    setMessages(prev => [
      ...prev,
      { id: Date.now(), text: `Try: ${strategyKey}`, sender: 'user' },
      { id: Date.now() + 1, text: strategyMessages[strategyKey] || "That's a great strategy!", sender: 'bot' },
    ]);
  };

  if (loading) return <ImigongoLoader text="Ngira Inama" />;

  const getAgeTone = () => {
    switch (ageTier) {
      case '3-6': return 'Playful tone with simple words';
      case '7-10': return 'Warm and encouraging';
      case '11-13': return 'Peer-like and relatable';
      case '14-17': return 'Autonomy-respecting and mature';
      default: return 'Warm and supportive';
    }
  };

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title="Ngira Inama" subtitle="Ndi hano ngo nkumve" />

      <div style={styles.content}>
        {safetyActive && (
          <div style={styles.safetyBanner}>
            {'\u26A0\uFE0F'} {t['ngira.safety']}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={styles.counselorBadge(counselorStatus)}>
            <span style={{
              width: '8px', height: '8px',
              borderRadius: '50%',
              background: counselorStatus === 'online' ? '#4CAF50' : 'var(--imigongo-gray)',
              display: 'inline-block',
            }} />
            {counselorStatus === 'online' ? t['ngira.counselor'] : t['ngira.counselor.offline']}
          </div>
        </div>

        <p style={styles.greeting}>{t['ngira.feel']}</p>

        <div style={styles.feelingGrid}>
          {feelings.map((f) => (
            <button
              key={f.label}
              style={styles.feelingBtn(selectedFeeling?.label === f.label)}
              onClick={() => handleFeelingSelect(f)}
            >
              <span style={styles.feelingEmoji}>{f.emoji}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>

        {messages.length > 0 && (
          <>
            <ImigongoDivider variant="zigzag" />

            <div ref={chatRef} style={styles.chatArea}>
              {messages.map((msg) => (
                <div key={msg.id} style={msg.sender === 'user' ? styles.msgSent : styles.msgReceived}>
                  {msg.text}
                </div>
              ))}
            </div>
          </>
        )}

        <div style={styles.strategyGrid}>
          {strategies.map((s) => (
            <ImigongoCard
              key={s.key}
              variant="earth"
              borderColor="var(--imigongo-earth-light)"
              padding="var(--space-md) var(--space-sm)"
              onClick={() => handleStrategyClick(s.key)}
              style={styles.strategyCard}
            >
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>{s.icon}</div>
              <div>{t[`ngira.${s.key}`]}</div>
            </ImigongoCard>
          ))}
        </div>

        <div style={styles.inputRow}>
          <input
            style={styles.input}
            type="text"
            placeholder={t['ngira.type']}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            style={styles.sendBtn}
            onClick={handleSend}
            onMouseEnter={e => e.target.style.background = 'var(--imigongo-red-light)'}
            onMouseLeave={e => e.target.style.background = 'var(--imigongo-red)'}
          >
            {'\u27A4'}
          </button>
        </div>

        <div style={styles.disclaimer}>
          {t['ngira.disclaimer']} {'\u2022'} {getAgeTone()}
        </div>
      </div>
    </div>
  );
}
