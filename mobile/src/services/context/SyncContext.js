import React, { createContext, useState, useEffect, useCallback } from 'react';
import { onSyncChange, getSyncStatus, performSync } from '../sync';

export const SyncContext = createContext({
  isSyncing: false,
  lastSync: null,
  pendingItems: 0,
  offline: false,
  triggerSync: async () => {},
});

export function SyncProvider({ children }) {
  const [syncState, setSyncState] = useState({
    isSyncing: false,
    lastSync: null,
    pendingItems: 0,
    offline: false,
  });

  useEffect(() => {
    const unsubscribe = onSyncChange(state => {
      setSyncState(prev => ({
        ...prev,
        ...state,
      }));
    });
    const status = getSyncStatus();
    setSyncState(prev => ({
      ...prev,
      isSyncing: status.isSyncing,
      lastSync: status.lastSync,
      pendingItems: status.pendingItems,
    }));
    return unsubscribe;
  }, []);

  const triggerSync = useCallback(async () => {
    await performSync();
  }, []);

  return (
    <SyncContext.Provider value={{ ...syncState, triggerSync }}>
      {children}
    </SyncContext.Provider>
  );
}
