import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { ja } from './locales/ja';
import { ko } from './locales/ko';

export type SupportedLang = 'ko' | 'en' | 'ja';
export const LANG_STORAGE_KEY = 'dbl_lang';

export function detectInitialLanguage(): SupportedLang {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ko' || saved === 'en' || saved === 'ja') {
      return saved;
    }
    const candidates = window.navigator.languages?.length
      ? window.navigator.languages
      : [window.navigator.language];
    for (const raw of candidates) {
      const code = raw?.toLowerCase() ?? '';
      if (code.startsWith('ko')) return 'ko';
      if (code.startsWith('ja')) return 'ja';
      if (code.startsWith('en')) return 'en';
    }
  }
  return 'en';
}

const initialLng = detectInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
    ja: { translation: ja }
  },
  lng: initialLng,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLng;
  document.title = i18n.t('meta.title');
}

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANG_STORAGE_KEY, lng);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
    document.title = i18n.t('meta.title');
  }
});

export default i18n;
