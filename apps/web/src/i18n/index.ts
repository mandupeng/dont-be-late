import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { ar } from './locales/ar';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { pt } from './locales/pt';
import { zhCN } from './locales/zh-CN';
import { zhTW } from './locales/zh-TW';

export const SUPPORTED_LANGUAGES = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية' }
] as const;

export type SupportedLang = (typeof SUPPORTED_LANGUAGES)[number]['code'];
export const LANG_STORAGE_KEY = 'dbl_lang';

const SUPPORTED_SET = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));

export function detectInitialLanguage(): SupportedLang {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_SET.has(saved)) {
      return saved as SupportedLang;
    }
    const candidates = window.navigator.languages?.length
      ? window.navigator.languages
      : [window.navigator.language];
    for (const raw of candidates) {
      const code = raw?.toLowerCase() ?? '';
      if (code.startsWith('ko')) return 'ko';
      if (code.startsWith('ja')) return 'ja';
      if (code.startsWith('zh-tw') || code.startsWith('zh-hk') || code.startsWith('zh-hant')) return 'zh-TW';
      if (code.startsWith('zh')) return 'zh-CN';
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('fr')) return 'fr';
      if (code.startsWith('de')) return 'de';
      if (code.startsWith('pt')) return 'pt';
      if (code.startsWith('ar')) return 'ar';
      if (code.startsWith('en')) return 'en';
    }
  }
  return 'en';
}

function applyDocumentLocale(lng: string) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  document.title = i18n.t('meta.title');
}

const initialLng = detectInitialLanguage();

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
    ja: { translation: ja },
    'zh-CN': { translation: zhCN },
    'zh-TW': { translation: zhTW },
    es: { translation: es },
    fr: { translation: fr },
    de: { translation: de },
    pt: { translation: pt },
    ar: { translation: ar }
  },
  lng: initialLng,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

applyDocumentLocale(initialLng);

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANG_STORAGE_KEY, lng);
  }
  applyDocumentLocale(lng);
});

export default i18n;
