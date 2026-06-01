import React, { createContext, useContext, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';

const ImigongoThemeContext = createContext();

export function useImigongoTheme() {
  return useContext(ImigongoThemeContext);
}

export function ImigongoThemeProvider({ children }) {
  const [language, setLanguage] = useState('kin');
  const [dyslexicFont, setDyslexicFont] = useState(false);

  const value = {
    language,
    setLanguage,
    dyslexicFont,
    setDyslexicFont,
    colors: {
      black: '#1A1A1A',
      red: '#B83A2A',
      redLight: '#E85D3A',
      redDark: '#8B1A1A',
      white: '#FFFFFF',
      cream: '#FFF8F0',
      gold: '#D4A017',
      goldLight: '#F0D060',
      earth: '#6B3A2A',
      earthLight: '#A0724A',
      brown: '#4A2A1A',
      charcoal: '#2D2D2D',
      gray: '#888888',
      grayLight: '#D0C8C0',
      grayBg: '#F5F0EB',
    },
  };

  return (
    <ImigongoThemeContext.Provider value={value}>
      <div className={dyslexicFont ? 'dyslexic-font' : ''}>
        {children}
      </div>
    </ImigongoThemeContext.Provider>
  );
}

function PageTransition({ children }) {
  return (
    <div className="page-enter">
      {children}
    </div>
  );
}

function ImigongoHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="imigongo-header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <span className="logo-icon">🏠</span>
          <span className="logo-text">Fasha Umuziranenge</span>
        </Link>
        <button
          className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
          <span className={`hamburger-line ${menuOpen ? 'open' : ''}`} />
        </button>
        <nav className={`header-nav ${menuOpen ? 'nav-open' : ''}`}>
          <Link to="/login" className="nav-link">Login</Link>
          <Link to="/register" className="nav-link">Register</Link>
        </nav>
      </div>
      <div className="header-zigzag" />
    </header>
  );
}

