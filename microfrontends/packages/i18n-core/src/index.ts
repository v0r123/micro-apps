import { initReactI18next } from 'react-i18next';
import { i18n as I_i18n, TypeOptions } from 'i18next';

export interface MfeI18nOptions {
  mfeName: string;
  namespace: keyof TypeOptions['resources'];
  translations: {
    [lng: string]: Record<string, unknown>;
  };
}

const getShellI18n = (mfeName: string): I_i18n => {
  const shellI18n = (window as any).__SHELL_I18N__;
  if (!shellI18n) {
    throw new Error(`[${mfeName} i18n] Shell i18n not available. Make sure Shell is loaded first.`);
  }
  return shellI18n as I_i18n;
};

export const createMfeI18n = (options: MfeI18nOptions) => {
  const { mfeName, namespace, translations } = options;
  const log = (msg: string) => console.log(`[${mfeName} i18n] ${msg}`);
  const languages = Object.keys(translations);

  let initialized = false;

  return () => {
    if (initialized) {
      log('Already initialized, skipping');
      return;
    }

    log(`Adding ${namespace} translations to Shell i18n instance`);

    try {
      const i18n = getShellI18n(mfeName);

      if (!i18n.isInitialized) {
        console.warn(`[${mfeName} i18n] i18next not initialized by Shell, initializing now`);
        i18n.use(initReactI18next).init({
          lng: localStorage.getItem('i18nextLng') || 'en',
          fallbackLng: 'en',
          defaultNS: 'shell',
          ns: ['shell', namespace],
          interpolation: { escapeValue: false },
          react: { useSuspense: false },
          returnNull: false,
          returnEmptyString: false,
        });
      }

      // Добавляем переводы
      languages.forEach(lng => {
        i18n.addResourceBundle(lng, namespace, translations[lng], true, true);
        log(`Added translations for ${lng}`);
      });

      // Добавляем namespace если нет
      const currentNs = i18n.options.ns as string[];
      if (!currentNs.includes(namespace)) {
        i18n.options.ns = [...currentNs, namespace];
      }

      // Слушаем смену языка от Shell
      window.addEventListener('language-changed', (event: Event) => {
        const { language } = (event as CustomEvent<{ language: string }>).detail;
        if (i18n.language !== language) {
          i18n.changeLanguage(language);
        }
      });

      initialized = true;
      log('Initialization complete');
      log(`Available namespaces: ${i18n.options.ns}`);
      log(`Current language: ${i18n.language}`);

      return i18n;
    } catch (error) {
      console.error(`[${mfeName} i18n] Failed to initialize:`, error);
    }
  };
};