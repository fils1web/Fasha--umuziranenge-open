import { I18n } from 'i18n-js';
import * as RNLocalize from 'react-native-localize';
import kin from './kin';
import en from './en';

const i18n = new I18n({
  kin,
  en,
});

i18n.enableFallback = true;

const locales = RNLocalize.getLocales();
if (locales && locales.length > 0) {
  const locale = locales[0].languageCode;
  if (locale === 'rw' || locale === 'kin') {
    i18n.locale = 'kin';
  } else {
    i18n.locale = 'en';
  }
} else {
  i18n.locale = 'kin';
}

export function setLanguage(lang) {
  if (lang === 'kin' || lang === 'en') {
    i18n.locale = lang;
  }
}

export function getCurrentLanguage() {
  return i18n.locale;
}

export default i18n;
