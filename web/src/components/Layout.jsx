import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ImigongoHeaderSVG, ImigongoDiamondSVG } from './ImigongoPatterns';

const navItems = [
  { to: '/dashboard', icon: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', label: 'Muri', labelEn: 'Home' },
  { to: '/learn', icon: 'M4 6h16M4 12h16M4 18h16', label: 'Ishuri', labelEn: 'Learn' },
  { to: '/feel', icon: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z', label: 'Inama', labelEn: 'Feel' },
  { to: '/explain', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z', label: 'Sobanura', labelEn: 'Explain' },
  { to: '/play', icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Imideli', labelEn: 'Play' },
  { to: '/chat', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z', label: 'Ganira', labelEn: 'Chat' },
  { to: '/rewards', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z', label: 'Ibihembo', labelEn: 'Rewards' },
];

function NavIcon({ path }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

function DesktopSidebar({ activeRoute }) {
  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 'var(--sidebar-width)',
        height: '100vh',
        backgroundColor: 'var(--color-black)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 'var(--z-sticky)',
        overflow: 'hidden',
      }}
    >
      {/* Imigongo red border top */}
      <div style={{ height: 4, backgroundColor: 'var(--color-red)' }} />

      {/* Logo */}
      <div
        style={{
          padding: 'var(--space-lg) var(--space-md)',
          textAlign: 'center',
          borderBottom: '1px solid var(--color-charcoal)',
        }}
      >
        <ImigongoDiamondSVG size={32} />
        <h2
          style={{
            color: 'var(--color-gold)',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 700,
            marginTop: 'var(--space-sm)',
            letterSpacing: '0.5px',
            lineHeight: 1.3,
          }}
        >
          Fasha
          <br />
          Umuziranenge
        </h2>
      </div>

      {/* Navigation */}
      <nav
        style={{
          flex: 1,
          padding: 'var(--space-sm) 0',
          overflowY: 'auto',
        }}
      >
        {navItems.map((item) => {
          const isActive = activeRoute === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                padding: 'var(--space-sm) var(--space-lg)',
                color: isActive ? 'var(--color-gold)' : 'var(--color-cream)',
                backgroundColor: isActive ? 'rgba(212, 160, 23, 0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--color-gold)' : '3px solid transparent',
                textDecoration: 'none',
                fontSize: 'var(--font-size-sm)',
                fontWeight: isActive ? 600 : 400,
                transition: 'all var(--transition-fast)',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'rgba(184, 58, 42, 0.15)';
                  e.currentTarget.style.color = 'var(--color-red-light)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-cream)';
                }
              }}
            >
              <NavIcon path={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout button */}
      <div
        style={{
          padding: 'var(--space-md)',
          borderTop: '1px solid var(--color-charcoal)',
        }}
      >
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            width: '100%',
            padding: 'var(--space-sm) var(--space-md)',
            color: 'var(--color-gray)',
            backgroundColor: 'transparent',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--font-size-sm)',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(184, 58, 42, 0.15)';
            e.currentTarget.style.color = 'var(--color-red)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--color-gray)';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sohoka</span>
        </button>
        {/* Bottom Imigongo pattern */}
        <div
          style={{
            marginTop: 'var(--space-sm)',
            height: 4,
            background: 'repeating-linear-gradient(90deg, var(--color-red) 0px, var(--color-red) 8px, transparent 8px, transparent 16px)',
          }}
        />
      </div>
    </aside>
  );
}

function TabletSidebar({ activeRoute, isOpen, onToggle }) {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onToggle}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 'var(--z-overlay)',
          }}
        />
      )}
      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 'var(--sidebar-width)',
          height: '100vh',
          backgroundColor: 'var(--color-black)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 'calc(var(--z-overlay) + 1)',
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform var(--transition-normal)',
          overflow: 'hidden',
        }}
      >
        <div style={{ height: 4, backgroundColor: 'var(--color-red)' }} />
        <div style={{ padding: 'var(--space-lg) var(--space-md)', textAlign: 'center', borderBottom: '1px solid var(--color-charcoal)' }}>
          <ImigongoDiamondSVG size={28} />
          <h2 style={{ color: 'var(--color-gold)', fontSize: 'var(--font-size-sm)', fontWeight: 700, marginTop: 'var(--space-sm)' }}>Fasha Umuziranenge</h2>
        </div>
        <nav style={{ flex: 1, padding: 'var(--space-sm) 0', overflowY: 'auto' }}>
          {navItems.map((item) => {
            const isActive = activeRoute === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onToggle}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-md)',
                  padding: 'var(--space-sm) var(--space-lg)',
                  color: isActive ? 'var(--color-gold)' : 'var(--color-cream)',
                  backgroundColor: isActive ? 'rgba(212, 160, 23, 0.1)' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--color-gold)' : '3px solid transparent',
                  textDecoration: 'none',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: isActive ? 600 : 400,
                  transition: 'all var(--transition-fast)',
                }}
              >
                <NavIcon path={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div style={{ padding: 'var(--space-md)', borderTop: '1px solid var(--color-charcoal)' }}>
          <button
            style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', width: '100%',
              padding: 'var(--space-sm) var(--space-md)', color: 'var(--color-gray)',
              backgroundColor: 'transparent', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-sm)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Sohoka</span>
          </button>
        </div>
      </aside>
    </>
  );
}

