import api from './api';
import { logEvent } from './progress';
import { getAuthToken, getActiveChildId } from '../utils/security';
import { SYNC_WIFI_ONLY, SYNC_CHARGING_ONLY } from '../utils/constants';

let isSyncing = false;
let lastSyncTime = null;
let pendingItems = [];
let syncListeners = [];

export function onSyncChange(listener) {
  syncListeners.push(listener);
  return () => {
    syncListeners = syncListeners.filter(l => l !== listener);
  };
}

function notifyListeners(state) {
  syncListeners.forEach(l => {
    try {
      l(state);
    } catch (e) {
      console.error('Sync listener error:', e);
    }
  });
}

export function getSyncStatus() {
  return {
    isSyncing,
    lastSync: lastSyncTime,
    pendingItems: pendingItems.length,
  };
}

export async function performSync(options = {}) {
  if (isSyncing) return;
  if (options.wifiOnly && !(await isWifiConnected())) return;
  if (options.chargingOnly && !(await isCharging())) return;
  isSyncing = true;
  notifyListeners({ isSyncing: true, lastSync: lastSyncTime, pendingItems: pendingItems.length });
  try {
    const childId = await getActiveChildId();
    const token = await getAuthToken();
    if (!token) {
      isSyncing = false;
      notifyListeners({ isSyncing: false, lastSync: lastSyncTime, pendingItems: pendingItems.length });
      return;
    }
    const lastSyncTimestamp = lastSyncTime ? lastSyncTime.toISOString() : null;
    const syncPayload = {
      lastSync: lastSyncTimestamp,
      pendingActions: pendingItems.slice(0, 100),
      childId,
    };
    const response = await api.post('/sync', syncPayload);
    if (response.data) {
      const { serverChanges, newLastSync, resolvedConflicts } = response.data;
      pendingItems = pendingItems.filter(item => {
        const resolved = resolvedConflicts?.find(c => c.pendingId === item.pendingId);
        return !resolved || resolved.resolution !== 'server_wins';
      });
      pendingItems = pendingItems.filter(item => {
        return !serverChanges?.some(sc => sc.id === item.id && sc.type === item.type);
      });
      if (newLastSync) {
        lastSyncTime = new Date(newLastSync);
      }
    }
    isSyncing = false;
    lastSyncTime = lastSyncTime || new Date();
    notifyListeners({ isSyncing: false, lastSync: lastSyncTime, pendingItems: pendingItems.length });
  } catch (error) {
    isSyncing = false;
    notifyListeners({ isSyncing: false, lastSync: lastSyncTime, pendingItems: pendingItems.length, error: true });
    console.error('Sync failed:', error);
  }
}

export function queueAction(action) {
  const pendingItem = {
    ...action,
    pendingId: `pending_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    queuedAt: new Date().toISOString(),
  };
  pendingItems.push(pendingItem);
  notifyListeners({ isSyncing, lastSync: lastSyncTime, pendingItems: pendingItems.length });
  return pendingItem;
}

export function removePendingAction(pendingId) {
  pendingItems = pendingItems.filter(item => item.pendingId !== pendingId);
  notifyListeners({ isSyncing, lastSync: lastSyncTime, pendingItems: pendingItems.length });
}

export async function syncOnConnect() {
  if (pendingItems.length > 0) {
    await performSync({ wifiOnly: SYNC_WIFI_ONLY, chargingOnly: SYNC_CHARGING_ONLY });
  }
}

export async function preloadContent(childId) {
  try {
    const token = await getAuthToken();
    if (!token) return;
    await api.post('/content/preload', {
      childId,
      deviceCapabilities: {
        ram: 1,
        androidApi: 23,
      },
    });
  } catch (error) {
    console.error('Content preload failed:', error);
  }
}

async function isWifiConnected() {
  try {
    const NetInfo = require('@react-native-community/netinfo').default;
    const state = await NetInfo.fetch();
    return state.type === 'wifi' && state.isConnected;
  } catch (e) {
    return true;
  }
}

async function isCharging() {
  try {
    const Battery = require('react-native-battery').default;
    const info = await Battery.getPowerInfo();
    return info.charging;
  } catch (e) {
    return true;
  }
}

export function getLastSync() {
  return lastSyncTime;
}
