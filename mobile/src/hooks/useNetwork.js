import { useState, useEffect } from 'react';

export function useNetwork() {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionType, setConnectionType] = useState('unknown');

  useEffect(() => {
    let mounted = true;
    async function checkConnection() {
      try {
        const NetInfo = require('@react-native-community/netinfo').default;
        const state = await NetInfo.fetch();
        if (mounted) {
          setIsConnected(state.isConnected);
          setConnectionType(state.type);
        }
        const unsubscribe = NetInfo.addEventListener(netState => {
          if (mounted) {
            setIsConnected(netState.isConnected);
            setConnectionType(netState.type);
          }
        });
        return unsubscribe;
      } catch (e) {
        if (mounted) {
          setIsConnected(true);
          setConnectionType('unknown');
        }
      }
    }
    const cleanupPromise = checkConnection();
    return () => {
      mounted = false;
      cleanupPromise.then(cleanup => {
        if (typeof cleanup === 'function') cleanup();
      });
    };
  }, []);

  return { isConnected, connectionType, isWifi: connectionType === 'wifi' };
}
