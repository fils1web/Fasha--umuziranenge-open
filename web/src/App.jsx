import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import PageTransition from './components/PageTransition';
import ImigongoLoader from './components/ImigongoLoader';

import Home from './screens/Home';
import ParentLogin from './screens/ParentLogin';
import ParentRegister from './screens/ParentRegister';
import ChildDashboard from './screens/ChildDashboard';
import IshuriRyanjye from './screens/IshuriRyanjye';
import NgiraInama from './screens/NgiraInama';
import Nsobanurira from './screens/Nsobanurira';
import SafeEntertainment from './screens/SafeEntertainment';
import SafeChat from './screens/SafeChat';
import RewardsScreen from './screens/RewardsScreen';

import en from './locales/en';
import kin from './locales/kin';

const ImigongoThemeContext = createContext();

export function useImigongoTheme() {
  return useContext(ImigongoThemeContext);
}

export function ImigongoThemeProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('fasha-lang') || 'kin';
  });
  const [activeChild, setActiveChild] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    localStorage.setItem('fasha-lang', language);
  }, [language]);

  const t = language === 'kin' ? kin : en;

  const value = {
    language, setLanguage,
    activeChild, setActiveChild,
    isAuthenticated, setIsAuthenticated,
    user, setUser,
    t,
    colors: {
      black: '#1A1A1A', red: '#B83A2A', redLight: '#E85D3A',
      gold: '#D4A017', goldLight: '#F0D060', cream: '#FFF8F0',
      earth: '#6B3A2A', earthLight: '#A0724A', brown: '#4A2A1A',
      charcoal: '#2D2D2D', gray: '#888888', white: '#FFFFFF',
    },
  };

  return (
    <ImigongoThemeContext.Provider value={value}>
      {children}
    </ImigongoThemeContext.Provider>
  );
}

function AppRoutes() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: 'calc(100vh - 100px)', background: 'var(--color-cream)',
      }}>
        <ImigongoLoader fullScreen={false} size="lg" text="..." />
      </div>
    );
  }

  return (
    <PageTransition>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<ParentLogin />} />
        <Route path="/register" element={<ParentRegister />} />
        <Route path="/dashboard" element={<ChildDashboard />} />
        <Route path="/learn" element={<IshuriRyanjye />} />
        <Route path="/feel" element={<NgiraInama />} />
        <Route path="/explain" element={<Nsobanurira />} />
        <Route path="/play" element={<SafeEntertainment />} />
        <Route path="/chat" element={<SafeChat />} />
        <Route path="/rewards" element={<RewardsScreen />} />
      </Routes>
    </PageTransition>
  );
}

export default function App() {
  return (
    <ImigongoThemeProvider>
      <Layout>
        <AppRoutes />
      </Layout>
    </ImigongoThemeProvider>
  );
}
