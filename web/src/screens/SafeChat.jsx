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
    height: '100vh',
  },
  layout: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    maxWidth: 'var(--max-width)',
    margin: '0 auto',
    width: '100%',
  },
  convList: {
    width: '280px',
    borderRight: '1px solid var(--imigongo-charcoal)',
    overflowY: 'auto',
    flexShrink: 0,
    display: 'none',
  },
  convItem: (active) => ({
    padding: 'var(--space-md)',
    borderBottom: '1px solid var(--imigongo-charcoal)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    transition: 'background var(--transition-base)',
    background: active ? 'var(--imigongo-charcoal)' : 'transparent',
  }),
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'var(--imigongo-earth)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--imigongo-gold)',
    flexShrink: 0,
  },
  convName: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--imigongo-gold)',
  },
  convStatus: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    display: 'inline-block',
    marginLeft: 'auto',
  },
  chatMain: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  chatHeader: {
    padding: 'var(--space-sm) var(--space-md)',
    borderBottom: '1px solid var(--imigongo-charcoal)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'var(--imigongo-charcoal)',
  },
  timeRemaining: {
    padding: '4px 12px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--imigongo-black)',
    color: 'var(--imigongo-gold)',
    fontSize: '11px',
    fontWeight: 600,
    border: '1px solid var(--imigongo-gold)',
  },
  noImageNotice: {
    padding: '4px 12px',
    background: 'var(--imigongo-earth)',
    color: 'var(--imigongo-cream)',
    fontSize: '11px',
    borderRadius: 'var(--radius-full)',
    fontWeight: 500,
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: 'var(--space-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
  },
  msgBubble: (sent) => ({
    maxWidth: '70%',
    padding: '10px 14px',
    borderRadius: sent ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
    background: sent ? 'var(--imigongo-red)' : 'var(--imigongo-cream)',
    color: sent ? 'var(--imigongo-cream)' : 'var(--imigongo-black)',
    fontSize: '14px',
    lineHeight: 1.4,
    alignSelf: sent ? 'flex-end' : 'flex-start',
    position: 'relative',
    wordBreak: 'break-word',
  }),
  msgNickname: {
    fontSize: '10px',
    color: 'var(--imigongo-gold)',
    fontWeight: 700,
    marginBottom: '2px',
  },
  reportBtn: {
    position: 'absolute',
    bottom: '-16px',
    right: sent ? '0' : 'auto',
    left: sent ? 'auto' : '0',
    padding: '2px 6px',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-cream)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    fontSize: '9px',
    cursor: 'pointer',
    opacity: 0,
    transition: 'opacity var(--transition-fast)',
    fontWeight: 600,
  },
  inputBar: {
    padding: 'var(--space-sm) var(--space-md)',
    borderTop: '1px solid var(--imigongo-charcoal)',
    background: 'var(--imigongo-charcoal)',
    display: 'flex',
    gap: 'var(--space-sm)',
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: 'var(--radius-full)',
    border: '2px solid var(--imigongo-charcoal)',
    background: 'var(--imigongo-black)',
    color: 'var(--imigongo-cream)',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color var(--transition-base)',
  },
  sendBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    background: 'var(--imigongo-red)',
    color: 'var(--imigongo-gold)',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background var(--transition-base)',
    flexShrink: 0,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    padding: 'var(--space-2xl)',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: 'var(--space-md)',
    opacity: 0.4,
  },
  emptyText: {
    fontSize: '14px',
    color: 'var(--imigongo-gray)',
    margin: 0,
  },
  ageGateInfo: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'rgba(212,160,23,0.08)',
    borderTop: '1px solid var(--imigongo-charcoal)',
    fontSize: '11px',
    color: 'var(--imigongo-gray)',
    textAlign: 'center',
  },
};

const conversations = [
  { id: 1, name: 'Mugisha', avatar: 'M', online: true },
  { id: 2, name: 'Keza', avatar: 'K', online: true },
  { id: 3, name: 'Cyiza', avatar: 'C', online: false },
  { id: 4, name: 'Ishimwe', avatar: 'I', online: true },
];

const sampleMessages = {
  1: [
    { id: 1, text: 'Muraho! Numeze nte?', sent: false, time: '10:30' },
    { id: 2, text: 'Ni meza! Wowe umeze ute?', sent: true, time: '10:31' },
    { id: 3, text: 'Ndemeza neza. Wakozwe iki?', sent: false, time: '10:32' },
    { id: 4, text: 'Narikora imibare yawe.', sent: true, time: '10:33' },
  ],
  2: [
    { id: 1, text: 'Muraho Keza!', sent: true, time: '09:00' },
    { id: 2, text: 'Muraho! Umeze ute?', sent: false, time: '09:01' },
  ],
  3: [],
  4: [
    { id: 1, text: 'Ikipe yacu yatsinze!', sent: true, time: '11:00' },
    { id: 2, text: 'Yego! Twakunze.', sent: false, time: '11:01' },
    { id: 3, text: 'Ejo tuzakina nanone.', sent: false, time: '11:02' },
  ],
};

