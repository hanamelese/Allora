import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import am from './am.json';

export const LANG_KEY = 'sb_lang';
export type UiLanguage = 'am' | 'en';

function initialLanguage(): UiLanguage {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'am' || stored === 'en') return stored;
  } catch {
    /* storage unavailable */
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, am: { translation: am } },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

function applyHtmlLang(lng: string) {
  document.documentElement.lang = lng;
}
applyHtmlLang(i18n.language);
i18n.on('languageChanged', (lng) => {
  applyHtmlLang(lng);
  try {
    localStorage.setItem(LANG_KEY, lng);
  } catch {
    /* ignore */
  }
});

export default i18n;
