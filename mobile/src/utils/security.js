import EncryptedStorage from 'react-native-encrypted-storage';

const KEYS = {
  AUTH_TOKEN: 'fasha_auth_token',
  REFRESH_TOKEN: 'fasha_refresh_token',
  PARENT_NID_HASH: 'fasha_parent_nid_hash',
  USER_PIN: 'fasha_user_pin',
  BIOMETRIC_ENABLED: 'fasha_biometric_enabled',
  ACTIVE_CHILD_ID: 'fasha_active_child_id',
  DEVICE_ID: 'fasha_device_id',
};

export async function storeSecurely(key, value) {
  try {
    await EncryptedStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Secure storage write failed:', error);
    throw error;
  }
}

export async function getSecurely(key) {
  try {
    const value = await EncryptedStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error('Secure storage read failed:', error);
    return null;
  }
}

export async function removeSecurely(key) {
  try {
    await EncryptedStorage.removeItem(key);
  } catch (error) {
    console.error('Secure storage remove failed:', error);
  }
}

export async function clearAllSecure() {
  try {
    await EncryptedStorage.clear();
  } catch (error) {
    console.error('Secure storage clear failed:', error);
  }
}

export async function storeAuthToken(token) {
  await storeSecurely(KEYS.AUTH_TOKEN, token);
}

export async function getAuthToken() {
  return getSecurely(KEYS.AUTH_TOKEN);
}

export async function storeRefreshToken(token) {
  await storeSecurely(KEYS.REFRESH_TOKEN, token);
}

export async function getRefreshToken() {
  return getSecurely(KEYS.REFRESH_TOKEN);
}

export async function storeNidHash(hash) {
  await storeSecurely(KEYS.PARENT_NID_HASH, hash);
}

export async function getNidHash() {
  return getSecurely(KEYS.PARENT_NID_HASH);
}

export async function storePin(pin) {
  await storeSecurely(KEYS.USER_PIN, pin);
}

export async function getPin() {
  return getSecurely(KEYS.USER_PIN);
}

export async function setBiometricEnabled(enabled) {
  await storeSecurely(KEYS.BIOMETRIC_ENABLED, enabled);
}

export async function isBiometricEnabled() {
  return getSecurely(KEYS.BIOMETRIC_ENABLED);
}

export async function storeActiveChildId(childId) {
  await storeSecurely(KEYS.ACTIVE_CHILD_ID, childId);
}

export async function getActiveChildId() {
  return getSecurely(KEYS.ACTIVE_CHILD_ID);
}

export function simpleHash(str) {
  let hash = 0;
  if (str.length === 0) return hash.toString();
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

export { KEYS };
