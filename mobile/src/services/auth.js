import api from './api';
import {
  storeAuthToken,
  storeRefreshToken,
  storeNidHash,
  storePin,
  setBiometricEnabled,
  clearAllSecure,
  storeActiveChildId,
} from '../utils/security';
import { simpleHash, getActiveChildId } from '../utils/security';

export async function registerParent(nid, phone, pin) {
  const nidHash = simpleHash(nid);
  const response = await api.post('/auth/register', {
    nidHash,
    phone,
    pin,
  });
  if (response.data.token) {
    await storeAuthToken(response.data.token);
    await storeRefreshToken(response.data.refreshToken);
    await storeNidHash(nidHash);
    await storePin(pin);
  }
  return response.data;
}

export async function loginWithPin(nid, pin) {
  const nidHash = simpleHash(nid);
  const response = await api.post('/auth/login', {
    nidHash,
    pin,
  });
  if (response.data.token) {
    await storeAuthToken(response.data.token);
    await storeRefreshToken(response.data.refreshToken);
    await storeNidHash(nidHash);
    await storePin(pin);
  }
  return response.data;
}

export async function requestOtp(phone) {
  const response = await api.post('/auth/request-otp', { phone });
  return response.data;
}

export async function verifyOtp(phone, otp, nid) {
  const nidHash = nid ? simpleHash(nid) : undefined;
  const response = await api.post('/auth/verify-otp', {
    phone,
    otp,
    nidHash,
  });
  if (response.data.token) {
    await storeAuthToken(response.data.token);
    await storeRefreshToken(response.data.refreshToken);
    if (nidHash) {
      await storeNidHash(nidHash);
    }
  }
  return response.data;
}

export async function loginWithBiometric() {
  const response = await api.post('/auth/biometric-login');
  if (response.data.token) {
    await storeAuthToken(response.data.token);
    await storeRefreshToken(response.data.refreshToken);
  }
  return response.data;
}

export async function logout() {
  try {
    await api.post('/auth/logout');
  } catch (e) {
  } finally {
    await clearAllSecure();
  }
}

export async function addChild(nickname, birthDate) {
  const response = await api.post('/children', {
    nickname,
    birthDate,
  });
  return response.data;
}

export async function getChildren() {
  const response = await api.get('/children');
  return response.data;
}

export async function deleteChild(childId) {
  const response = await api.delete(`/children/${childId}`);
  return response.data;
}

export async function getChildProgress(childId) {
  const response = await api.get(`/children/${childId}/progress`);
  return response.data;
}

export async function setActiveChild(childId) {
  await storeActiveChildId(childId);
}

export async function getActiveChild() {
  return getActiveChildId();
}

export async function updateChildProfile(childId, data) {
  const response = await api.patch(`/children/${childId}`, data);
  return response.data;
}