export default function SafeChat() {
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('kin');
  const [activeConv, setActiveConv] = useState(1);
  const [messages, setMessages] = useState({});
  const [inputText, setInputText] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(15);
  const [reportedMessages, setReportedMessages] = useState(new Set());
  const [convListOpen, setConvListOpen] = useState(false);
  const chatEndRef = useRef(null);
  const t = lang === 'en' ? en : kin;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setMessages(JSON.parse(JSON.stringify(sampleMessages)));
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeConv]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) return 15;
        return prev - 1;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = () => {
    if (!inputText.trim()) return;

    const newMsg = {
      id: Date.now(),
      text: inputText,
      sent: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => ({
      ...prev,
      [activeConv]: [...(prev[activeConv] || []), newMsg],
    }));
    setInputText('');

    setTimeout(() => {
      const autoReplies = [
        'Nice! Ubwo niba ari ukuvuga ndemeza neza!',
        'Yego! Niyo yo!',
        'Nzakubwira ejo. Ubu ndimo gukora.',
        'Murakoze kubwira!',
      ];
      const reply = {
        id: Date.now() + 1,
        text: autoReplies[Math.floor(Math.random() * autoReplies.length)],
        sent: false,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => ({
        ...prev,
        [activeConv]: [...(prev[activeConv] || []), reply],
      }));
    }, 1500);
  };

  const handleReport = (msgId) => {
    setReportedMessages(prev => new Set([...prev, msgId]));
    setTimeout(() => {
      setReportedMessages(prev => {
        const next = new Set(prev);
        next.delete(msgId);
        return next;
      });
    }, 3000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeConvData = conversations.find(c => c.id === activeConv);
  const activeMessages = messages[activeConv] || [];

  if (loading) return <ImigongoLoader text={t['chat.title']} />;

  return (
    <div style={styles.page} className="page-enter">
      <ImigongoHeader title={t['chat.title']} pattern={false} subtitle={`${t['chat.online']}: ${conversations.filter(c => c.online).length}`} />

      <div style={styles.layout}>
        <div style={{ ...styles.convList, display: 'block' }}>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              style={styles.convItem(activeConv === conv.id)}
              onClick={() => setActiveConv(conv.id)}
              onMouseEnter={e => { if (activeConv !== conv.id) e.currentTarget.style.background = 'var(--imigongo-charcoal)'; }}
              onMouseLeave={e => { if (activeConv !== conv.id) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={styles.avatar}>{conv.avatar}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={styles.convName}>{conv.name}</div>
              </div>
              <div style={{ ...styles.convStatus, background: conv.online ? '#4CAF50' : 'var(--imigongo-gray)' }} />
            </div>
          ))}
        </div>

        <div style={styles.chatMain}>
          {activeConvData && (
            <div style={styles.chatHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                <div style={styles.avatar}>{activeConvData.avatar}</div>
                <div>
                  <div style={styles.convName}>{activeConvData.name}</div>
                  <div style={{ fontSize: '11px', color: activeConvData.online ? '#4CAF50' : 'var(--imigongo-gray)' }}>
                    {activeConvData.online ? t['chat.online'] : t['chat.offline']}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                <span style={styles.noImageNotice}>{'\uD83D\uDCF7'} {t['chat.noImages']}</span>
                <span style={styles.timeRemaining}>
                  {t['chat.timeRemaining']}: {timeRemaining}{t['rewards.minutes']}
                </span>
              </div>
            </div>
          )}

          {activeMessages.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>{'\uD83D\uDCAC'}</span>
              <p style={styles.emptyText}>{t['chat.empty']}</p>
            </div>
          ) : (
            <div style={styles.messagesArea}
              onMouseEnter={() => {
                document.querySelectorAll('[data-report-btn]').forEach(el => { el.style.opacity = '1'; });
              }}
              onMouseLeave={() => {
                document.querySelectorAll('[data-report-btn]').forEach(el => { el.style.opacity = '0'; });
              }}
            >
              {activeMessages.map((msg) => (
                <div
                  key={msg.id}
                  style={styles.msgBubble(msg.sent)}
                  onMouseEnter={e => {
                    const btn = e.currentTarget.querySelector('[data-report-btn]');
                    if (btn) btn.style.opacity = '1';
                  }}
                  onMouseLeave={e => {
                    const btn = e.currentTarget.querySelector('[data-report-btn]');
                    if (btn) btn.style.opacity = '0';
                  }}
                >
                  {!msg.sent && <div style={styles.msgNickname}>{activeConvData?.name}</div>}
                  <div>{msg.text}</div>
                  {reportedMessages.has(msg.id) && (
                    <div style={{ fontSize: '10px', color: msg.sent ? 'rgba(255,255,255,0.6)' : 'var(--imigongo-red)', marginTop: '2px' }}>
                      {t['chat.reported']}
                    </div>
                  )}
                  <button
                    data-report-btn
                    style={styles.reportBtn}
                    onClick={() => handleReport(msg.id)}
                  >
                    {t['chat.report']}
                  </button>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}

          <div style={styles.inputBar}>
            <input
              style={styles.chatInput}
              type="text"
              placeholder={t['chat.type']}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={500}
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

          <div style={styles.ageGateInfo}>
            {t['chat.ageInfo']} {'\u2022'} {t['chat.noImages']}
          </div>
        </div>
      </div>
    </div>
  );
}
