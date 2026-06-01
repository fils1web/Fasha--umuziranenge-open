import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageTransition({ children, duration = 400 }) {
  const location = useLocation();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitionStage, setTransitionStage] = useState('page-enter');

  useEffect(() => {
    setTransitionStage('page-exit');
    const timeout = setTimeout(() => {
      setDisplayChildren(children);
      setTransitionStage('page-enter');
    }, duration / 2);

    return () => clearTimeout(timeout);
  }, [location.pathname]);

  useEffect(() => {
    setDisplayChildren(children);
  }, [children]);

  return (
    <div
      style={{
        animation: `${transitionStage} ${duration}ms ease forwards`,
        width: '100%',
      }}
    >
      {displayChildren}
    </div>
  );
}
