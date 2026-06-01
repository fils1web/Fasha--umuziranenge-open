import { API_URL } from '../utils/constants';
import { getAuthToken, getActiveChildId } from '../utils/security';

let ws = null;
let reconnectTimer = null;
let messageHandlers = [];
let connectionStateHandlers = [];
let offlineQueue = [];
let isConnected = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY_MS = 3000;

export function connect() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
    return;
  }
  connectInternal();
}

async function connectInternal() {
  try {
    const token = await getAuthToken();
    const childId = await getActiveChildId();
    if (!token || !childId) {
      return;
    }
    const url = `${API_URL.replace('https://', 'wss://').replace('http://', 'ws://')}/chat?token=${token}&childId=${childId}`;
    ws = new WebSocket(url);
    ws.onopen = () => {
      isConnected = true;
      reconnectAttempts = 0;
      notifyConnectionState(true);
      flushOfflineQueue();
    };
    ws.onmessage = event => {
      try {
        const data = JSON.parse(event.data);
        notifyHandlers(data);
      } catch (e) {
        console.error('Chat message parse error:', e);
      }
    };
    ws.onclose = () => {
      isConnected = false;
      notifyConnectionState(false);
      scheduleReconnect();
    };
    ws.onerror = () => {
      isConnected = false;
      notifyConnectionState(false);
    };
  } catch (error) {
    console.error('Chat connection error:', error);
    notifyConnectionState(false);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    return;
  }
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
  }
  reconnectTimer = setTimeout(() => {
    reconnectAttempts++;
    connectInternal();
  }, RECONNECT_DELAY_MS * (reconnectAttempts + 1));
}

export function disconnect() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  reconnectAttempts = MAX_RECONNECT_ATTEMPTS;
  if (ws) {
    ws.close();
    ws = null;
  }
  isConnected = false;
  notifyConnectionState(false);
}

export function sendMessage(text) {
  if (!text || text.trim().length === 0) return;
  const message = {
    type: 'message',
    text: text.trim(),
    timestamp: new Date().toISOString(),
  };
  if (isConnected && ws) {
    ws.send(JSON.stringify(message));
  } else {
    offlineQueue.push(message);
  }
}

export function reportMessage(messageId) {
  const message = {
    type: 'report',
    messageId,
    timestamp: new Date().toISOString(),
  };
  if (isConnected && ws) {
    ws.send(JSON.stringify(message));
  } else {
    offlineQueue.push(message);
  }
}

export function sendTypingIndicator(isTyping) {
  if (isConnected && ws) {
    ws.send(JSON.stringify({
      type: 'typing',
      isTyping,
    }));
  }
}

function flushOfflineQueue() {
  while (offlineQueue.length > 0) {
    const message = offlineQueue.shift();
    if (isConnected && ws) {
      ws.send(JSON.stringify(message));
    } else {
      offlineQueue.unshift(message);
      break;
    }
  }
}

export function onMessage(handler) {
  messageHandlers.push(handler);
  return () => {
    messageHandlers = messageHandlers.filter(h => h !== handler);
  };
}

export function onConnectionStateChange(handler) {
  connectionStateHandlers.push(handler);
  return () => {
    connectionStateHandlers = connectionStateHandlers.filter(h => h !== handler);
  };
}

function notifyHandlers(data) {
  messageHandlers.forEach(handler => {
    try {
      handler(data);
    } catch (e) {
      console.error('Chat handler error:', e);
    }
  });
}

function notifyConnectionState(connected) {
  connectionStateHandlers.forEach(handler => {
    try {
      handler(connected);
    } catch (e) {
      console.error('Connection state handler error:', e);
    }
  });
}

export function isChatConnected() {
  return isConnected;
}

export function getOfflineQueueLength() {
  return offlineQueue.length;
}