function Sidebar() {
  const location = useLocation();

  const links = [
    { to: '/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/learn', icon: '📚', label: 'Learn' },
    { to: '/feel', icon: '❤️', label: 'Feel' },
    { to: '/explain', icon: '💡', label: 'Explain' },
    { to: '/play', icon: '🎮', label: 'Play' },
    { to: '/chat', icon: '💬', label: 'Chat' },
    { to: '/rewards', icon: '🏆', label: 'Rewards' },
  ];

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`sidebar-link ${location.pathname === link.to ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span className="sidebar-label">{link.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-triangles" />
    </aside>
  );
}

function HomePage() {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-pattern" />
        <h1 className="hero-title">Fasha Umuziranenge</h1>
        <p className="hero-subtitle">Grow, Learn, Thrive — The Rwandan Way</p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary">Gutangira</Link>
          <Link to="/login" className="btn btn-secondary">Injira</Link>
        </div>
      </section>
      <section className="features-section">
        <div className="feature-card">
          <div className="feature-icon">📚</div>
          <h3>Learn</h3>
          <p>Interactive lessons in Kinyarwanda</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">❤️</div>
          <h3>Feel</h3>
          <p>Express your emotions safely</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">💡</div>
          <h3>Explain</h3>
          <p>Get AI-powered explanations</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🎮</div>
          <h3>Play</h3>
          <p>Learn through Imigongo games</p>
        </div>
      </section>
      <div className="home-zigzag-decoration" />
    </div>
  );
}

function LoginPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-pattern" />
        <h2>Injira</h2>
        <form className="auth-form">
          <div className="form-group">
            <label>NID (National ID)</label>
            <input type="text" placeholder="1 19.." className="form-input" />
          </div>
          <div className="form-group">
            <label>PIN</label>
            <input type="password" placeholder="••••••" className="form-input" />
          </div>
          <button type="submit" className="btn btn-primary btn-full">Injira</button>
        </form>
        <p className="auth-alt">
          Nta konte ufite? <Link to="/register">Iyandikishe</Link>
        </p>
      </div>
    </div>
  );
}

function RegisterPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-pattern" />
        <h2>Iyandikishe</h2>
        <form className="auth-form">
          <div className="form-group">
            <label>NID (National ID)</label>
            <input type="text" placeholder="1 19.." className="form-input" />
          </div>
          <div className="form-group">
            <label>Create PIN</label>
            <input type="password" placeholder="••••••" className="form-input" />
          </div>
          <div className="form-group">
            <label>Confirm PIN</label>
            <input type="password" placeholder="••••••" className="form-input" />
          </div>
          <button type="submit" className="btn btn-primary btn-full">Iyandikishe</button>
        </form>
        <p className="auth-alt">
          Ufite konte? <Link to="/login">Injira</Link>
        </p>
      </div>
    </div>
  );
}

function DashboardPage() {
  return (
    <div className="page-content">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">85%</span>
          <span className="stat-label">Ikigero</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">12</span>
          <span className="stat-label">Ibihembo</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">7</span>
          <span className="stat-label">Iminsi</span>
        </div>
      </div>
    </div>
  );
}

function LearnPage() {
  return (
    <div className="page-content">
      <h1>Ishuri</h1>
      <div className="learn-grid">
        {['Mathematics', 'Science', 'Kinyarwanda', 'English', 'Social Studies', 'Art'].map((subject) => (
          <div key={subject} className="subject-card">
            <h3>{subject}</h3>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.floor(Math.random() * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeelPage() {
  return (
    <div className="page-content">
      <h1>Inama</h1>
      <div className="feel-grid">
        {['Happy', 'Sad', 'Angry', 'Scared', 'Loved', 'Confused'].map((feeling) => (
          <button key={feeling} className="feel-btn">
            <span className="feel-emoji">
              {feeling === 'Happy' && '😊'}
              {feeling === 'Sad' && '😢'}
              {feeling === 'Angry' && '😠'}
              {feeling === 'Scared' && '😨'}
              {feeling === 'Loved' && '🥰'}
              {feeling === 'Confused' && '😕'}
            </span>
            <span className="feel-label">{feeling}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ExplainPage() {
  return (
    <div className="page-content">
      <h1>Sobanura</h1>
      <div className="explain-input-wrapper">
        <textarea
          className="explain-input"
          placeholder="Andika ikibazo cyawe hano..."
          rows={5}
        />
        <button className="btn btn-primary">Sobanura</button>
      </div>
    </div>
  );
}

function PlayPage() {
  return (
    <div className="page-content">
      <h1>Imideli</h1>
      <div className="play-grid">
        {['Match Shapes', 'Color Sort', 'Pattern Memory', 'Count Stars'].map((game) => (
          <div key={game} className="game-card">
            <h3>{game}</h3>
            <button className="btn btn-secondary">Play</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatPage() {
  return (
    <div className="page-content">
      <h1>Ganira</h1>
      <div className="chat-container">
        <div className="chat-messages">
          <div className="message bot">
            <p>Muraho! Nkubwira iki?</p>
          </div>
        </div>
        <div className="chat-input-wrapper">
          <input type="text" className="chat-input" placeholder="Andika ubutumwa..." />
          <button className="btn btn-primary chat-send">Ohereza</button>
        </div>
      </div>
    </div>
  );
}

function RewardsPage() {
  return (
    <div className="page-content">
      <h1>Ibihembo</h1>
      <div className="rewards-grid">
        {[1, 2, 3, 4, 5].map((reward) => (
          <div key={reward} className="reward-card">
            <span className="reward-icon">🏆</span>
            <span className="reward-name">Ibihembo {reward}</span>
            <span className="reward-points">{reward * 100} pts</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ImigongoThemeProvider>
      <div className="app-layout">
        <ImigongoHeader />
        <div className="app-body">
          <Sidebar />
          <main className="main-content">
            <PageTransition>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/learn" element={<LearnPage />} />
                <Route path="/feel" element={<FeelPage />} />
                <Route path="/explain" element={<ExplainPage />} />
                <Route path="/play" element={<PlayPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/rewards" element={<RewardsPage />} />
              </Routes>
            </PageTransition>
          </main>
        </div>
      </div>
    </ImigongoThemeProvider>
  );
}