function MobileTabBar({ activeRoute }) {
  const homeItem = navItems[0];
  const middleItems = navItems.slice(1, 6);
  const lastItem = navItems[6];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--tab-bar-height)',
        backgroundColor: 'var(--color-black)',
        borderTop: '3px solid var(--color-red)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 'var(--z-sticky)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {[homeItem, ...middleItems, lastItem].map((item) => {
        const isActive = activeRoute === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              padding: 'var(--space-xs) var(--space-sm)',
              color: isActive ? 'var(--color-gold)' : 'var(--color-gray)',
              textDecoration: 'none',
              fontSize: 'var(--font-size-xs)',
              fontWeight: isActive ? 600 : 400,
              transition: 'color var(--transition-fast)',
              minWidth: 0,
              flex: 1,
            }}
          >
            <NavIcon path={item.icon} />
            <span style={{ fontSize: 10, lineHeight: 1 }}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Layout({ children, activeRoute }) {
  const location = useLocation();
  const currentRoute = activeRoute || location.pathname;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewport, setViewport] = useState('desktop');

  const checkViewport = useCallback(() => {
    const w = window.innerWidth;
    if (w < 768) setViewport('mobile');
    else if (w < 1025) setViewport('tablet');
    else setViewport('desktop');
  }, []);

  useEffect(() => {
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, [checkViewport]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';
  const isDesktop = viewport === 'desktop';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-cream)',
      }}
    >
      {/* Header */}
      <div
        style={{
          height: isMobile ? 'var(--mobile-header-height)' : 'var(--desktop-header-height)',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        {isDesktop || isTablet ? (
          <>
            <ImigongoHeaderSVG />
            {isTablet && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: 'var(--space-md)',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-gold)',
                  padding: 'var(--space-sm)',
                  zIndex: 10,
                }}
                aria-label="Toggle sidebar"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            )}
          </>
        ) : (
          <div
            style={{
              height: '100%',
              backgroundColor: 'var(--color-black)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '3px solid var(--color-red)',
              position: 'relative',
            }}
          >
            {/* Small gold dots for mobile header */}
            <div
              style={{
                position: 'absolute',
                bottom: 4,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-gold)',
                  }}
                />
              ))}
            </div>
            <h1
              style={{
                color: 'var(--color-gold)',
                fontSize: 'var(--font-size-base)',
                fontWeight: 700,
                letterSpacing: '0.5px',
              }}
            >
              Fasha Umuziranenge
            </h1>
          </div>
        )}
      </div>

      {/* Body */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          position: 'relative',
        }}
      >
        {/* Sidebar for desktop */}
        {isDesktop && <DesktopSidebar activeRoute={currentRoute} />}

        {/* Sidebar for tablet */}
        {isTablet && (
          <TabletSidebar
            activeRoute={currentRoute}
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {/* Main content */}
        <main
          className="main-content"
          style={{
            flex: 1,
            marginLeft: isDesktop ? 'var(--sidebar-width)' : 0,
            padding: isMobile ? 'var(--space-md)' : 'var(--space-xl)',
            paddingBottom: isMobile
              ? 'calc(var(--tab-bar-height) + var(--space-md))'
              : 'var(--space-xl)',
            minHeight: 'calc(100vh - var(--desktop-header-height))',
            width: '100%',
            maxWidth: 'var(--max-width)',
            marginRight: isDesktop ? 'auto' : 0,
          }}
        >
          {children}
        </main>
      </div>

      {/* Mobile tab bar */}
      {isMobile && <MobileTabBar activeRoute={currentRoute} />}
    </div>
  );
}
