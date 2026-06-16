import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enShell from './locales/en/shell.json';
import ruShell from './locales/ru/shell.json';
import deShell from './locales/de/shell.json';

export const AVAILABLE_LANGUAGES = ['en', 'ru', 'de'] as const;
export type AvailableLanguage = typeof AVAILABLE_LANGUAGES[number];

export const LANGUAGE_NAMES: Record<AvailableLanguage, string> = {
  en: 'English',
  ru: 'Русский',
  de: 'Deutsch',
};

// Initialize i18n
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        shell: enShell,
      },
      ru: {
        shell: ruShell,
      },
      de: {
        shell: deShell,
      },
    },
    fallbackLng: 'en',
    defaultNS: 'shell',
    ns: ['shell'],

    interpolation: {
      escapeValue: false,
    },

    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    react: {
      useSuspense: true,
    },
    returnNull: false,
    returnEmptyString: false,
  });


(window as any).__SHELL_I18N__ = i18n;
// Global language change handler
// This will be called by MFs to sync language changes
export const changeLanguage = (lng: AvailableLanguage) => {
  i18n.changeLanguage(lng);
  localStorage.setItem('i18nextLng', lng);

  // Dispatch event for MFs to listen
  window.dispatchEvent(new CustomEvent('language-changed', {
    detail: { language: lng }
  }));
};

// Export current language
export const getCurrentLanguage = (): AvailableLanguage => {
  return (i18n.language || 'en') as AvailableLanguage;
};

export default i18n;