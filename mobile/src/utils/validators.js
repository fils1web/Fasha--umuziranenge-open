import { NICKNAME_MIN_LENGTH, NICKNAME_MAX_LENGTH, MIN_PIN_LENGTH, MAX_PIN_LENGTH } from './constants';

export function validateNickname(nickname) {
  if (!nickname || typeof nickname !== 'string') {
    return { valid: false, error: 'Izina rikenewe' };
  }
  const trimmed = nickname.trim();
  if (trimmed.length < NICKNAME_MIN_LENGTH) {
    return { valid: false, error: `Izina rigomba kuba byibura inyuguti ${NICKNAME_MIN_LENGTH}` };
  }
  if (trimmed.length > NICKNAME_MAX_LENGTH) {
    return { valid: false, error: `Izina rigomba kutarenza inyuguti ${NICKNAME_MAX_LENGTH}` };
  }
  const validPattern = /^[\p{L}\p{N}\s\-_.]+$/u;
  if (!validPattern.test(trimmed)) {
    return { valid: false, error: 'Izina rireka inyuguti, imibare, na tireti gusa' };
  }
  return { valid: true, value: trimmed };
}

export function validatePIN(pin) {
  if (!pin || typeof pin !== 'string') {
    return { valid: false, error: 'PIN rikenewe' };
  }
  if (pin.length < MIN_PIN_LENGTH) {
    return { valid: false, error: `PIN rigomba kuba byibura imibare ${MIN_PIN_LENGTH}` };
  }
  if (pin.length > MAX_PIN_LENGTH) {
    return { valid: false, error: `PIN rigomba kutarenza imibare ${MAX_PIN_LENGTH}` };
  }
  if (!/^\d+$/.test(pin)) {
    return { valid: false, error: 'PIN rigomba kuba imibare gusa' };
  }
  return { valid: true, value: pin };
}

export function validateNationalId(nid) {
  if (!nid || typeof nid !== 'string') {
    return { valid: false, error: 'Indangamuntu irasabwa' };
  }
  const trimmed = nid.trim().replace(/\s/g, '');
  if (!/^\d{16}$/.test(trimmed)) {
    return { valid: false, error: 'Indangamuntu igomba kuba imibare 16' };
  }
  return { valid: true, value: trimmed };
}

export function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, error: 'Numero ya terefone irasabwa' };
  }
  const trimmed = phone.trim().replace(/[\s\-]/g, '');
  const rwPattern = /^(078|079|072|073)\d{7}$/;
  const rwPatternWithCode = /^\+250(78|79|72|73)\d{7}$/;
  if (!rwPattern.test(trimmed) && !rwPatternWithCode.test(trimmed)) {
    return { valid: false, error: 'Shyiramo numero ya MTN cyangwa Airtel Rwanda' };
  }
  return { valid: true, value: trimmed };
}

export function validateAge(birthDate) {
  if (!birthDate) {
    return { valid: false, error: 'Itariki yamavuka irasabwa' };
  }
  const birth = new Date(birthDate);
  if (isNaN(birth.getTime())) {
    return { valid: false, error: 'Itariki yamavuka ntabwo ari yo' };
  }
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  if (age < 3) {
    return { valid: false, error: 'Agomba kuba afite byibura imyaka 3' };
  }
  if (age > 17) {
    return { valid: false, error: 'Agomba kuba afite imyaka itarenze 17' };
  }
  return { valid: true, age };
}
